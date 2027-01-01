/* One runner for everything that asks questions: daily practice, drills, tests, voice teacher, two-player match. */
(function () {
  'use strict';
  const { $, $$, esc, jp, mix, dev, rom, plain, reading, ruby, REG } = FN, V = FN.Voice, LIVE = 'futari-live';
  const SEC = { v: 'शब्द', c: 'कांजी', k: 'अक्षर', g: 'व्याकरण', l: 'सुनना', r: 'पढ़ना', s: 'बोलना', w: 'लिखना', f: 'क्रिया-रूप', n: 'गिनती', p: 'वाक्यांश' };
  let Q = null, box = null, t0 = 0, pad = null, tick = 0, lock = false;
  const I = n => FN.icon(n), cur = () => Q && Q.qs && Q.qs[Q.i];
  const live = () => { try { Q && Q.mode !== 'done' ? localStorage.setItem(LIVE, JSON.stringify(Object.assign({ at: Date.now() }, Q))) : localStorage.removeItem(LIVE); } catch (e) { } };
  const saved = () => { try { const x = JSON.parse(localStorage.getItem(LIVE)); return x && x.qs && x.i < x.qs.length && Date.now() - x.at < 432e5 ? x : null; } catch (e) { return null; } };
  const drop = () => { try { localStorage.removeItem(LIVE); } catch (e) { } };

  /* o: {title, qs, mode:'learn'|'drill'|'exam'|'duel', kind, limit, players, auto, again} */
  function run(o) {
    if (!o.qs || !o.qs.length) { FN.toast('इस चुनाव में कोई सवाल नहीं मिला। ज़्यादा पाठ चुनिए।'); return; }
    if (o.les) o.p0 = Math.round(FN.lessonPct(o.les) * 100);
    Q = Object.assign({ i: 0, ans: [], start: Date.now(), who: (FN.me() || {}).id, hash: location.hash || '#today' }, o); open();
  }
  function resume() { const x = saved(); if (x) { Q = x; if (Q.limit) Q.end = Date.now() + (Q.left || Q.limit) * 1000; open(); } }
  function open() {
    if (Q.limit && !Q.end) Q.end = Date.now() + Q.limit * 1000;
    document.documentElement.classList.add('inquiz'); box = $('#quiz'); box.hidden = false; clearInterval(tick); if (Q.limit) tick = setInterval(clock, 500); draw();
  }
  function close(go) { V.stop(); V.halt(); pad && pad.stop(); pad = null; clearInterval(tick); Q = null; box.hidden = true; box.innerHTML = ''; document.documentElement.classList.remove('inquiz'); if (go) location.hash = go; FN.render(); }
  function quit() {
    if (!Q || Q.mode === 'done') return close();
    FN.ask(Q.mode === 'exam' ? 'टेस्ट बीच में छोड़ें? बाद में यहीं से जारी रख सकते हैं।' : 'अभ्यास रोकें? बाद में यहीं से जारी रख सकते हैं।', 'रोक दें', () => { if (Q && Q.limit) Q.left = Math.max(5, Math.round((Q.end - Date.now()) / 1000)); live(); close(); });
  }
  function clock() { if (!Q || !Q.limit) return; const s = Math.max(0, Math.round((Q.end - Date.now()) / 1000)), e = $('.qtime', box); if (e) { e.textContent = Math.floor(s / 60) + ':' + FN.pad(s % 60); e.classList.toggle('low', s < 60); } if (!s) { clearInterval(tick); FN.toast('समय पूरा हुआ'); finish(); } }

  /* ---------- drawing a question ---------- */
  const spk = (src, big) => '<button class="spk' + (big ? ' xl' : '') + '" data-a="say" data-s="' + esc(src) + '" aria-label="सुनिए">' + I('sound') + '</button>';
  const opt = (q, x) => q.ok === 'pic' ? FN.pic(x) : q.ok === 'hi' ? '<span class="hi">' + mix(esc(x)) + '</span>' : q.ok === 'jpk' ? '<span class="jp" lang="ja">' + esc(plain(x)) + '</span>' : q.ok === 'jpb' ? '<span class="jp bigc" lang="ja">' + esc(plain(x)) + '</span>' : jp(x);
  function cells(src, nf) {
    const p = plain(src); if ([...p].length <= 6 && !/[a-zA-Z]/.test(p)) {
      if (nf || !/\{/.test(src)) return '<div class="masu n' + [...p].length + '" lang="ja">' + [...p].map(c => '<span>' + esc(c) + '</span>').join('') + '</div>';
    }
    return '<div class="bigjp' + (nf ? ' nf' : '') + '">' + jp(src) + '</div>';
  }
  function prompt(q) {
    let h = '';
    if (q.pic) h += '<div class="qpic">' + FN.pic(q.pic) + '</div>';
    if (q.panel) h += '<div class="qpan">' + FN.INK.defs + FN.mangaPanel(q.panel.k, Object.assign({ flat: 1 }, q.panel)) + '</div>';
    if (q.hear) h += '<div class="hear"><b>सामने वाला:</b> <span>' + jp(q.hear) + '</span></div>';
    if (q.sit) h += '<p class="hq sit">' + mix(esc(q.sit)) + '</p>';
    if (q.pass) h += '<div class="pass">' + (q.spoken ? '<button class="btn line" data-a="say" data-s="' + esc(q.pass) + '">' + I('sound') + 'कहानी सुनिए</button>' : '<p>' + jp(q.pass) + '</p>') + '</div>';
    if (q.big) h += cells(q.big, q.nofuri);
    if (q.hq) h += '<p class="hq">' + esc(q.hq) + '</p>';
    if (q.sub) h += '<p class="qsub">' + mix(esc(q.sub)) + '</p>';
    if (q.line) h += '<p class="qline">' + mixline(q.line) + '</p>';
    if (q.hint) h += '<p class="qsub">' + mix(esc(q.hint)) + '</p>';
    if (q.say && q.hear) h += '<div class="ear">' + spk(q.say) + '</div>';
    else if (q.say && !q.pass && q.t !== 'talk') h += '<div class="ear">' + spk(q.say, 1) + (q.hq ? '' : '<button class="link" data-a="q-text">आवाज़ नहीं आई? लिखा हुआ देखें</button>') + '</div>';
    return h;
  }
  const mixline = s => jp(s);
  function draw() {
    lock = false; pad = null; V.halt();
    const q = Q.qs[Q.i], duel = Q.mode === 'duel', pl = duel ? FN.people().find(p => p.id === Q.players[Q.i % 2]) : null;
    const total = Q.qs.length, done = Q.ans[Q.i];
    let body = '';
    if (q.t === 'intro') body = intro(q);
    else {
      body = '<p class="qask">' + esc(q.ask) + '</p>' + prompt(q);
      if (q.t === 'mc') body += '<div class="ops ' + (q.ok === 'pic' ? 'opic' : q.ok || '') + '">' + q.op.map((x, i) => '<button class="op" data-a="q-pick" data-i="' + i + '"' + (Q.mode === 'exam' && done && done.val === i ? ' aria-pressed="true"' : '') + '><i>' + (i + 1) + '</i>' + opt(q, x) + '</button>').join('') + '</div>';
      if (q.t === 'type') body += '<form class="typ" data-f="q-type"><input id="q-in" class="jpin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="' + (q.kana ? 'ka या का' : 'tabemasu, ताबेमासु या たべます') + '" aria-label="आपका जवाब"><button class="btn">जाँचें</button></form>';
      if (q.t === 'pair') { const m = Q.pm || (Q.pm = {}), cell = (k, i) => { const x = q.ps[i], done = m[i]; return '<button class="pc' + (done ? ' y' : '') + '" data-a="q-pair" data-k="' + k + '" data-i="' + i + '"' + (done ? ' disabled' : '') + '>' + (k ? (x.pic ? FN.pic(x.pic) : '') + '<span class="hi">' + mix(esc(x.hi.split(/[,;]/)[0])) + '</span>' : jp(x.src)) + '</button>'; }; body += '<div class="pairs"><div>' + q.a1.map(i => cell(0, i)).join('') + '</div><div>' + q.a2.map(i => cell(1, i)).join('') + '</div></div><p class="wmsg" id="q-pm" role="status">पहले जापानी शब्द छुइए, फिर उसका जोड़</p>'; }
      if (q.t === 'order') { if (!Q.pos) Q.pos = []; body += '<div class="line0" id="q-line"></div><div class="tiles" id="q-pool"></div>' + (Q.mode === 'exam' ? '' : '<button class="btn wide" data-a="q-order" id="q-oc" disabled>जाँचें</button>'); }
      if (q.t === 'flip') { const c = REG[q.id], f = c.k === 'v' ? c.src : c.k === 'c' ? c.ch : c.k === 'g' ? c.p : c.ch; body += '<div class="flip">' + (q.side === 'hi' ? '<p class="hq">' + mix(esc(q.hi)) + '</p>' : cells(f)) + '</div><button class="btn wide" data-a="q-flip" id="q-fl">पलटिए</button><div id="q-sr"></div>'; }
      if (q.t === 'write') body += '<div class="wpad"><div id="q-pad"></div><p class="wmsg" id="q-wm" role="status">पहला स्ट्रोक बनाइए</p><div class="row"><button class="btn line" data-a="q-hint">संकेत</button><button class="btn line" data-a="q-show">बनाकर दिखाएँ</button></div></div>';
      if (q.t === 'say' || q.t === 'talk') body += say(q);
      if (q.t === 'mc' || q.t === 'type') if (Q.mode !== 'exam') body += '<button class="link skip" data-a="q-skip">मुझे नहीं पता</button>';
    }
    const exam = Q.mode === 'exam', nAns = Q.ans.filter(Boolean).length;
    box.className = 'quiz' + (duel ? ' duel c-' + pl.color : '');
    box.innerHTML = '<div class="qtop"><button class="icb" data-a="q-quit" aria-label="बंद करें">' + I('x') + '</button><div class="qbar" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + (exam ? nAns : Q.i) + '">' + segs() + '</div><span class="qn">' + (Q.i + 1) + '/' + total + '</span>' + (exam || duel ? '' : tally()) + (Q.limit ? '<span class="qtime"></span>' : '') + '</div>' +
      (duel ? '<div class="dscore">' + Q.players.map((id, k) => { const p = FN.people().find(x => x.id === id); return '<span class="' + (k === Q.i % 2 ? 'on' : '') + '">' + FN.seal(p) + esc(p.name) + ' <b>' + dscore(k) + '</b></span>'; }).join('') + '</div>' : '') +
      '<div class="qmain"><div class="qpaper">' + body + '</div></div><div class="qfoot" id="q-foot" aria-live="polite">' + (exam ? examNav() : '') + '</div>';
    clock(); t0 = Date.now(); box.scrollTop = 0; live(); start(q);
  }
  /* one cell for each question: green right, red wrong, plain = still to come */
  const segs = () => Q.qs.map((x, i) => { const a = Q.ans[i]; return '<i class="' + (i === Q.i ? 'now ' : '') + (!a ? '' : Q.mode === 'exam' ? 'a' : a.ok ? 'y' : 'n') + '"></i>'; }).join('');
  const tally = () => { const a = Q.ans.filter(Boolean), y = a.filter(x => x.ok).length; return '<span class="tl"><b class="y">' + I('check') + y + '</b><b class="n">' + I('x') + (a.length - y) + '</b></span>'; };
  const top = () => { const b = $('.qbar', box); if (b) b.innerHTML = segs(); const t = $('.tl', box); if (t) t.outerHTML = tally(); };
  const dscore = k => Q.ans.filter((a, i) => a && a.ok && i % 2 === k).length;
  function start(q) {
    if (q.t === 'order') { const a = Q.ans[Q.i]; Q.pos = Q.mode === 'exam' && a && Array.isArray(a.val) ? a.val.slice() : []; tiles(); }
    const pv = $('.qpic .pic', box); if (pv) FN.play(pv, 2); if (q.t === 'intro') $$('.qpaper .pic', box).forEach(x => FN.play(x, 3)); if (q.t === 'pair') { Q.sel = null; Q.miss = {}; }
    if (q.t === 'type') { const i = $('#q-in'); i.addEventListener('input', () => { const v = i.value; if (/[a-z]/i.test(v) && !/[ऀ-ॿ]/.test(v)) { const k = FN.toKana(v, true); if (k !== v) i.value = k; } }); if (matchMedia('(pointer:fine)').matches) i.focus(); }
    if (q.t === 'write') writer(q);
    if ((q.say && !q.spoken && FN.me().set.auto) || q.t === 'talk') V.say(q.say);
    if (q.t === 'intro' && FN.me().set.auto) V.say(q.say);
    if (q.t === 'say' && Q.auto) teacher(q);
  }
  function examNav() { const last = Q.i === Q.qs.length - 1; return '<div class="row sp"><button class="btn line" data-a="q-prev"' + (Q.i ? '' : ' disabled') + '>पीछे</button><button class="link" data-a="q-done">जमा करें</button><button class="btn" data-a="' + (last ? 'q-done' : 'q-next') + '">' + (last ? 'पूरा हुआ' : 'आगे') + '</button></div>'; }

  /* first meeting with a new item */
  function intro(q) {
    const c = REG[q.id];
    let h = '<p class="qask">' + ({ v: 'नया शब्द', c: 'नई कांजी', h: 'नया अक्षर', k: 'नया अक्षर', g: 'नया पैटर्न' }[c.k]) + '</p>';
    if (c.k === 'v' && FN.wpic(c)) h += '<div class="qpic">' + FN.pic(FN.wpic(c)) + '</div>';
    if (c.k === 'v') h += '<div class="bigjp">' + jp(c.src) + '</div><p class="dv big">' + esc(dev(c.src)) + '</p><p class="hq">' + mix(esc(c.hi)) + '</p>';
    if (c.k === 'c') h += '<div class="bigk"><div id="q-ani"></div></div><p class="hq">' + esc(c.hi) + '</p><p class="qsub">' + readings(c) + '</p><p class="tip">' + mix(esc(c.tip)) + '</p><ul class="mini">' + c.ws.map(w => '<li>' + jp(w[0]) + '<span>' + mix(esc(w[1])) + '</span></li>').join('') + '</ul>';
    if (c.k === 'h' || c.k === 'k') h += '<div class="bigk"><div id="q-ani"></div></div><p class="hq">' + esc(c.snd) + '</p><p class="qsub">' + esc(rom(c.ch)) + '</p>' + (c.w ? '<p class="tip">' + jp(c.w) + ' <span class="dv">' + esc(dev(c.w)) + '</span> ' + esc(c.hi) + '</p>' : '');
    if (c.k === 'g') h += '<div class="bigjp pat">' + jp(c.p, '', { sp: 1 }) + '</div><p class="hq">' + mix(c.h) + '</p><div class="note">' + mix(c.note) + '</div>' + c.x.slice(0, 2).map(x => FN.example(x)).join('');
    return h + '<div class="row c">' + (q.say ? spk(q.say, 1) : '') + '</div><button class="btn wide" data-a="q-next">समझ गए, आगे</button>';
  }
  const rdv = s => '<span class="dv">' + s.split(',').map(x => esc(FN.wdev(x.trim().replace('-', '')))).join(', ') + '</span>';
  const readings = c => [c.on && 'ओन: ' + jp(c.on) + ' ' + rdv(c.on), c.kun && 'कुन: ' + jp(c.kun) + ' ' + rdv(c.kun)].filter(Boolean).join('<br>');

  /* ---------- speaking ---------- */
  function say(q) {
    const talk = q.t === 'talk';
    return (talk ? '<div class="ear">' + spk(q.say, 1) + '</div><details class="peek"><summary>सवाल लिखा हुआ देखें</summary><p>' + jp(q.say) + '</p><p>' + esc(q.qhi) + '</p></details>' : '<details class="peek"' + (Q.read ? ' open' : '') + '><summary>पढ़कर बोलना है</summary><p>' + jp(q.ans) + '</p><p class="dv">' + esc(dev(q.ans)) + '</p></details>') +
      (V.can() ? '<button class="mic" data-a="q-mic" id="q-mic" aria-label="बोलिए">' + I('mic') + '</button><p class="wmsg" id="q-sm" role="status">माइक दबाकर बोलिए</p>'
        : '<p class="wmsg">ज़ोर से बोलिए, फिर जवाब मिलाइए।' + (V.blocked ? ' (इस जगह माइक की इजाज़त नहीं मिली)' : ' (आवाज़ पहचानने के लिए Chrome या Edge में खोलिए)') + '</p>') +
      '<div class="row c"><button class="btn line" data-a="q-self">' + (talk ? 'नमूना जवाब देखें' : 'जवाब देखें') + '</button></div><div id="q-sr"></div>';
  }
  async function mic() {
    const q = Q.qs[Q.i], m = $('#q-mic'), s = $('#q-sm'); if (!m || lock) return;
    if (m.classList.contains('on')) { V.halt(); return; }
    m.classList.add('on'); s.textContent = 'सुन रहा हूँ… बोलिए';
    try {
      const al = await V.listen({ part: t => { s.textContent = t; } }); if (cur() !== q) return;
      m.classList.remove('on'); judgeSay(q, al);
    } catch (e) {
      if (cur() !== q) return; m.classList.remove('on');
      if (V.blocked) { FN.toast('माइक की इजाज़त नहीं मिली। ब्राउज़र में माइक चालू करें, या ख़ुद जाँचें।'); draw(); return; }
      s.textContent = e === 'network' ? 'आवाज़ पहचानने के लिए इंटरनेट चाहिए।' : 'कुछ सुनाई नहीं दिया। फिर से माइक दबाइए।';
      if (Q.auto) Q.auto = 0;
    }
  }
  function judgeSay(q, al) {
    q.try = (q.try || 0) + 1; const r = $('#q-sr'), s = $('#q-sm');
    if (q.t === 'talk') {
      const best = al[0], all = al.join(' ') + ' ' + V.score(al, q.ans).kana, ok = [...best].length > 1 && q.keys.some(k => all.includes(k));
      r.innerHTML = '<p class="heard">आपने कहा: <span class="jp" lang="ja">' + esc(best) + '</span></p>'; result(ok, { val: best, note: ok ? '' : 'इस सवाल के जवाब में यह पैटर्न काम आएगा। नमूना देखिए।' }); return;
    }
    const x = V.score(al, q.ans); s.textContent = '';
    r.innerHTML = '<p class="heard">सुनाई दिया: <span class="jp" lang="ja">' + esc(x.text) + '</span> <b>' + Math.round(x.pct * 100) + '%</b></p><p class="diff">' + x.words.map(w => '<span class="' + (w.ok ? 'y' : 'n') + '">' + jp(w.t) + '</span>').join('') + '</p>';
    if (x.ok) return result(true, { val: x.text });
    if (q.try >= 3 || (Q.auto && q.try >= 2)) return result(x.near, { val: x.text, near: x.near });
    s.textContent = x.near ? 'लगभग सही! रेखांकित शब्द फिर से बोलिए।' : 'फिर से कोशिश कीजिए।';
    if (Q.auto) setTimeout(() => { if (cur() === q && !lock) V.say(q.ans).then(() => cur() === q && !lock && mic()); }, 500);
  }
  async function teacher(q) { await V.say(q.hi, { lang: 'hi' }); if (cur() === q && Q.auto && !lock && V.can()) mic(); }
  function self() { const q = Q.qs[Q.i]; if (lock) return; V.halt(); V.say(q.ans); $('#q-sr').innerHTML = '<div class="selfc"><p class="bigjp s">' + jp(q.ans) + '</p><p class="dv">' + esc(dev(q.ans)) + '</p>' + (q.t === 'talk' ? '<p>' + esc(q.hi) + '</p>' : '') + '<p>आपने कैसा बोला?</p><div class="row c"><button class="btn line" data-a="q-sbad">नहीं हुआ</button><button class="btn" data-a="q-sok">सही बोला</button></div></div>'; }

  /* ---------- writing ---------- */
  function writer(q) {
    const w = $('#q-pad'), m = $('#q-wm'), T = { ok: 'सही, अगला स्ट्रोक', no: 'जगह या आकार अलग है, फिर से', rev: 'दिशा उलटी है, दूसरी तरफ़ से खींचिए', order: 'क्रम अलग है, पहले दूसरा स्ट्रोक आएगा' };
    pad = FN.Write.pad(w, q.ch, { mode: q.trace ? 'trace' : 'memory', tell: (k, x) => { if (T[k]) m.textContent = T[k] + (k === 'ok' ? ' (' + x + '/' + FN.STROKES[q.ch].length + ')' : ''); }, done: r => { m.textContent = 'पूरा हुआ'; result(r.ok, { note: r.ok ? '' : r.miss + ' बार स्ट्रोक अलग बना। क्रम एक बार देख लीजिए।' }); } });
  }

  /* ---------- word order ---------- */
  function tiles() {
    const q = Q.qs[Q.i], used = new Set(Q.pos);
    $('#q-line').innerHTML = Q.pos.map(i => '<button class="tile" data-a="q-un" data-i="' + i + '">' + jp(q.ts[i]) + '</button>').join('') || '<span class="ph">यहाँ वाक्य बनेगा</span>';
    $('#q-pool').innerHTML = q.sh.map(i => '<button class="tile" data-a="q-put" data-i="' + i + '"' + (used.has(i) ? ' disabled' : '') + '>' + jp(q.ts[i]) + '</button>').join('');
    const oc = $('#q-oc'); if (oc) oc.disabled = Q.pos.length !== q.ts.length; if (Q.mode === 'exam' && Q.pos.length === q.ts.length && !(Q.ans[Q.i] && String(Q.ans[Q.i].val) === String(Q.pos))) { keep(q); top(); saidSo(); live(); }
  }

  /* ---------- grading ---------- */
  function result(ok, o) {
    if (lock) return; o = o || {}; const q = Q.qs[Q.i], sec = (Date.now() - t0) / 1000;
    if (Q.mode === 'exam') { Q.ans[Q.i] = { ok, val: o.val, sec: Math.round(sec) }; live(); top(); saidSo(); return; }
    lock = true; Q.ans[Q.i] = { ok, val: o.val, sec: Math.round(sec) };
    if (q.t === 'flip') { FN.fx(ok); FN.grade(q.id, ok, sec, { known: 1 }); live(); if (Q.i >= Q.qs.length - 1) return finish(); Q.i++; return draw(); }
    if (q.t === 'pair') { q.ps.forEach((x, i) => { if (REG[x.id]) FN.grade(x.id, !(Q.miss || {})[i], sec / q.ps.length, { known: q.known }); }); Q.pm = null; }
    else if (Q.mode !== 'duel') { if (q.id && !q.re && REG[q.id]) FN.grade(q.id, ok, sec, { known: q.known }); else FN.log(ok, sec); }
    if (!ok && Q.mode === 'learn' && q.t !== 'pair' && (q.n0 || 0) < 2) { const n = (q.id && !/^[hk]:/.test(q.id) ? FN.make(q.id, 0, FN.me().set) : null) || JSON.parse(JSON.stringify(q)); n.re = 1; n.n0 = (q.n0 || 0) + 1; delete n.try; Q.qs.splice(Math.min(Q.qs.length, Q.i + 4), 0, n); }
    feedback(ok, o, q); live();
  }
  /* in a test: the answer is stored, the result comes at the end */
  function saidSo() { let e = $('.saved', box); if (!e) { e = document.createElement('p'); e.className = 'saved'; e.setAttribute('role', 'status'); const w = $('.ops', box) || $('.tiles', box); w && w.after(e); } e.innerHTML = I('check') + 'जवाब दर्ज हो गया। आगे बढ़ने से पहले बदल सकते हैं।'; e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); }
  const MK = ok => ok ? '<svg viewBox="0 0 60 60"><path d="M13 32 26 45 48 17"/></svg>' : '<svg viewBox="0 0 60 60"><path d="M16 16 44 44M44 16 16 44"/></svg>';
  function feedback(ok, o, q) {
    const c = REG[q.id], f = $('#q-foot'), jpAns = q.ans, lone = c && c.k === 'c' && q.ans === c.ch, rd = lone ? (c.kun || c.on).split(',')[0].trim().replace('-', '') : null; if (lone) q.vo = rd;
    let run = 0; for (let i = Q.i; i >= 0 && Q.ans[i]; i--) { if (!Q.ans[i].ok) break; run++; }
    FN.fx(ok); top(); box.classList.add(ok ? 'isy' : 'isn');
    $$('.op', box).forEach((b, i) => { b.disabled = true; const mine = i === o.val, right = i === q.a; if (right) b.classList.add('y'); else if (mine) b.classList.add('n'); if (right || mine) { const t = $('i', b); if (t) t.innerHTML = I(right ? 'check' : 'x'); b.insertAdjacentHTML('beforeend', '<em class="tagx">' + (mine ? right ? 'आपका जवाब सही है' : 'आपका जवाब' : 'सही जवाब') + '</em>'); } });
    $$('.qpaper .nf,.qpaper .masu', box).forEach(e => { if (q.nofuri) e.outerHTML = '<div class="bigjp">' + jp(q.big) + '</div>'; });
    const bl = $('.qline .blank', box); if (bl && q.t === 'mc') { bl.className = 'fill'; bl.innerHTML = ruby(q.op[q.a]); }
    $('.skip', box) && $('.skip', box).remove();
    const pp = $('.qpaper', box); if (pp) pp.insertAdjacentHTML('beforeend', '<div class="bigmk ' + (ok ? 'y' : 'n') + '" aria-hidden="true">' + MK(ok) + '</div>');
    const word = ok ? (o.near ? 'लगभग सही' : FN.pick(['सही!', 'बिल्कुल सही!', 'शाबाश! सही जवाब।', 'बहुत बढ़िया, सही!'])) : o.val == null && q.t === 'mc' ? 'छोड़ दिया' : 'ग़लत', wp = c && c.k === 'v' && !q.pic && q.ok !== 'pic' ? FN.wpic(c) : '';
    let h = '<div class="fbh ' + (ok ? 'y' : 'n') + '"><span class="mark" aria-hidden="true">' + MK(ok) + '</span><p class="fbs">' + word + '</p>' + (ok && run > 2 ? '<span class="run">लगातार ' + run + ' सही</span>' : '') + '</div><div class="fb"><div class="fbt">';
    if (q.t === 'pair') h += '<p>' + (ok ? 'सारे जोड़े मिल गए।' : 'जोड़े मिल गए, पर ' + Object.keys(Q.miss || {}).length + ' शब्दों में चूक हुई। वे जल्दी फिर आएँगे।') + '</p>';
    else {
      if (!ok) h += '<p class="fbk">सही जवाब यह है:</p>';
      if (q.pass) h += '<p>' + jp(q.ans) + '</p>' + (q.spoken ? '<details class="peek"><summary>पूरी कहानी पढ़ें</summary><p>' + jp(q.pass) + '</p></details>' : '');
      else h += '<p class="fba">' + jp(jpAns) + '</p>' + (lone ? '<p class="qsub">' + readings(c) + '</p>' : '<p class="dv">' + esc(q.dv || dev(jpAns)) + '</p>');
      if (q.hi && !(c && (c.k === 'h' || c.k === 'k'))) h += '<p>' + mix(esc(q.hi)) + '</p>';
    }
    if (o.note) h += '<p class="qsub">' + mix(esc(o.note)) + '</p>';
    if (q.why) h += '<p class="qsub">' + mix(esc(q.why)) + '</p>';
    if (c && c.k === 'c') h += '<p class="qsub">' + (lone ? '' : jp(c.ch) + ': ') + mix(esc(c.tip)) + '</p>';
    if (c && c.k === 'g') h += '<details class="peek"><summary>नियम देखें: ' + mix(c.h) + '</summary><div class="note">' + mix(c.note) + '</div></details>';
    h += '</div>' + (wp ? '<div class="fbp">' + FN.pic(wp) + '</div>' : '') + (q.pass || q.t === 'pair' ? '' : spk(q.vo || jpAns)) + '</div><button class="btn wide" data-a="q-next" id="q-go">' + (Q.i === Q.qs.length - 1 ? 'नतीजा देखें' : 'आगे') + '</button>';
    f.innerHTML = h; const g = $('#q-go'); g.focus({ preventScroll: true }); requestAnimationFrame(() => { const e = $$('.op.y,.op.n', box), t = f.getBoundingClientRect().top, b = e.length ? Math.max(...e.map(x => x.getBoundingClientRect().bottom)) + 14 : 0; if (b > t) box.scrollBy({ top: b - t, behavior: 'smooth' }); }); const wv = $('.fbp .pic', f); if (wv) FN.play(wv, 2);
    if (FN.me().set.auto && !q.say && !q.pass && q.t !== 'say' && q.t !== 'pair' && q.sec !== 'k') setTimeout(() => { if (cur() === q && lock) V.say(q.vo || jpAns); }, FN.me().set.fx ? 420 : 0);
    if (Q.auto && ok) setTimeout(() => { if (cur() === q) next(); }, 1300);
    else if (Q.auto) V.say(q.ans).then(() => setTimeout(() => { if (cur() === q && Q.auto && lock) next(); }, 900));
  }
  /* matching pairs */
  function pair(e) {
    const q = Q.qs[Q.i], k = +e.dataset.k, i = +e.dataset.i, m = $('#q-pm'); if (lock) return; const on = $('.pc.on', box);
    if (!k) V.say(q.ps[i].src);
    if (!on || +on.dataset.k === k) { if (on) on.classList.remove('on'); if (on !== e) e.classList.add('on'); m.textContent = k ? 'अब इसका जापानी शब्द छुइए' : 'अब इसका जोड़ छुइए'; return; }
    on.classList.remove('on'); const j = +on.dataset.i;
    if (i === j) { Q.pm[i] = 1; [e, on].forEach(b => { b.disabled = true; b.classList.add('y'); }); const n = Object.keys(Q.pm).length; m.innerHTML = '<b class="y">सही!</b> ' + n + '/' + q.ps.length + ' जोड़े मिल गए'; if (n === q.ps.length) result(Object.keys(Q.miss).length < 1, {}); else FN.fx(1); live(); }
    else { FN.fx(0); Q.miss[k ? j : i] = 1; [e, on].forEach(b => { b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 600); }); m.innerHTML = '<b class="n">ग़लत जोड़।</b> फिर से देखिए'; }
  }
  function next() { if (!Q) return; V.stop(); if (Q.i >= Q.qs.length - 1) return Q.mode === 'exam' ? done() : finish(); Q.i++; draw(); }
  function done() { const n = Q.qs.length - Q.ans.filter(Boolean).length; n ? FN.ask(n + ' सवाल बाक़ी हैं। फिर भी जमा करें?', 'जमा करें', finish) : finish(); }

  /* ---------- results ---------- */
  function finish() {
    V.stop(); clearInterval(tick); const q = Q, real = q.qs.map((x, i) => [x, q.ans[i]]).filter(([x]) => x.t !== 'intro' && !x.re), right = real.filter(([, a]) => a && a.ok).length, total = real.length, secs = {};
    real.forEach(([x, a]) => { const s = secs[x.sec] || (secs[x.sec] = [0, 0]); s[1]++; if (a && a.ok) s[0]++; });
    const wrong = real.filter(([, a]) => !a || !a.ok).map(([x]) => x), dur = Math.round((Date.now() - q.start) / 1000), pct = total ? Math.round(right / total * 100) : 0, was = q.les ? FN.lessonPct(q.les) : 0;
    if (q.mode === 'exam') { real.forEach(([x, a]) => { if (x.id && REG[x.id] && (FN.pr().cards[x.id] || !(a && a.ok))) FN.grade(x.id, !!(a && a.ok), (a && a.sec) || 5); else FN.log(!!(a && a.ok), (a && a.sec) || 1); }); FN.pr().tests.push({ t: Date.now(), n: q.title, k: q.kind || 'test', r: right, a: total, s: secs, d: dur }); FN.save(['log']); }
    if (q.mode === 'duel') { const P = q.players.map((id, k) => ({ id, r: dscore(k), a: q.qs.filter((_, i) => i % 2 === k).length })); FN.S.duels.push({ t: Date.now(), p: P }); FN.save(['duels']); }
    if (q.kind === 'daily') { FN.stamp(); FN.Sync.flush(); }
    if (q.mk && total) FN.mark(q.mk[0], q.mk[1], pct); const nowp = q.les ? FN.lessonPct(q.les) : 0, won = q.pass && pct >= q.pass; FN.fx(q.pass ? won ? 2 : 0 : pct >= 60 ? 2 : 1);
    Q = { mode: 'done', from: q, wrong: wrong.filter(x => x.id && REG[x.id]).map(x => x.id) }; live();
    const p = FN.me();
    let h = '<div class="qtop"><button class="icb" data-a="q-close" aria-label="बंद करें">' + I('x') + '</button></div><div class="qmain"><div class="qpaper res">';
    if (q.mode === 'duel') {
      const [a, b] = q.players.map((id, k) => ({ p: FN.people().find(x => x.id === id), r: q.ans.filter((z, i) => z && z.ok && i % 2 === k).length })), w = a.r === b.r ? null : a.r > b.r ? a : b;
      h += '<h2 class="rekha">' + (w ? esc(w.p.name) + ' की जीत' : 'बराबरी!') + '</h2><div class="duelr">' + [a, b].map(x => '<div class="c-' + x.p.color + (w === x ? ' win' : '') + '">' + FN.seal(x.p, 1) + '<b>' + x.r + '</b><span>' + esc(x.p.name) + '</span></div>').join('') + '</div>';
    } else if (q.kind === 'daily') {
      h += '<div class="stampbig">' + FN.stampSvg(p) + '</div><h2 class="rekha">आज की मुहर लग गई</h2><p class="lead">' + total + ' में से ' + right + ' पहली बार में सही। ' + mins(dur) + ' लगे।' + (FN.streak() > 1 ? ' लगातार ' + FN.streak() + ' दिन।' : '') + '</p>';
    } else h += '<h2 class="rekha">' + esc(q.title) + '</h2>' + (q.pass ? '<div class="goukaku ' + (won ? 'y' : 'n') + '"><span class="jp" lang="ja">' + (won ? '合格' : 'もう一度') + '</span><b>' + (won ? 'पास' : 'एक बार और') + '</b></div>' + (won ? '' : '<p class="qsub">पास होने के लिए ' + q.pass + '% चाहिए।</p>') : '') + '<p class="score"><b>' + right + '</b> / ' + total + '<span>' + pct + '% सही, ' + mins(dur) + '</span></p>';
    const ks = Object.keys(secs); if (q.mode !== 'duel' && ks.length > 1) h += '<div class="bars">' + ks.map(k => '<div class="bar"><span>' + SEC[k] + '</span><i><u style="width:' + (secs[k][0] / secs[k][1] * 100) + '%"></u></i><b>' + secs[k][0] + '/' + secs[k][1] + '</b></div>').join('') + '</div>';
    if (q.les) h += '<div class="lgain"><p>पाठ ' + q.les + ' की प्रगति <b>' + Math.round(nowp * 100) + '%</b>' + (Math.round(nowp * 100) > (q.p0 == null ? Math.round(was * 100) : q.p0) ? ' <span class="up">+' + (Math.round(nowp * 100) - (q.p0 == null ? Math.round(was * 100) : q.p0)) + '</span>' : '') + '</p><i class="pb"><u style="width:' + Math.round(nowp * 100) + '%"></u></i></div>';
    if (wrong.length && q.mode !== 'duel') h += '<h3>इन्हें फिर देखिए</h3><ul class="wl">' + FN.uniq(wrong.map(x => JSON.stringify([x.ans, x.hi, x.line ? 1 : 0, x.pass ? 1 : 0]))).slice(0, 40).map(s => { const x = JSON.parse(s); return '<li>' + (x[3] ? '' : spk(x[0])) + '<div>' + jp(x[0]) + '<span class="dv">' + esc(dev(x[0])) + '</span><span>' + mix(esc(x[1] || '')) + '</span></div></li>'; }).join('') + '</ul>';
    h += '<div class="row c end">' + (Q.wrong.length && q.mode !== 'duel' ? '<button class="btn line" data-a="q-wrong">ग़लत वालों का अभ्यास</button>' : '') + (q.again ? '<button class="btn line" data-a="q-again">' + (q.mode === 'exam' ? 'वैसा ही नया टेस्ट' : q.kind === 'daily' ? '10 और करें' : 'एक बार और') + '</button>' : '') + '<button class="btn" data-a="q-close">ठीक है</button></div></div></div>';
    box.className = 'quiz'; box.innerHTML = h; box.scrollTop = 0;
  }
  const mins = s => s < 90 ? s + ' सेकंड' : Math.round(s / 60) + ' मिनट';

  /* ---------- actions ---------- */
  Object.assign(FN.A, {
    'q-quit': quit, 'q-close': () => close(), 'q-next': () => { const q = Q.qs[Q.i]; if (q && q.t === 'order' && Q.mode === 'exam') keep(q); next(); }, 'q-prev': () => { if (Q.i) { Q.i--; draw(); } }, 'q-done': () => { const q = Q.qs[Q.i]; if (q.t === 'order') keep(q); done(); },
    'q-pick': e => { const q = Q.qs[Q.i], i = +e.dataset.i; if (lock) return; if (Q.mode === 'exam') { result(i === q.a, { val: i }); $$('.op', box).forEach((b, k) => b.setAttribute('aria-pressed', k === i)); return; } result(i === q.a, { val: i }); },
    'q-skip': () => result(false, {}), 'q-text': e => { const q = Q.qs[Q.i]; e.outerHTML = q.hid ? '<p class="hq">' + esc(q.hid) + '</p>' : '<p class="bigjp s">' + jp(q.say) + '</p>'; },
    'q-pair': pair, 'q-put': e => { if (lock) return; Q.pos.push(+e.dataset.i); tiles(); }, 'q-un': e => { if (lock) return; Q.pos = Q.pos.filter(x => x !== +e.dataset.i); tiles(); },
    'q-order': () => { const q = Q.qs[Q.i], r = FN.checkOrder(Q.pos.map(i => q.ts[i]), q.ts); $$('.tile', box).forEach(b => b.disabled = true); $('#q-oc').remove(); result(r > 0, { note: r === 1 ? 'यह क्रम भी ठीक है। किताब वाला क्रम ऊपर देखिए।' : '' }); },
    'q-flip': () => { const q = Q.qs[Q.i], c = REG[q.id], full = c.k === 'g' && c.x[0] ? c.x[0][0] : q.ans; $('#q-fl').remove(); V.say(q.ans.length > 24 ? full : q.vo || q.ans); $('#q-sr').innerHTML = '<div class="selfc">' + (q.side === 'hi' ? '<p class="bigjp s">' + jp(q.ans) + '</p>' : '<p class="hq">' + mix(esc(q.hi)) + '</p>') + '<p class="dv">' + esc(c.k === 'g' ? '' : dev(q.ans)) + '</p>' + (c.k === 'g' && c.x[0] ? FN.example(c.x[0]) : '') + '<div class="row c"><button class="btn line" data-a="q-sbad">याद नहीं था</button><button class="btn" data-a="q-sok">याद है</button></div></div>'; },
    'q-hint': () => pad && pad.hint(), 'q-show': () => { const q = Q.qs[Q.i]; if (lock) return; pad && pad.stop(); FN.Write.show($('#q-pad'), q.ch, { play: 1, nums: 1 }); result(false, { note: 'क्रम देखिए, अगली बार याद से बनाइए।' }); },
    'q-mic': mic, 'q-self': self, 'q-sok': () => { $('#q-sr').innerHTML = ''; result(true, {}); }, 'q-sbad': () => { $('#q-sr').innerHTML = ''; result(false, {}); },
    'q-wrong': () => { const ids = FN.uniq(Q.wrong); run({ title: 'ग़लत वालों का अभ्यास', mode: 'learn', qs: ids.map(i => FN.make(i, 0, FN.me().set)).filter(Boolean) }); },
    'q-again': () => { const f = Q.from; if (f.again === 'daily') return FN.daily(true); FN.start[f.again[0]](...f.again.slice(1)); }
  });
  function keep(q) { if (Q.pos.length === q.ts.length) Q.ans[Q.i] = { ok: FN.checkOrder(Q.pos.map(i => q.ts[i]), q.ts) > 0, val: Q.pos.slice(), sec: Math.round((Date.now() - t0) / 1000) }; }
  FN.F['q-type'] = f => { const q = Q.qs[Q.i], v = $('#q-in').value.trim(); if (!v || lock) return; let r; if (q.kana) { const s = v.toLowerCase(); r = FN.nk(FN.toKana(s)) === FN.nk(q.ch || q.ans) || FN.fold(v) === FN.fold(dev(q.ans)) || (/^(shi|si)$/.test(s) && /[しシ]/.test(q.ans)) ? 2 : 0; } else r = FN.checkTyped(v, q.acc); $('#q-in').disabled = true; result(r > 0, { val: v, near: r === 1, note: r === 1 ? 'आपने लिखा: ' + v + '। वर्तनी पर ध्यान दीजिए।' : r ? '' : 'आपने लिखा: ' + v }); };
  document.addEventListener('keydown', e => {
    if (!Q || box.hidden || $('#sheet').open || e.ctrlKey || e.metaKey || e.altKey) return; const inp = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
    if (e.key === 'Escape') { e.preventDefault(); return Q.mode === 'done' ? close() : quit(); } if (inp || Q.mode === 'done') return; const q = Q.qs[Q.i];
    if (/^[1-4]$/.test(e.key) && q.t === 'mc') { const b = $$('.op', box)[+e.key - 1]; b && !b.disabled && b.click(); }
    else if (e.key === ' ' && !/BUTTON|SUMMARY/.test(e.target.tagName)) { const s = $('.spk', box); if (s) { e.preventDefault(); s.click(); } }
    else if (e.key === 'Enter' && !/BUTTON|SUMMARY/.test(e.target.tagName)) { const g = $('#q-go', box) || $('.btn.wide', box) || $('.qfoot .btn:last-child', box); g && !g.disabled && g.click(); }
  });
  const mo = new MutationObserver(() => { const a = $('#q-ani'); if (a && !a.firstChild && Q) FN.Write.show(a, REG[Q.qs[Q.i].id].ch, { play: 1 }); }); mo.observe(document.documentElement, { childList: true, subtree: true });
  FN.Quiz = { run, resume, saved, drop, SEC, get on() { return !!Q; }, get q() { return Q; } };
})();
