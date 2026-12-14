/* Legal pages: English or Vietnamese. ?lang= → the landing page's saved choice → browser languages → English. */
(() => {
  const pick = tag => (tag || '').toLowerCase().split('-')[0] === 'vi' ? 'vi' : null;
  function detect() {
    const q = new URLSearchParams(location.search).get('lang');
    if (q) return pick(q) || 'en';
    try { const saved = localStorage.getItem('syll-lang'); if (saved) return pick(saved) || 'en'; } catch (e) { /* storage blocked */ }
    return (navigator.languages || [navigator.language]).map(pick).find(Boolean) || 'en';
  }
  function apply(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll('article[lang]').forEach(a => { a.hidden = a.lang !== lang; });
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.querySelectorAll('[data-en]').forEach(e => { e.textContent = e.dataset[lang]; });
    const h1 = document.querySelector(`article[lang="${lang}"] h1`);
    if (h1) document.title = `${h1.textContent} · Syll`;
  }
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
    apply(b.dataset.lang);
    try { localStorage.setItem('syll-lang', b.dataset.lang); } catch (e) { /* storage blocked */ }
  }));
  apply(detect());
  // Both languages carry the section, so it is found by name in the visible one.
  const section = location.hash.slice(1);
  if (section) document.querySelector(`article:not([hidden]) [data-section="${CSS.escape(section)}"]`)?.scrollIntoView();
})();
