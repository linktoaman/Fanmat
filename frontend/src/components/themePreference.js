const themeKey = 'fanmate.theme';

export function readThemePreference(browser) {
  let preference;
  try {
    preference = browser.localStorage.getItem(themeKey);
  } catch {
    preference = null;
  }
  if (preference === 'dark' || preference === 'light') {
    return preference === 'dark';
  }
  return browser.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function saveThemePreference(browser, isDark) {
  try {
    browser.localStorage.setItem(themeKey, isDark ? 'dark' : 'light');
  } catch {
    return;
  }
}
