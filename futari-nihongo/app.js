/* Start-up, routing and the frame around the screens. */
(function () {
  'use strict';
  const { $, $$, esc, icon, seal } = FN, NAV = [['today', 'आज', 'today'], ['lessons', 'पाठ', 'book'], ['pics', 'चित्र', 'pic'], ['letters', 'अक्षर', 'pen'], ['practice', 'अभ्यास', 'mic'], ['tests', 'टेस्ट', 'test']], TITLE = document.title;
  FN.theme = () => { const t = (FN.S.ui || {}).theme, r = document.documentElement; if (t === 'light' || t === 'dark') r.dataset.theme = t; else if (!window.claude) delete r.dataset.theme; };
  FN.look = function () { const r = document.documentElement, s = (FN.me() || { set: { furi: 1, dev: 1, roma: 0 } }).set; r.dataset.furi = s.furi; r.dataset.dev = s.dev; r.dataset.roma = s.roma; head(); };
  function head() {
    const p = FN.me(), at = (location.hash.slice(1).split('-')[0] || 'today'), a = k => (k === at || (k === 'lessons' && at === 'lesson') || (k === 'pics' && (at === 'scene' || at === 'manga'))) ? ' aria-current="page"' : '';
    $('#tabs').innerHTML = NAV.map(n => '<a href="#' + n[0] + '"' + a(n[0]) + '>' + n[1] + '</a>').join('');
    $('#dock').innerHTML = NAV.map(n => '<a href="#' + n[0] + '"' + a(n[0]) + '>' + icon(n[2]) + n[1] + '</a>').join('');
    $('#who').innerHTML = p ? seal(p) + '<span>' + esc(p.name) + '</span>' : '';
  }
  FN.render = function (keep) {
    FN.stopPlay(); if (!keep) FN.Voice.stop(); const m = $('#main'), y = scrollY, none = !FN.people().length; document.body.classList.toggle('bare', none);
    if (none) { const g = FN.gate && !FN.pass && !((FN.S.ui || {}).try && location.hash !== '#unlock'); document.body.classList.toggle('land', !!g); m.innerHTML = g ? FN.gate.unlock() : FN.views.welcome(); return; } document.body.classList.remove('land');
    const h = location.hash.slice(1).split('-'), v = h[0] || 'today';
    if (v === 'lesson') { const n = +h[1] || 1; m.innerHTML = FN.views.lesson(n, h[2]); document.title = 'पाठ ' + n + ', ' + TITLE; }
    else { m.innerHTML = (FN.views[v] || FN.views.today)(h[1]); document.title = TITLE; }
    FN.look(); if (keep) scrollTo(0, y); else scrollTo(0, v === 'lesson' && h[2] && FN._ln === h[1] ? Math.min(y, ($('.ltabs') || m).offsetTop - 60) : 0); FN._ln = v === 'lesson' ? h[1] : null;
  };
  addEventListener('hashchange', () => { if (!FN.Quiz.on) FN.render(); });
  const calm = () => !FN.Quiz.on && !$('#sheet').open && !/INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || '');

  FN.load(); FN.theme(); const art = !!(window.claude && window.claude.use);
  if (art && !FN.people().length) { document.body.classList.add('bare'); $('#main').innerHTML = '<p class="band">खोल रहे हैं…</p>'; } else FN.render();
  /* the page reloads after the first yes to the microphone: carry on where we were */
  if (FN.Voice.justAllowed() && FN.Quiz.saved() && FN.people().length) { FN.Quiz.resume(); FN.toast('माइक चालू है। अब बोलिए।'); }

  if (art) {
    const late = setTimeout(() => { if (!FN.people().length && !$('.welf')) FN.render(); }, 6000);
    FN.Sync.start(() => { if (calm()) FN.render(1); }).then(async () => {
      clearTimeout(late);
      if (FN.people().length && !FN.S.active) { const a = await Promise.race([FN.Sync.hint, new Promise(r => setTimeout(r, 3000))]); if (a && FN.people().some(p => p.id === a)) { FN.S.active = a; FN.put(); } }
      if (!FN.Quiz.on && (FN.people().length || !$('.welf'))) FN.render(1);
      if (FN.people().length && !FN.S.active) FN.A.pickwho();
    });
    const use = n => window.claude.use(n).catch(() => null);
    use('downloads').then(d => { FN.dl = d; }); use('tts').then(t => { if (t) FN.Voice.useCap(t); });
    use('desktop').then(async d => { if (!d || !d.install) return; const s = await d.install.state(); if (s === 'available') { FN.inst = 'new'; FN.doInstall = () => d.install.request(); } else if (s === 'installed' && d.install.open) { FN.inst = 'open'; FN.doInstall = () => d.install.open(); } if (FN.inst && calm()) FN.render(1); }).catch(() => { });
  } else {
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); FN.inst = 'new'; FN.doInstall = async () => { FN.inst = null; await e.prompt(); }; if (calm()) FN.render(1); });
    addEventListener('appinstalled', () => { FN.inst = null; if (calm()) FN.render(1); });
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { });
  }
})();
