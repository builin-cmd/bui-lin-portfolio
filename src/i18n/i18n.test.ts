import test from 'node:test';
import assert from 'node:assert/strict';
import {
  enTranslations,
  getTranslations,
  kmTranslations,
  normalizeLanguage,
  verifyDictionaryCompleteness,
} from './index';
import {
  generateCvDocumentText,
  validateCertificateInput,
  validateContactForm,
} from '../utils/portfolioLogic';
import {
  ABOUT_HIGHLIGHTS,
  EDUCATION_DATA,
  EXPERIENCE_ITEMS,
  PERSONAL_PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from '../data/portfolio';

test('en and km translation dictionaries have complete key parity and non-empty values', () => {
  const issues = verifyDictionaryCompleteness(enTranslations, kmTranslations);
  assert.deepEqual(issues, []);
});

test('khmer translation preserves essential technical terms in English', () => {
  const serializedKm = JSON.stringify(kmTranslations);
  const requiredTechnicalTerms = [
    'SNAC',
    'System Engineer',
    'Windows Server',
    'Active Directory',
    'DNS',
    'DHCP',
    'Linux',
    'Ubuntu',
    'Debian',
    'Networking',
    'Cybersecurity',
    'GitHub',
  ];

  for (const term of requiredTechnicalTerms) {
    assert.ok(
      serializedKm.includes(term),
      `Expected Khmer translation to keep technical term "${term}"`,
    );
  }
});

test('normalizeLanguage defaults unknown values to en and preserves km', () => {
  assert.equal(normalizeLanguage('km'), 'km');
  assert.equal(normalizeLanguage('en'), 'en');
  assert.equal(normalizeLanguage(null), 'en');
  assert.equal(normalizeLanguage('fr'), 'en');
});

test('validateContactForm and validateCertificateInput return localized errors for EN and KM', () => {
  const enInvalid = validateContactForm(
    { fullName: '', email: 'bad', subject: 'x', message: 'short' },
    'en',
  );
  const kmInvalid = validateContactForm(
    { fullName: '', email: 'bad', subject: 'x', message: 'short' },
    'km',
  );

  assert.equal(enInvalid.valid, false);
  assert.equal(kmInvalid.valid, false);
  assert.ok(enInvalid.errors.fullName?.includes('full name'));
  assert.ok(kmInvalid.errors.fullName?.includes('ឈ្មោះពេញ'));
  assert.notEqual(enInvalid.errors.email, kmInvalid.errors.email);

  const kmCert = validateCertificateInput(
    {
      title: '',
      organization: '',
      date: '',
      category: 'Professional Certificate',
    },
    'km',
  );
  assert.equal(kmCert.valid, false);
  assert.ok(kmCert.errors.title?.includes('វិញ្ញាបនបត្រ'));
});

test('generateCvDocumentText produces localized CV text for both EN and KM', () => {
  const enDoc = generateCvDocumentText({
    profile: PERSONAL_PROFILE,
    highlights: ABOUT_HIGHLIGHTS,
    skills: SKILL_CATEGORIES,
    projects: PROJECTS,
    experience: EXPERIENCE_ITEMS,
    education: EDUCATION_DATA,
    lang: 'en',
  });
  const kmDoc = generateCvDocumentText({
    profile: PERSONAL_PROFILE,
    highlights: ABOUT_HIGHLIGHTS,
    skills: SKILL_CATEGORIES,
    projects: PROJECTS,
    experience: EXPERIENCE_ITEMS,
    education: EDUCATION_DATA,
    lang: 'km',
  });

  assert.ok(enDoc.includes('CAREER MISSION'));
  assert.ok(kmDoc.includes(getTranslations('km').cv.doc.careerMission));
  assert.ok(kmDoc.includes('BUI LIN'));
});
