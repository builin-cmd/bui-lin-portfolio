import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { createServer as createViteServer } from 'vite';
import {
  getCertificateFilterGroup,
  sanitizeUrl,
  validateCertificateInput,
  validateContactForm,
} from './src/utils/portfolioLogic.ts';
import { INITIAL_VERIFIED_CERTIFICATES } from './src/data/portfolio.ts';
import { detectImageFormatFromBuffer } from './src/utils/imageOptimizer.ts';
import type {
  CertificateCategory,
  CertificateEntry,
  PortfolioAssetsState,
  ProjectScreenshot,
} from './src/types/portfolio.ts';

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const INQUIRIES_FILE = path.resolve(DATA_DIR, 'contact-inquiries.json');
const ASSETS_FILE = path.resolve(DATA_DIR, 'portfolio-assets.json');

const MAX_OPTIMIZED_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB after client optimization
const ALLOWED_PROJECT_IDS = new Set([
  'snac-group-3-network',
  'windows-server-2022',
  'student-score-management',
  'linux-server-admin',
]);
const ALLOWED_CERT_CATEGORIES = new Set<CertificateCategory>([
  'Professional Certificate',
  'Networking & Security',
  'Linux & SysAdmin',
  'Training Certificate',
  'Workshop Participation',
  'Academic Achievement',
  'Technology Event',
]);
const SAFE_UPLOAD_FILENAME_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|png)$/;

interface StoredInquiry {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: string;
}

function createInitialAssetsState(): PortfolioAssetsState {
  return {
    portraitUrl: null,
    projectScreenshots: {},
    certificates: INITIAL_VERIFIED_CERTIFICATES.map((cert) => ({ ...cert })),
    certificatesInitialized: true,
  };
}

async function ensureStorageDirs(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

async function readInquiries(): Promise<StoredInquiry[]> {
  if (!INQUIRIES_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  try {
    const raw = await fs.readFile(INQUIRIES_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredInquiry[]) : [];
  } catch {
    return [];
  }
}

async function appendInquiry(entry: StoredInquiry): Promise<void> {
  await ensureStorageDirs();
  if (!INQUIRIES_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  const current = await readInquiries();
  const next = [entry, ...current].slice(0, 100);
  await fs.writeFile(INQUIRIES_FILE, JSON.stringify(next, null, 2), 'utf-8');
}

async function readAssetsState(): Promise<PortfolioAssetsState> {
  if (!ASSETS_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid assets path');
  }
  try {
    const raw = await fs.readFile(ASSETS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PortfolioAssetsState>;
    const existingCerts = Array.isArray(parsed.certificates)
      ? parsed.certificates
      : [];
    const shouldSeedInitial =
      parsed.certificatesInitialized !== true && existingCerts.length === 0;

    const state: PortfolioAssetsState = {
      portraitUrl:
        typeof parsed.portraitUrl === 'string' ? parsed.portraitUrl : null,
      projectScreenshots:
        parsed.projectScreenshots && typeof parsed.projectScreenshots === 'object'
          ? parsed.projectScreenshots
          : {},
      certificates: shouldSeedInitial
        ? INITIAL_VERIFIED_CERTIFICATES.map((cert) => ({ ...cert }))
        : existingCerts,
      certificatesInitialized: true,
    };

    if (shouldSeedInitial || parsed.certificatesInitialized !== true) {
      await writeAssetsState(state);
    }

    return state;
  } catch {
    const initial = createInitialAssetsState();
    await writeAssetsState(initial);
    return initial;
  }
}

async function writeAssetsState(state: PortfolioAssetsState): Promise<void> {
  await ensureStorageDirs();
  if (!ASSETS_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid assets path');
  }
  await fs.writeFile(ASSETS_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

async function saveValidatedImageDataUrl(dataUrl: string): Promise<string> {
  const match = /^data:image\/(webp|jpeg|jpg|png);base64,([A-Za-z0-9+/=]+)$/.exec(
    dataUrl.trim(),
  );
  if (!match) {
    throw new Error('Invalid image encoding. Only PNG, JPG, or WebP are supported.');
  }
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.byteLength === 0 || buffer.byteLength > MAX_OPTIMIZED_UPLOAD_BYTES) {
    throw new Error('Optimized image exceeds the 3 MB server upload limit.');
  }

  const detectedExt = detectImageFormatFromBuffer(new Uint8Array(buffer));
  if (!detectedExt) {
    throw new Error('File contents do not match a valid PNG, JPEG, or WebP image.');
  }

  await ensureStorageDirs();
  const filename = `${crypto.randomUUID()}.${detectedExt}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid upload destination');
  }

  await fs.writeFile(targetPath, buffer);
  return `/uploads/${filename}`;
}

async function deleteUploadIfLocal(publicUrl: string | null | undefined): Promise<void> {
  if (!publicUrl || !publicUrl.startsWith('/uploads/')) {
    return;
  }
  const filename = publicUrl.slice('/uploads/'.length);
  if (!SAFE_UPLOAD_FILENAME_REGEX.test(filename)) {
    return;
  }
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    return;
  }
  try {
    await fs.unlink(targetPath);
  } catch {
    // Ignore missing file
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.get('/uploads/:filename', async (req, res) => {
    const filename = req.params.filename;
    if (!SAFE_UPLOAD_FILENAME_REGEX.test(filename)) {
      res.status(404).end();
      return;
    }
    const filePath = path.resolve(UPLOADS_DIR, filename);
    if (!filePath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(404).end();
      return;
    }
    try {
      await fs.access(filePath);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.sendFile(filePath);
    } catch {
      res.status(404).end();
    }
  });

  app.get('/api/assets', async (_req, res) => {
    try {
      const state = await readAssetsState();
      res.json({ ok: true, ...state });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to load portfolio assets.' });
    }
  });

  app.post('/api/assets/portrait', async (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    if (!dataUrl) {
      res.status(400).json({ ok: false, error: 'Image payload is required.' });
      return;
    }
    try {
      const newUrl = await saveValidatedImageDataUrl(dataUrl);
      const state = await readAssetsState();
      const previousUrl = state.portraitUrl;
      state.portraitUrl = newUrl;
      await writeAssetsState(state);
      await deleteUploadIfLocal(previousUrl);
      res.status(201).json({ ok: true, portraitUrl: newUrl });
    } catch (error) {
      res.status(400).json({
        ok: false,
        error: error instanceof Error ? error.message : 'Could not save portrait.',
      });
    }
  });

  app.delete('/api/assets/portrait', async (_req, res) => {
    try {
      const state = await readAssetsState();
      const previousUrl = state.portraitUrl;
      state.portraitUrl = null;
      await writeAssetsState(state);
      await deleteUploadIfLocal(previousUrl);
      res.json({ ok: true, portraitUrl: null });
    } catch {
      res.status(500).json({ ok: false, error: 'Could not reset portrait.' });
    }
  });

  app.post('/api/assets/project', async (req, res) => {
    const projectId =
      typeof req.body?.projectId === 'string' ? req.body.projectId.trim() : '';
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const rawCaption =
      typeof req.body?.caption === 'string' ? req.body.caption.trim() : '';

    if (!ALLOWED_PROJECT_IDS.has(projectId)) {
      res.status(400).json({ ok: false, error: 'Unknown project identifier.' });
      return;
    }
    if (!dataUrl) {
      res.status(400).json({ ok: false, error: 'Screenshot image is required.' });
      return;
    }

    try {
      const url = await saveValidatedImageDataUrl(dataUrl);
      const screenshot: ProjectScreenshot = {
        id: crypto.randomUUID(),
        url,
        caption: rawCaption.slice(0, 140) || 'Project Screenshot',
        uploadedAt: new Date().toISOString(),
      };
      const state = await readAssetsState();
      const existing = state.projectScreenshots[projectId] ?? [];
      state.projectScreenshots[projectId] = [screenshot, ...existing].slice(0, 12);
      await writeAssetsState(state);
      res.status(201).json({ ok: true, screenshot });
    } catch (error) {
      res.status(400).json({
        ok: false,
        error:
          error instanceof Error ? error.message : 'Could not save project screenshot.',
      });
    }
  });

  app.delete('/api/assets/project/:projectId/:screenshotId', async (req, res) => {
    const { projectId, screenshotId } = req.params;
    if (!ALLOWED_PROJECT_IDS.has(projectId)) {
      res.status(400).json({ ok: false, error: 'Unknown project identifier.' });
      return;
    }
    try {
      const state = await readAssetsState();
      const existing = state.projectScreenshots[projectId] ?? [];
      const target = existing.find((item) => item.id === screenshotId);
      state.projectScreenshots[projectId] = existing.filter(
        (item) => item.id !== screenshotId,
      );
      await writeAssetsState(state);
      await deleteUploadIfLocal(target?.url);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false, error: 'Could not remove screenshot.' });
    }
  });

  app.post('/api/assets/certificate', async (req, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title : '';
    const organization =
      typeof req.body?.organization === 'string' ? req.body.organization : '';
    const date = typeof req.body?.date === 'string' ? req.body.date : '';
    const categoryRaw =
      typeof req.body?.category === 'string' ? req.body.category : '';
    const credentialIdRaw =
      typeof req.body?.credentialId === 'string' ? req.body.credentialId.trim() : '';
    const creditHoursRaw =
      req.body?.creditHours !== undefined && req.body?.creditHours !== null
        ? String(req.body.creditHours).trim()
        : '';
    const verificationUrlRaw =
      typeof req.body?.verificationUrl === 'string'
        ? req.body.verificationUrl.trim()
        : '';
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';

    const category: CertificateCategory = ALLOWED_CERT_CATEGORIES.has(
      categoryRaw as CertificateCategory,
    )
      ? (categoryRaw as CertificateCategory)
      : 'Professional Certificate';

    const validation = validateCertificateInput({
      title,
      organization,
      date,
      category,
      credentialId: credentialIdRaw,
      creditHours: creditHoursRaw,
      verificationUrl: verificationUrlRaw,
    });
    if (!validation.valid) {
      res.status(400).json({
        ok: false,
        error: 'Please check the highlighted certificate fields.',
        fieldErrors: validation.errors,
      });
      return;
    }

    try {
      const imageUrl = dataUrl ? await saveValidatedImageDataUrl(dataUrl) : undefined;
      const parsedHours = creditHoursRaw ? Number(creditHoursRaw) : undefined;
      const safeVerification =
        verificationUrlRaw && sanitizeUrl(verificationUrlRaw) !== '#'
          ? sanitizeUrl(verificationUrlRaw)
          : undefined;
      const trimmedTitle = title.trim().slice(0, 140);
      const entry: CertificateEntry = {
        id: `cert-${crypto.randomUUID()}`,
        title: trimmedTitle,
        organization: organization.trim().slice(0, 140),
        date: date.trim().slice(0, 40),
        category,
        track: getCertificateFilterGroup({ category, title: trimmedTitle }),
        credentialId: credentialIdRaw ? credentialIdRaw.slice(0, 120) : undefined,
        creditHours:
          parsedHours && Number.isFinite(parsedHours) && parsedHours > 0
            ? parsedHours
            : undefined,
        verificationUrl: safeVerification,
        imageUrl,
        isPlaceholder: false,
      };
      const state = await readAssetsState();
      state.certificates = [entry, ...state.certificates];
      state.certificatesInitialized = true;
      await writeAssetsState(state);
      res.status(201).json({ ok: true, certificate: entry });
    } catch (error) {
      res.status(400).json({
        ok: false,
        error: error instanceof Error ? error.message : 'Could not save certificate.',
      });
    }
  });

  app.put('/api/assets/certificate/:certificateId', async (req, res) => {
    const { certificateId } = req.params;
    const title = typeof req.body?.title === 'string' ? req.body.title : '';
    const organization =
      typeof req.body?.organization === 'string' ? req.body.organization : '';
    const date = typeof req.body?.date === 'string' ? req.body.date : '';
    const categoryRaw =
      typeof req.body?.category === 'string' ? req.body.category : '';
    const credentialIdRaw =
      typeof req.body?.credentialId === 'string' ? req.body.credentialId.trim() : '';
    const creditHoursRaw =
      req.body?.creditHours !== undefined && req.body?.creditHours !== null
        ? String(req.body.creditHours).trim()
        : '';
    const verificationUrlRaw =
      typeof req.body?.verificationUrl === 'string'
        ? req.body.verificationUrl.trim()
        : '';
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const removeImage = req.body?.removeImage === true;

    const category: CertificateCategory = ALLOWED_CERT_CATEGORIES.has(
      categoryRaw as CertificateCategory,
    )
      ? (categoryRaw as CertificateCategory)
      : 'Professional Certificate';

    const validation = validateCertificateInput({
      title,
      organization,
      date,
      category,
      credentialId: credentialIdRaw,
      creditHours: creditHoursRaw,
      verificationUrl: verificationUrlRaw,
    });
    if (!validation.valid) {
      res.status(400).json({
        ok: false,
        error: 'Please check the highlighted certificate fields.',
        fieldErrors: validation.errors,
      });
      return;
    }

    try {
      const state = await readAssetsState();
      const index = state.certificates.findIndex((c) => c.id === certificateId);
      if (index === -1) {
        res.status(404).json({ ok: false, error: 'Certificate not found.' });
        return;
      }
      const existing = state.certificates[index];
      let nextImageUrl = existing.imageUrl;
      let previousLocalToDelete: string | undefined;

      if (dataUrl) {
        nextImageUrl = await saveValidatedImageDataUrl(dataUrl);
        if (existing.imageUrl && existing.imageUrl !== nextImageUrl) {
          previousLocalToDelete = existing.imageUrl;
        }
      } else if (removeImage) {
        previousLocalToDelete = existing.imageUrl;
        nextImageUrl = undefined;
      }

      const parsedHours = creditHoursRaw ? Number(creditHoursRaw) : undefined;
      const safeVerification =
        verificationUrlRaw && sanitizeUrl(verificationUrlRaw) !== '#'
          ? sanitizeUrl(verificationUrlRaw)
          : undefined;
      const trimmedTitle = title.trim().slice(0, 140);

      const updated: CertificateEntry = {
        ...existing,
        title: trimmedTitle,
        organization: organization.trim().slice(0, 140),
        date: date.trim().slice(0, 40),
        category,
        track: getCertificateFilterGroup({
          category,
          title: trimmedTitle,
          specialty: existing.specialty,
        }),
        credentialId: credentialIdRaw ? credentialIdRaw.slice(0, 120) : undefined,
        creditHours:
          parsedHours && Number.isFinite(parsedHours) && parsedHours > 0
            ? parsedHours
            : undefined,
        verificationUrl: safeVerification,
        imageUrl: nextImageUrl,
        isPlaceholder: false,
      };

      state.certificates[index] = updated;
      state.certificatesInitialized = true;
      await writeAssetsState(state);
      if (previousLocalToDelete) {
        await deleteUploadIfLocal(previousLocalToDelete);
      }
      res.json({ ok: true, certificate: updated });
    } catch (error) {
      res.status(400).json({
        ok: false,
        error: error instanceof Error ? error.message : 'Could not update certificate.',
      });
    }
  });

  app.delete('/api/assets/certificate/:certificateId', async (req, res) => {
    const { certificateId } = req.params;
    try {
      const state = await readAssetsState();
      const target = state.certificates.find((c) => c.id === certificateId);
      state.certificates = state.certificates.filter((c) => c.id !== certificateId);
      state.certificatesInitialized = true;
      await writeAssetsState(state);
      await deleteUploadIfLocal(target?.imageUrl);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false, error: 'Could not remove certificate.' });
    }
  });

  app.post('/api/contact', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ ok: false, error: 'Invalid request payload.' });
      return;
    }

    const input = {
      fullName: typeof body.fullName === 'string' ? body.fullName : '',
      email: typeof body.email === 'string' ? body.email : '',
      subject: typeof body.subject === 'string' ? body.subject : '',
      message: typeof body.message === 'string' ? body.message : '',
    };

    const validation = validateContactForm(input);
    if (!validation.valid) {
      res.status(400).json({
        ok: false,
        error: 'Please check the highlighted form fields.',
        fieldErrors: validation.errors,
      });
      return;
    }

    const inquiry: StoredInquiry = {
      id: crypto.randomUUID(),
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      subject: input.subject.trim(),
      message: input.message.trim(),
      submittedAt: new Date().toISOString(),
    };

    try {
      await appendInquiry(inquiry);
      res.status(201).json({
        ok: true,
        deliveryMode: 'server_inbox',
        inquiryId: inquiry.id,
        submittedAt: inquiry.submittedAt,
        message:
          'Your inquiry was validated and saved to the portfolio server inbox. External email forwarding is not yet connected because an email address/SMTP provider has not been configured.',
      });
    } catch {
      res.status(500).json({
        ok: false,
        error: 'Unable to record inquiry on the server right now. Please try again later.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://localhost:${PORT}`);
  });
}

startServer();
