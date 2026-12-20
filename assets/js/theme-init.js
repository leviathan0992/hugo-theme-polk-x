// Runs before first paint (blocking, in <head>) so the page never flashes the wrong theme.
(() => {
  const storageKey = 'theme';
  let saved = null;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {}
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (saved === 'system') {
    try {
      localStorage.removeItem(storageKey);
    } catch {}
    saved = null;
  }
  if (saved !== 'dark' && saved !== 'light') saved = null;

  const theme = saved ? saved : prefersDark ? 'dark' : 'light';
  document.documentElement.dataset.themePref = saved ? theme : 'system';
  document.documentElement.dataset.theme = theme;
})();
