import test from 'node:test';
import assert from 'node:assert/strict';
import {
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  normalizeThemeMode,
  readStoredTheme,
  saveStoredTheme,
} from './themeLogic';

test('normalizeThemeMode defaults unknown values to night and accepts light', () => {
  assert.equal(normalizeThemeMode('light'), 'light');
  assert.equal(normalizeThemeMode('night'), 'night');
  assert.equal(normalizeThemeMode(null), 'night');
  assert.equal(normalizeThemeMode(undefined), 'night');
  assert.equal(normalizeThemeMode('dark'), 'night');
  assert.equal(normalizeThemeMode(''), 'night');
});

test('readStoredTheme and saveStoredTheme read, persist, and tolerate storage failures', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };

  assert.equal(readStoredTheme(mockStorage), 'night');
  saveStoredTheme('light', mockStorage);
  assert.equal(store.get(THEME_STORAGE_KEY), 'light');
  assert.equal(readStoredTheme(mockStorage), 'light');

  saveStoredTheme('night', mockStorage);
  assert.equal(readStoredTheme(mockStorage), 'night');

  const failingStorage = {
    getItem() {
      throw new Error('blocked');
    },
    setItem() {
      throw new Error('quota exceeded');
    },
  };

  assert.equal(readStoredTheme(failingStorage), 'night');
  assert.doesNotThrow(() => saveStoredTheme('light', failingStorage));
});

test('applyThemeToDocument updates dataset.theme, dark class, and colorScheme', () => {
  const classes = new Set<string>();
  const mockDoc = {
    documentElement: {
      dataset: {} as Record<string, string>,
      style: { colorScheme: '' },
      classList: {
        toggle(token: string, force?: boolean) {
          if (force === undefined) {
            if (classes.has(token)) {
              classes.delete(token);
              return false;
            }
            classes.add(token);
            return true;
          }
          if (force) {
            classes.add(token);
          } else {
            classes.delete(token);
          }
          return force;
        },
      },
    },
  } as unknown as Document;

  applyThemeToDocument('night', mockDoc);
  assert.equal(mockDoc.documentElement.dataset.theme, 'night');
  assert.equal(classes.has('dark'), true);
  assert.equal(mockDoc.documentElement.style.colorScheme, 'dark');

  applyThemeToDocument('light', mockDoc);
  assert.equal(mockDoc.documentElement.dataset.theme, 'light');
  assert.equal(classes.has('dark'), false);
  assert.equal(mockDoc.documentElement.style.colorScheme, 'light');

  assert.doesNotThrow(() => applyThemeToDocument('light', undefined));
});
