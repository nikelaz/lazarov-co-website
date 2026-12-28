import bg from './bg.js';
import de from './de.js';
import en from './en.js';
import hr from './hr.js';

const texts = { en, de, bg, hr };
export const languages = Object.entries(texts).map(([code, text]) => ({ code, name: text.languageName }));

// A forgotten translation stops the build instead of leaving a gap on the page.
const keys = (value, path = '') => (typeof value === 'object' ? Object.entries(value).flatMap(([key, inner]) => keys(inner, `${path}.${key}`)) : [path]);
for (const [code, text] of Object.entries(texts)) {
  const missing = keys(en).filter((key) => !keys(text).includes(key));
  if (missing.length) throw new Error(`src/i18n/${code}.js is missing ${missing.join(', ')}`);
}

// English lives at /, the others at /de/, /bg/ and /hr/.
// Each page needs its own list, because Astro keeps notes on it.
export const languagePaths = () => languages.map(({ code }) => ({ params: { lang: code === 'en' ? undefined : code } }));

/** The language of a page address, and the same address without it. */
function split(url) {
  const [, code, rest] = url.pathname.match(/^\/(de|bg|hr)(\/.*)?$/) ?? [];
  return code ? { code, path: rest ?? '/' } : { code: 'en', path: url.pathname };
}

const prefix = (code) => (code === 'en' ? '' : `/${code}`);

/** Everything a page or component needs: its texts, links, and its address in every language. */
export function localize(url) {
  const { code, path } = split(url);
  return {
    lang: code,
    t: texts[code],
    links: {
      home: `${prefix(code)}/`,
      voiceReady: `${prefix(code)}/voice-ready`,
      getVoiceReady: `${prefix(code)}/voice-ready/download`,
      // TODO: these pages don't exist yet in any language
      budgetWarden: '/products/budget-warden',
      esvg: '/products/esvg',
      contact: '/contact',
    },
    versions: languages.map((language) => ({ ...language, path: prefix(language.code) + path })),
  };
}
