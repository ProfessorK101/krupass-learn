export const DARK_MODE_KEY = 'kp_dark_mode';

export function getDarkMode() {
  try {
    const stored = localStorage.getItem(DARK_MODE_KEY);
    if (stored !== null) return stored === 'true';
    // Default: check system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

export function setDarkMode(isDark) {
  try {
    localStorage.setItem(DARK_MODE_KEY, isDark ? 'true' : 'false');
    if (isDark) {
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.style.colorScheme = 'light';
    }
  } catch (e) {
    console.warn('setDarkMode failed', e);
  }
}

export function initDarkMode() {
  const isDark = getDarkMode();
  setDarkMode(isDark);
}
