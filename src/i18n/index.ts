import { enTranslations } from './en';
import { kmTranslations } from './km';
import type { LanguageCode, PortfolioTranslations } from './types';

export const LANGUAGE_STORAGE_KEY = 'builin_portfolio_lang_v1';

export const TRANSLATIONS: Record<LanguageCode, PortfolioTranslations> = {
  en: enTranslations,
  km: kmTranslations,
};

export function normalizeLanguage(value: unknown): LanguageCode {
  return value === 'km' ? 'km' : 'en';
}

export function getTranslations(lang: LanguageCode): PortfolioTranslations {
  return TRANSLATIONS[lang] ?? enTranslations;
}

export function verifyDictionaryCompleteness(
  enObj: unknown,
  kmObj: unknown,
  currentPath = '',
): string[] {
  const issues: string[] = [];

  if (typeof enObj === 'string') {
    if (typeof kmObj !== 'string' || kmObj.trim().length === 0) {
      issues.push(`Missing or empty km string at ${currentPath}`);
    }
    if (enObj.trim().length === 0) {
      issues.push(`Empty en string at ${currentPath}`);
    }
    return issues;
  }

  if (typeof enObj === 'boolean' || typeof enObj === 'number') {
    if (typeof kmObj !== typeof enObj) {
      issues.push(`Type mismatch at ${currentPath}`);
    }
    return issues;
  }

  if (Array.isArray(enObj)) {
    if (!Array.isArray(kmObj) || kmObj.length !== enObj.length) {
      issues.push(`Array length mismatch at ${currentPath}`);
      return issues;
    }
    for (let i = 0; i < enObj.length; i += 1) {
      issues.push(
        ...verifyDictionaryCompleteness(
          enObj[i],
          kmObj[i],
          `${currentPath}[${i}]`,
        ),
      );
    }
    return issues;
  }

  if (enObj && typeof enObj === 'object') {
    if (!kmObj || typeof kmObj !== 'object' || Array.isArray(kmObj)) {
      issues.push(`Object mismatch at ${currentPath}`);
      return issues;
    }
    const enRecord = enObj as Record<string, unknown>;
    const kmRecord = kmObj as Record<string, unknown>;
    const enKeys = Object.keys(enRecord);
    const kmKeys = Object.keys(kmRecord);

    for (const key of enKeys) {
      if (!(key in kmRecord)) {
        issues.push(`Missing km key: ${currentPath ? `${currentPath}.` : ''}${key}`);
      } else {
        issues.push(
          ...verifyDictionaryCompleteness(
            enRecord[key],
            kmRecord[key],
            `${currentPath ? `${currentPath}.` : ''}${key}`,
          ),
        );
      }
    }

    for (const key of kmKeys) {
      if (!(key in enRecord)) {
        issues.push(`Extra km key: ${currentPath ? `${currentPath}.` : ''}${key}`);
      }
    }
  }

  return issues;
}

export { enTranslations, kmTranslations };
export type { LanguageCode, NavSectionId, PortfolioTranslations } from './types';
