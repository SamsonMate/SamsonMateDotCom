// Runs before the first paint, so the page doesn't flash the wrong theme.
// A separate file because the security rules in _headers don't allow scripts inside the page.
try {
  const theme = localStorage.getItem('theme')
  if (theme) document.documentElement.dataset.theme = theme
} catch { /* storage blocked: follow the system theme */ }
