const root = document.documentElement;
try { root.dataset.theme = localStorage.getItem('theme') || ''; } catch {}
const systemDark = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;
  root.classList.toggle('dark', dark);
  const button = document.querySelector('#theme');
  if (button) {
    button.hidden = false;
    button.lastElementChild.textContent = dark ? 'light mode' : 'dark mode';
    button.setAttribute('aria-label', 'Switch to ' + button.lastElementChild.textContent);
  }
}
applyTheme();
systemDark.addEventListener('change', applyTheme);
document.addEventListener('DOMContentLoaded', () => {
  applyTheme();
  document.querySelector('#theme').onclick = () => {
    root.dataset.theme = root.classList.contains('dark') ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    applyTheme();
  };
});
