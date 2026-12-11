import { expect, jest, test } from '@jest/globals';

import { readThemePreference, saveThemePreference } from './themePreference.js';

test.each([false, true])('restores a saved dark mode value of %s on startup', (isDark) => {
  const values = new Map();
  const localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  const matchMedia = jest.fn(() => ({ matches: !isDark }));

  expect(readThemePreference({ localStorage, matchMedia })).toBe(!isDark);
  saveThemePreference({ localStorage }, isDark);
  matchMedia.mockClear();
  expect(readThemePreference({ localStorage, matchMedia })).toBe(isDark);
  expect(matchMedia).not.toHaveBeenCalled();
});

test('falls back to the system theme when browser storage is blocked', () => {
  const browser = {
    get localStorage() {
      throw new Error('Storage blocked');
    },
    matchMedia: jest.fn(() => ({ matches: true })),
  };

  expect(() => saveThemePreference(browser, false)).not.toThrow();
  expect(readThemePreference(browser)).toBe(true);
  expect(browser.matchMedia).toHaveBeenCalledWith('(prefers-color-scheme: dark)');
});
