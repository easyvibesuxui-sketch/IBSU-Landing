import en from './content/en.json';
import ka from './content/ka.json';

const dicts = { en, ka };
// shared with the IBSU site (same origin), which stores 'ge' / 'en': a Georgian story opens the Georgian site
const STORE = 'ibsu-lang';
const toStore = (l) => (l === 'ka' ? 'ge' : l);
const fromStore = (v) => (v === 'ge' ? 'ka' : v);
const listeners = new Set();
let current = 'en';

export const t = (key, lang = current) =>
  key.split('.').reduce((node, part) => (node == null ? node : node[part]), dicts[lang]);

export const lang = () => current;
export const plain = (s) => s.replace(/\u00ad/g, ''); // without soft hyphens
export const onLangChange = (fn) => listeners.add(fn);

function initialLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q && dicts[q]) return q;
  try {
    const saved = fromStore(localStorage.getItem(STORE));
    if (saved && dicts[saved]) return saved;
  } catch {}
  return 'en';
}

export function apply(next) {
  current = next;
  document.documentElement.lang = next;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = t(el.dataset.i18n);
    if (typeof value === 'string') el.textContent = value;
  });
  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':');
      const value = t(key);
      if (typeof value === 'string') el.setAttribute(attr, value);
    });
  });
  // names that carry soft hyphens for line breaking: the accessible name is the same text without them
  document.querySelectorAll('[data-i18n-name]').forEach((el) => {
    const value = t(el.dataset.i18nName);
    if (typeof value === 'string') el.setAttribute('aria-label', plain(value));
  });
  try { localStorage.setItem(STORE, toStore(next)); } catch {}
  listeners.forEach((fn) => fn(next));
}

export function initI18n() {
  document.querySelectorAll('[data-lang-toggle]').forEach((btn) =>
    btn.addEventListener('click', () => apply(current === 'en' ? 'ka' : 'en')),
  );
  apply(initialLang());
}
