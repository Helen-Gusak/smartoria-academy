/* EduPlanet Academy – shared language preference (interface only). */
(function () {
  'use strict';
  const script = document.currentScript;
  if (!script) return;
  const page = script.dataset.page;
  const current = script.dataset.lang === 'ru' ? 'ru' : 'uk';
  if (!['index','family','teacher','logic','mental','reading'].includes(page)) return;
  const url = new URL(location.href);
  const explicit = url.searchParams.get('lang');
  let preferred = current;
  try {
    const saved = localStorage.getItem('eduLang');
    if (saved === '1' || saved === '2') preferred = saved === '2' ? 'ru' : 'uk';
  } catch {}
  if (explicit === 'uk' || explicit === 'ru') preferred = explicit;
  function save(lang) { try { localStorage.setItem('eduLang',lang === 'ru' ? '2' : '1'); } catch {} }
  function target(lang) {
    const next = new URL(page + (lang === 'ru' ? '-ru' : '') + '.html',location.href);
    next.search = url.search;
    next.searchParams.set('lang',lang);
    next.hash = url.hash;
    return next.href;
  }
  save(preferred);
  if (preferred !== current) {
    location.replace(target(preferred));
    return;
  }
  // Remove the one-time argument so a bookmarked URL does not override future choices.
  if (explicit === current) {
    url.searchParams.delete('lang');
    try { history.replaceState(history.state,'',url.href); } catch {}
  }
  function mount() {
    const bar = document.createElement('div');
    bar.className = 'edu-language-bar';
    bar.style.cssText = 'display:flex;align-items:center;justify-content:flex-end;gap:6px;flex-wrap:wrap;padding:8px 18px;box-sizing:border-box;background:#f1eef9;color:#30295c;font:600 14px/1.4 Arial,sans-serif';
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label',current === 'ru' ? 'Язык интерфейса' : 'Мова інтерфейсу');
    const label = document.createElement('span');
    label.textContent = current === 'ru' ? '🌐 Язык:' : '🌐 Мова:';
    bar.append(label);
    for (const [lang, name] of [['uk','Українська'],['ru','Русский']]) {
      const link = document.createElement('a');
      link.href = target(lang);
      link.textContent = name;
      link.lang = lang;
      link.style.cssText = 'padding:7px 12px;border-radius:14px;text-decoration:none;display:inline-block;border:1px solid #ded8ef;'+(lang===current?'background:#57389c;color:white':'background:white;color:#30295c');
      if (lang === current) link.setAttribute('aria-current','true');
      link.addEventListener('click',function(e){
        if (lang === current) { e.preventDefault(); return; }
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        save(lang);
        // Only an explicit switch changes the active learner's display choice.
        // The profile language and all Firestore data are untouched.
        try {
          const key = 'eduStudentLanguageOverrideV1';
          const learner = JSON.parse(sessionStorage.getItem(key) || 'null');
          if (learner && typeof learner.uid === 'string') {
            learner.language = lang;
            sessionStorage.setItem(key, JSON.stringify(learner));
          }
        } catch {}
      });
      bar.append(link);
    }
    document.body.prepend(bar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',mount,{once:true}); else mount();
})();
