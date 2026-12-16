export type ThemeMode = 'night' | 'light';

export const THEME_STORAGE_KEY = 'builin_theme_mode_v1';

export function normalizeThemeMode(value: unknown): ThemeMode {
  return value === 'light' ? 'light' : 'night';
}

export function readStoredTheme(
  storage?: Pick<Storage, 'getItem'> | null,
): ThemeMode {
  try {
    const target =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    if (!target) {
      return 'night';
    }
    return normalizeThemeMode(target.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'night';
  }
}

export function saveStoredTheme(
  mode: ThemeMode,
  storage?: Pick<Storage, 'setItem'> | null,
): void {
  try {
    const target =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    target?.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors cleanly
  }
}

export function applyThemeToDocument(
  mode: ThemeMode,
  doc: Document | undefined = typeof document !== 'undefined'
    ? document
    : undefined,
): void {
  if (!doc) {
    return;
  }
  const root = doc.documentElement;
  root.dataset.theme = mode;
  root.classList.toggle('dark', mode === 'night');
  root.style.colorScheme = mode === 'night' ? 'dark' : 'light';
}
