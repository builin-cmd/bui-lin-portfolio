import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ABOUT_HIGHLIGHTS,
  EDUCATION_DATA,
  EXPERIENCE_ITEMS,
  INITIAL_VERIFIED_CERTIFICATES,
  PERSONAL_PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from '../data/portfolio';
import {
  filterCertificates,
  filterProjects,
  generateCvDocumentText,
  getCertificateFilterGroup,
  sanitizeUrl,
  validateCertificateInput,
  validateContactForm,
} from './portfolioLogic';

test('filterProjects returns all projects for All and narrows by category', () => {
  assert.equal(filterProjects(PROJECTS, 'All').length, 4);
  const networking = filterProjects(PROJECTS, 'Networking');
  assert.equal(networking.length, 1);
  assert.equal(networking[0]?.id, 'snac-group-3-network');
  const linux = filterProjects(PROJECTS, 'Linux');
  assert.equal(linux.length, 1);
  assert.equal(linux[0]?.id, 'linux-server-admin');
});

test('INITIAL_VERIFIED_CERTIFICATES contains all 5 real credentials and filterCertificates narrows by track', () => {
  assert.equal(INITIAL_VERIFIED_CERTIFICATES.length, 5);
  assert.equal(filterCertificates(INITIAL_VERIFIED_CERTIFICATES, 'All').length, 5);

  const netSec = filterCertificates(
    INITIAL_VERIFIED_CERTIFICATES,
    'Networking & Security',
  );
  assert.equal(netSec.length, 2);
  assert.ok(
    netSec.some((c) => c.credentialId === '98727287-80d3-40ec-a828-ce0e8f4a13f9'),
  );
  assert.ok(
    netSec.some((c) => c.credentialId === 'e65a0d88-6297-4e52-bc28-86fdc57d3b2c'),
  );

  const linuxSysAdmin = filterCertificates(
    INITIAL_VERIFIED_CERTIFICATES,
    'Linux & SysAdmin',
  );
  assert.equal(linuxSysAdmin.length, 2);
  assert.ok(linuxSysAdmin.some((c) => c.creditHours === 16));
  assert.ok(linuxSysAdmin.some((c) => c.creditHours === 40));
  assert.ok(
    linuxSysAdmin.every((c) => c.verificationUrl?.startsWith('https://www.credly.com/badges/')),
  );

  const training = filterCertificates(
    INITIAL_VERIFIED_CERTIFICATES,
    'Training & Events',
  );
  assert.equal(training.length, 1);
  assert.equal(training[0]?.credentialId, '303f2acd-e49f-4718-89bb-687b981c816c');

  assert.equal(
    getCertificateFilterGroup({
      category: 'Training Certificate',
      title: 'CCNA Switching & Wireless',
    }),
    'Networking & Security',
  );
  assert.equal(
    getCertificateFilterGroup({
      category: 'Workshop Participation',
      title: 'Red Hat Enterprise Linux Lab',
    }),
    'Linux & SysAdmin',
  );
});

test('validateContactForm rejects empty or malformed inputs and accepts valid submissions', () => {
  const invalid = validateContactForm({
    fullName: 'A',
    email: 'invalid-email',
    subject: 'Hi',
    message: 'Short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    fullName: 'Sokha Chan',
    email: 'sokha@example.com',
    subject: 'Internship Opportunity',
    message: 'Hello Bui Lin, I would like to discuss an IT infrastructure internship.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateCertificateInput requires title, organization, date and validates optional creditHours & verificationUrl', () => {
  const bad = validateCertificateInput({
    title: '',
    organization: 'P',
    date: '',
    category: 'Training Certificate',
    creditHours: '-5',
    verificationUrl: 'javascript:alert(1)',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.title);
  assert.ok(bad.errors.organization);
  assert.ok(bad.errors.date);
  assert.ok(bad.errors.creditHours);
  assert.ok(bad.errors.verificationUrl);

  const ok = validateCertificateInput({
    title: 'Red Hat System Administration I (RH124 - RHA) - Ver. 10',
    organization: 'Red Hat Training',
    date: 'November 16, 2026',
    category: 'Linux & SysAdmin',
    credentialId: 'rh-124-001',
    creditHours: '40',
    verificationUrl:
      'https://www.credly.com/badges/7aa0f1c0-2cb1-4582-9222-61a9f00bd736',
  });
  assert.equal(ok.valid, true);
});

test('sanitizeUrl blocks javascript: URIs and permits https and image data URLs when enabled', () => {
  assert.equal(sanitizeUrl('javascript:alert(1)'), '#');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), '#');
  assert.equal(sanitizeUrl('https://github.com/builin-cmd'), 'https://github.com/builin-cmd');
  assert.equal(
    sanitizeUrl('data:image/png;base64,iVBORw0KGgo=', true),
    'data:image/png;base64,iVBORw0KGgo=',
  );
});

test('generateCvDocumentText includes core factual identity and real social URLs without placeholders on LinkedIn', () => {
  const cvText = generateCvDocumentText({
    profile: PERSONAL_PROFILE,
    highlights: ABOUT_HIGHLIGHTS,
    skills: SKILL_CATEGORIES,
    projects: PROJECTS,
    experience: EXPERIENCE_ITEMS,
    education: EDUCATION_DATA,
  });
  assert.ok(cvText.includes('BUI LIN'));
  assert.ok(cvText.includes('Passerelles Numériques Cambodia (PNC)'));
  assert.ok(cvText.includes('SNAC Group 3 — Network Infrastructure'));
  assert.ok(cvText.includes('SMALL STEPS, BIG GOALS.'));
  assert.ok(cvText.includes('https://github.com/builin-cmd'));
  assert.ok(cvText.includes('https://www.linkedin.com/in/bui-lin-snac/'));
  assert.ok(cvText.includes('https://www.facebook.com/harsh.bui.2025'));
  assert.ok(cvText.includes('https://t.me/linbuiSNAC'));
  assert.equal(cvText.includes('your-profile'), false);
});

