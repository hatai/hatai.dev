import { LANG_PREF_KEY } from './i18n'

// Inline script injected at the top of <head> by the root shell (__root.tsx),
// so it runs before first paint. The site is fully static — there is no server
// to negotiate content language with — so the decision is made here: visitors
// on an English page are replaced to the /ja URL when prefersJapanese()
// (i18n.ts) would say yes. This string re-implements that decision in
// dependency-free form; keep the two in sync (the key and the rules are
// covered by tests in i18n.test.ts / lang-redirect.test.ts).
export const LANG_REDIRECT_SCRIPT = `(function(){try{var p=location.pathname;if(p==='/ja'||p.indexOf('/ja/')===0)return;var s=null;try{s=localStorage.getItem('${LANG_PREF_KEY}')}catch(e){}if(s==='en')return;var ja=s==='ja';if(!ja){var l=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];var h=(l[0]||'').toLowerCase();ja=h==='ja'||h.indexOf('ja-')===0}if(ja){location.replace((p==='/'?'/ja':'/ja'+p)+location.search+location.hash)}}catch(e){}})();`
