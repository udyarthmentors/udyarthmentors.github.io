/* The manga "しゃべる かさ": pages, speech bubbles, reader, film mode and its own mock test. Story and drawings are original. */
(function () {
  'use strict';
  const { $, $$, esc, jp, mix, dev, plain, reading, icon, spk, shuffle } = FN, V = FN.Voice, A = FN.MART, M = FN.INK, f = n => Math.round(n * 10) / 10;
  const { WHO, B, SF, PG, CAS, QS, FILL, SQS, CQ, n: NP } = FN.MG;
  const SQ = 's2 s4 s7 s8 s13 s14 s17 s18 s24 s25 s29 s30'.split(' '), TALL = { cover: 330, s10: 330, s20: 330, s22: 330, s26: 330, s28: 300, s32: 330 }, size = k => SQ.includes(k) ? [240, 240] : [480, TALL[k] || 270];
  /* ---------- lettering ---------- */
  const seg = l => l.trim().split(/\s+/).map(w => { const o = []; let i = 0, m; const R = /\{([^|{}]+)\|([^{}]+)\}/g; while ((m = R.exec(w))) { if (m.index > i) o.push([w.slice(i, m.index)]); o.push([m[1], m[2]]); i = R.lastIndex; } if (i < w.length) o.push([w.slice(i)]); return o; });
  const RZ = .47;
  function measure(l, z) { let x = 0; const o = []; l.forEach((w, k) => { if (k && !/[、。？！…]$/.test(l[k - 1][l[k - 1].length - 1][0])) x += z * .2; w.forEach(([b, r]) => { const n = [...b].length, bw = n * z, rw = r ? [...r].length * z * RZ : 0, ad = Math.max(0, rw - bw - z * .5); o.push([b, r, x + ad / 2, bw]); x += bw + ad; }); }); return [o, x]; }
  /* rounded shape through |x/a|^n + |y/b|^n = 1 */
  const R0 = (th, a, b) => { const n = 2.45, c = Math.abs(Math.cos(th)) / a, s = Math.abs(Math.sin(th)) / b; return 1 / Math.pow(Math.pow(c, n) + Math.pow(s, n), 1 / n); };
  const pt = (cx, cy, a, b, th, k) => { const r = R0(th, a, b) * (k || 1); return f(cx + Math.cos(th) * r) + ' ' + f(cy + Math.sin(th) * r); };
  function shape(kind, cx, cy, a, b, z) {
    let d = ''; if (kind === 'x') { const n = Math.max(13, Math.round((a + b) / z * 1.7)); for (let i = 0; i < n * 2; i++) d += (i ? 'L' : 'M') + pt(cx, cy, a, b, i / n * Math.PI + .1, i % 2 ? 1.02 : 1.2 + (i * 7 % 5) * .022); return d + 'Z'; }
    if (kind === 't') { const n = Math.max(9, Math.round((a + b) / z * 1.25)); for (let i = 0; i <= n; i++) { const t = i / n * 6.283, t0 = (i - .5) / n * 6.283; d += i ? 'Q' + pt(cx, cy, a, b, t0, 1.2) + ' ' + pt(cx, cy, a, b, t) : 'M' + pt(cx, cy, a, b, t); } return d + 'Z'; }
    const e = 2 / 2.45, sg = v => (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), e); for (let i = 0; i < 72; i++) { const t = i / 72 * 6.2832; d += (i ? 'L' : 'M') + f(cx + a * sg(Math.cos(t))) + ' ' + f(cy + b * sg(Math.sin(t))); } return d + 'Z';
  }
  function bubble(k, i, o) {
    const [who, txt, hi, cx, cy, tx, ty, kind, zz] = B[k][i], sq = SQ.includes(k), z = zz || (sq ? 13.6 : 17), L = txt.split('/').map(s => measure(seg(s), z)), w = Math.max(...L.map(x => x[1])), lh = z * 1.62, h = L.length * lh, K = M.K;
    const box = kind === 'n', a = box ? w / 2 + z * .75 : w / 2 + z * (.62 + (L.length === 1 ? .5 : .22)), b = box ? h / 2 + z * .42 : h / 2 + z * (.62 + (L.length === 1 ? .2 : 0)); let s = '';
    if (box) s += '<rect x="' + f(cx - a) + '" y="' + f(cy - b) + '" width="' + f(a * 2) + '" height="' + f(b * 2) + '" fill="#fff" stroke="' + K + '" stroke-width="2"/>';
    else {
      s += '<path class="bbs" d="' + shape(kind, cx, cy, a, b, z) + '" fill="#fff" stroke="' + K + '" stroke-width="2.200" stroke-linejoin="round"/>';
      if (tx || ty) { const th = Math.atan2(ty - cy, tx - cx), r = R0(th, a, b), D = Math.hypot(tx - cx, ty - cy), len = Math.min(D - r - z * .3, z * 1.75);
        if (kind === 't') { [[.5, .3], [1.05, .19]].forEach(([q, g]) => { const rr = r * 1.08 + z * q; s += '<circle cx="' + f(cx + Math.cos(th) * rr) + '" cy="' + f(cy + Math.sin(th) * rr) + '" r="' + f(z * g) + '" fill="#fff" stroke="' + K + '" stroke-width="1.800"/>'; }); }
        else if (len > 3) { const dl = z * .42 / r, e = r + len, bx = cx + Math.cos(th) * e, by = cy + Math.sin(th) * e, q = kind === 'x' ? 1.03 : 1; s += '<path d="M' + pt(cx, cy, a, b, th - dl, q) + 'Q' + f(cx + Math.cos(th - dl * .2) * (r + len * .45)) + ' ' + f(cy + Math.sin(th - dl * .2) * (r + len * .45)) + ' ' + f(bx) + ' ' + f(by) + 'Q' + f(cx + Math.cos(th + dl * .7) * (r + len * .4)) + ' ' + f(cy + Math.sin(th + dl * .7) * (r + len * .4)) + ' ' + pt(cx, cy, a, b, th + dl, q) + '" fill="#fff" stroke="' + K + '" stroke-width="2.200" stroke-linejoin="round"/>'; } }
    }
    if (o && o.blank) s += '<text x="' + cx + '" y="' + f(cy + z * .8) + '" class="mt" font-size="' + f(z * 2.2) + '" text-anchor="middle" fill="' + M.R + '">？</text>';
    else L.forEach(([ws, lw], r) => { const x0 = box ? cx - w / 2 : cx - lw / 2, y = cy - h / 2 + lh * r + z * 1.36; ws.forEach(([t, ru, x, bw]) => { s += '<text class="mt" x="' + f(x0 + x) + '" y="' + f(y) + '" font-size="' + z + '">' + esc(t) + '</text>'; if (ru) s += '<text class="mr" x="' + f(x0 + x + bw / 2) + '" y="' + f(y - z * .92) + '" font-size="' + f(z * RZ) + '" text-anchor="middle">' + esc(ru) + '</text>'; }); });
    return o && o.flat ? '<g class="bub0">' + s + '</g>' : '<g class="bub" role="button" tabindex="0" data-a="mgb" data-k="' + k + '" data-i="' + i + '" aria-label="' + esc(plain(txt.replace(/\//g, ' ')) + ', ' + hi) + '">' + s + '</g>';
  }
  const say = b => b[1].replace(/\//g, ' ');
  /* one panel: o.n how many bubbles, o.blank which one is a question, o.quiet no sound words */
  const panel = FN.mangaPanel = function (k, o) {
    o = o || {}; const [w, h] = size(k); let art = A[k](o.t == null ? .25 : o.t, o.sp); if (o.quiet) art = art.replace(/<g transform="[^"]*"><text class="sfx"[\s\S]*?<\/text><\/g>/g, ''); const bs = (B[k] || []).map((_, i) => o.n != null && i >= o.n ? '' : o.only != null && i !== o.only ? '' : bubble(k, i, { flat: o.flat, blank: o.blank === i })).join('');
    return o.raw ? art + bs : '<svg class="mgp0" viewBox="0 0 ' + w + ' ' + h + '" data-k="' + k + '"' + (o.flat ? ' aria-hidden="true"' : ' role="group" aria-label="चित्र"') + '><g class="art">' + art + '</g>' + bs + '</svg>';
  };

  /* ---------- sounds made on the spot: rain, wind, bells ---------- */
  let ac = null, rainN = null; const ctx = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
  function noise(c, sec) { const b = c.createBuffer(1, c.sampleRate * sec, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; }
  function rain(on) { const c = ctx(); if (!c) return; if (on && !rainN) { const s = noise(c, 3), g = c.createGain(), q = c.createBiquadFilter(); s.loop = true; q.type = 'bandpass'; q.frequency.value = 2600; q.Q.value = .35; g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(.035, c.currentTime + 1.2); s.connect(q).connect(g).connect(c.destination); s.start(); rainN = [s, g]; } else if (!on && rainN) { const [s, g] = rainN; rainN = null; try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setValueAtTime(g.gain.value, c.currentTime); g.gain.linearRampToValueAtTime(0, c.currentTime + .6); s.stop(c.currentTime + .7); } catch (e) { } } }
  const tone = (c, h, at, len, vol, type) => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type || 'sine'; o.frequency.value = h; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + .05); };
  const hiss = (c, at, len, vol, f0, f1) => { const s = noise(c, len + .1), g = c.createGain(), q = c.createBiquadFilter(), t = c.currentTime + at; q.type = 'bandpass'; q.Q.value = 1.1; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + len * .5); q.frequency.exponentialRampToValueAtTime(f0, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + len * .3); g.gain.linearRampToValueAtTime(0, t + len); s.connect(q).connect(g).connect(c.destination); s.start(t); s.stop(t + len + .1); };
  const SND = { s7: c => tone(c, 1760, 0, .18, .1, 'triangle'), s10: c => { tone(c, 82, 0, 1.4, .3, 'sawtooth'); tone(c, 87, 0, 1.4, .2, 'sawtooth'); }, s16: c => [0, .16, .32, .5].forEach((t, i) => tone(c, [2093, 2637, 2093, 2637][i], t, .5, .09)), s20: c => hiss(c, 0, 1.8, .3, 380, 1300), s21: c => [0, .13, .26, .39, .52].forEach(t => tone(c, 110, t, .09, .3, 'square')), s22: c => hiss(c, 0, .14, .5, 2200, 900), s24: c => { tone(c, 659, 0, .7, .16); tone(c, 523, .38, .9, .16); }, s26: c => [523, 659, 784, 1047].forEach((h, i) => tone(c, h, i * .12, .9, .08, 'triangle')), s28: c => [784, 988, 1175].forEach((h, i) => tone(c, h, i * .1, .8, .07, 'triangle')), s31: c => tone(c, 1976, 0, .2, .1, 'triangle'), s32: c => { tone(c, 98, 0, 1, .22, 'sawtooth'); tone(c, 1318, .5, .5, .06, 'triangle'); } };
  const boom = k => { const p = FN.me(); if (p && !p.set.fx) return; const c = SND[k] && ctx(); if (c) try { SND[k](c); } catch (e) { } };

  /* ---------- the reader ---------- */
  let at = 0, sel = null, anim = 0;
  const heads = ['a', 'p', 'g', 'b', 'q'], face = k => '<svg viewBox="0 0 100 100" aria-hidden="true">' + (k === 'p' ? M.shut(50, 60, .54, 8, { e: 'n', m: 'S' }) : M.at(50, k === 'b' ? 62 : 58, M.head(k, { m: 'S', e: k === 'b' ? 'h' : 'n' }), 0, k === 'b' ? .82 : .96)) + '</svg>';
  const FACT = [['दाएँ से बाएँ', 'जापान में मंगा दाईं ओर से पढ़ते हैं। जिस क़तार में दो चित्र हैं, उसमें पहले दायाँ, फिर बायाँ।'], ['बोली छुइए', 'किसी भी बोली को छुइए: आवाज़, देवनागरी और हिंदी मतलब मिलेगा।'], ['टेढ़े बड़े अक्षर', 'ये आवाज़ें हैं: ザーザー यानी तेज़ बारिश। मंगा इनसे भरा होता है।']];
  function cover() {
    const b = FN.best('manga', 'm'); return '<section class="band mgw"><a class="back" href="#pics">' + icon('left') + 'चित्र</a><div class="mgcov"><div class="mgc0">' + FN.mangaCover() + '</div><div><h1 class="rekha">' + jp('しゃべる かさ') + '</h1><p class="lead">बोलने वाला छाता। बारिश के दिन आशा को स्टेशन से एक पुराना लाल छाता मिलता है, और वह बोल पड़ता है। 7 पन्ने, N5 और N4 की जापानी।</p><div class="row"><a class="btn" href="#manga-1">' + icon('book') + 'पढ़ना शुरू करें</a><button class="btn line" data-a="mgfilm" data-v="0">' + icon('play') + 'एनिमे की तरह चलाएँ</button></div><p class="mgbest">' + (b ? 'मॉक टेस्ट में सबसे अच्छा: <b>' + b + '%</b>' : 'अंत में 20 सवालों का मॉक टेस्ट है।') + '</p></div></div>' +
      '<h2 class="rekha">कौन-कौन है?</h2><ul class="mgcast">' + heads.map(k => '<li>' + face(k) + '<span>' + jp(WHO[k][0]) + '<small>' + esc(WHO[k][1]) + '</small></span></li>').join('') + '</ul><h2 class="rekha">मंगा कैसे पढ़ें?</h2><dl class="mghow">' + FACT.map(x => '<div><dt>' + x[0] + '</dt><dd>' + mix(esc(x[1])) + '</dd></div>').join('') + '</dl></section>';
  }
  const nav = () => '<nav class="mgnav" aria-label="पन्ने">' + (at > 1 ? '<a class="btn line" href="#manga-' + (at - 1) + '">' + icon('left') + 'पीछे</a>' : '<a class="btn line" href="#manga">' + icon('left') + 'आवरण</a>') + '<span class="mgdots">' + Array.from({ length: NP }, (_, i) => '<a href="#' + (PG[i] ? 'manga-' + (i + 1) : 'unlock') + '"' + (i + 1 === at ? ' aria-current="page"' : '') + ' aria-label="पन्ना ' + (i + 1) + '">' + (i + 1) + '</a>').join('') + '</span>' + (at <= PG.length ? '<a class="btn" href="#' + (PG[at] || at === NP ? 'manga-' + (at + 1) : 'unlock') + '">' + (at === NP ? 'अब टेस्ट' : 'आगे') + icon(PG[at] || at === NP ? 'right' : 'lock') + '</a>' : '') + '</nav>';
  function page() {
    const p = PG[at - 1]; sel = null; return '<section class="band mgw"><a class="back" href="#manga">' + icon('left') + jp('しゃべる かさ') + '</a><h1 class="rekha">' + esc(p.t) + ' <small>पन्ना ' + at + '/' + NP + '</small></h1><div class="tools"><button class="btn line" data-a="mgfilm" data-v="' + (at - 1) + '">' + icon('play') + 'यह पन्ना चलाएँ</button><p class="qsub">बोली छुइए और सुनिए</p></div>' + M.defs + '<div class="mgpage">' + p.r.map(r => '<div class="mgrow n' + r.length + '">' + r.map((k, i) => { const [w, h] = size(k); return '<figure class="mgf" style="--w:' + f(w / h) + ';flex:' + f(w / h) + ' 1 0">' + panel(k) + (r.length > 1 ? '<i class="mgn">' + (i + 1) + '</i>' : '') + '</figure>'; }).join('') + '</div>').join('') + '</div><div class="mgcap" id="mg-cap" aria-live="polite" hidden></div>' + nav() +
      '<div class="mgl"><div><h2 class="rekha">इस पन्ने के शब्द</h2><ul class="mgws">' + p.w.map(x => { const [a, b] = x.split('='); return '<li>' + spk(a) + '<span>' + jp(a) + '<span class="dv">' + esc(dev(a)) + '</span></span><span>' + esc(b) + '</span></li>'; }).join('') + '</ul>' + (p.r.flat().some(k => SF[k]) ? '<h3>आवाज़ वाले शब्द</h3><ul class="mgsf">' + p.r.flat().filter(k => SF[k]).map(k => '<li><b class="sfx" lang="ja">' + SF[k][0] + '</b><span class="dv">' + esc(dev(SF[k][0].replace(/[〜！？]/g, ''))) + '</span><span>' + esc(SF[k][1]) + '</span></li>').join('') + '</ul>' : '') + '</div><div><h2 class="rekha">कौन-से पैटर्न हैं?</h2><ul class="mggs">' + p.g.map(x => '<li><a href="#' + (FN.L[x[0]] ? 'lesson-' + x[0] + '-g' : 'unlock') + '">' + jp(x[1], '', { sp: 1 }) + '<span>' + esc(x[2]) + '</span><small>पाठ ' + x[0] + '</small></a></li>').join('') + '</ul></div></div></section>';
  }
  function learn() {
    const b = FN.best('manga', 'm'); return '<section class="band mgw"><a class="back" href="#manga">' + icon('left') + jp('しゃべる かさ') + '</a><div class="mgend"><div class="mgc0">' + M.defs + panel('s31', { flat: 1 }) + '</div><div><h1 class="rekha">कहानी पूरी, अब मॉक टेस्ट</h1><p class="lead">20 सवाल: कहानी, ख़ाली बोली में सही वाक्य, आवाज़ वाले शब्द, और दोस्तों वाली बोली। 12 मिनट।</p><button class="cta" data-a="mgtest">' + icon('test') + 'मॉक टेस्ट दीजिए</button>' + (b ? '<p class="mgbest">सबसे अच्छा: <b>' + b + '%</b>' + (b >= FN.PASS ? ', पास' : '') + '</p>' : '') + '</div></div>' + nav() + '<h2 class="rekha">मंगा की बोली, किताब की बोली</h2><p class="lead">मंगा और एनिमे में दोस्त छोटे रूप बोलते हैं। अनजान लोगों और बड़ों से दाईं ओर वाला रूप बोलिए।</p><div class="scroll"><table class="vt mgcas"><thead><tr><th>मंगा, एनिमे</th><th>किताब, दफ़्तर</th><th>मतलब</th></tr></thead><tbody>' + CAS.map(x => '<tr><td>' + spk(x[0]) + jp(x[0]) + '</td><td>' + spk(x[1]) + jp(x[1]) + '</td><td>' + esc(x[2]) + '</td></tr>').join('') + '</tbody></table></div><h2 class="rekha">सारे आवाज़ वाले शब्द</h2><ul class="mgsf all">' + Object.keys(SF).map(k => '<li><b class="sfx" lang="ja">' + SF[k][0] + '</b><span class="dv">' + esc(dev(SF[k][0].replace(/[〜！？]/g, ''))) + '</span><span>' + esc(SF[k][1]) + '</span></li>').join('') + '</ul></section>';
  }
  function manga(n) { stop(); at = Math.max(0, Math.min(NP + 1, +n || 0)); return !at ? cover() : PG[at - 1] ? page() : FN.SAMPLE ? FN.views.unlock() : learn(); }

  /* a bubble was touched: voice, moving mouth, Hindi */
  const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  function move(svg, k, sp) { cancelAnimationFrame(anim); if (!svg || still()) return; const g = $('.art', svg), t0 = performance.now(); let last = 0; const step = t => { if (!svg.isConnected) return; if (t - last > 90) { last = t; g.innerHTML = A[k](.25 + (t - t0) / 1000, sp); } anim = requestAnimationFrame(step); }; anim = requestAnimationFrame(step); }
  function rest(svg, k) { cancelAnimationFrame(anim); if (svg && svg.isConnected) $('.art', svg).innerHTML = A[k](.25); }
  function stop() { cancelAnimationFrame(anim); }
  async function mgb(e) {
    const k = e.dataset.k, i = +e.dataset.i, b = B[k][i], svg = e.closest('svg'), src = say(b), c = $('#mg-cap'); if (!c) return; if (sel && sel.svg !== svg) rest(sel.svg, sel.k); $$('.bub.on').forEach(x => x.classList.remove('on')); e.classList.add('on'); sel = { svg, k };
    c.hidden = false; c.innerHTML = '<div class="mgct"><b class="mgwho">' + jp(WHO[b[0]][0]) + '</b><p class="mgj">' + jp(src) + '</p><p class="dv">' + esc(dev(src)) + '</p><p>' + esc(b[2]) + '</p></div><div class="mgcb">' + spk(src) + spk(src, .6).replace('aria-label="सुनिए">', 'aria-label="धीरे सुनिए">').replace('</svg>', '</svg><small>धीरे</small>') + (b[0] === 'n' ? '' : '<button class="spk" data-a="tryit" data-s="' + esc(src) + '" data-h="' + esc(b[2]) + '" aria-label="बोलकर देखिए">' + icon('mic') + '</button>') + FN.starb(src, b[2]) + '</div>';
    move(svg, k, b[0]); const ok = await V.say(src, { pitch: WHO[b[0]][2] }); if (!ok) await new Promise(r => setTimeout(r, 1500)); if (sel && sel.svg === svg && e.classList.contains('on')) rest(svg, k);
  }

  /* ---------- film mode ---------- */
  const ALL = PG.flatMap((p, i) => p.r.flat().map(k => [k, i])); let F = null;
  function film(from) {
    let b = $('#film'); if (!b) { b = document.createElement('div'); b.id = 'film'; b.className = 'film'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-label', 'एनिमे'); document.body.append(b); }
    const i = Math.max(0, ALL.findIndex(x => x[1] === from)); F = { i, n: 0, on: 1, run: 0, slow: 0, hi: 1 }; document.documentElement.classList.add('inquiz');
    b.hidden = false; b.innerHTML = M.defs + '<div class="ftop"><button class="icb" data-a="fx" aria-label="बंद करें">' + icon('x') + '</button><div class="fbar">' + ALL.map(() => '<i></i>').join('') + '</div><button class="fhi" data-a="fhi" aria-pressed="true">हिंदी</button></div><div class="fstage" id="f-st"></div><div class="fsub" id="f-sub" aria-live="polite"></div><div class="fctl"><button class="icb" data-a="fprev" aria-label="पिछला चित्र">' + icon('left') + '</button><button class="icb fpl" data-a="fplay" aria-label="रोकिए या चलाइए">' + icon('play') + '</button><button class="icb" data-a="fnext" aria-label="अगला चित्र">' + icon('right') + '</button><button class="fhi" data-a="fslow" aria-pressed="false">धीरे</button></div>'; ctx(); show(); $('.fpl', b).focus();
  }
  const wait = (ms, r) => new Promise(q => { const s = performance.now(), go = () => { if (!F || F.run !== r) return q(0); if (performance.now() - s >= ms) return q(1); setTimeout(go, 60); }; go(); });
  function loop(svg, k) { cancelAnimationFrame(anim); const g = $('.art', svg), t0 = performance.now(); let last = -200; const step = t => { if (!F || !svg.isConnected) return; if (t - last > 80) { last = t; if (!still() || !last) g.innerHTML = A[k](.25 + (t - t0) / 1000, F.sp); } anim = requestAnimationFrame(step); }; anim = requestAnimationFrame(step); }
  async function show() {
    if (!F) return; const run = ++F.run, k = ALL[F.i][0], st = $('#f-st'), sb = $('#f-sub'); V.stop(); F.sp = null; $$('.fbar i', $('#film')).forEach((x, i) => { x.className = i < F.i ? 'd' : i === F.i ? 'n' : ''; }); $('.fpl').innerHTML = F.on ? '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5v14M15.500 5v14"/></svg>' : icon('play');
    st.innerHTML = panel(k, { n: 0 }); const svg = $('svg', st), [w, h] = size(k); st.style.setProperty('--ar', w / h); svg.classList.add('fin'); sb.innerHTML = ''; loop(svg, k); rain(+k.slice(1) < 12 || (+k.slice(1) > 12 && +k.slice(1) < 16)); boom(k);
    if (!await wait(SF[k] ? 1300 : 750, run)) return;
    for (let i = 0; i < (B[k] || []).length; i++) {
      const b = B[k][i], src = say(b); svg.insertAdjacentHTML('beforeend', ''); const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = bubble(k, i, { flat: 1 }); g.setAttribute('class', 'pop'); svg.append(g);
      sb.innerHTML = '<p class="fj">' + jp(src) + '</p><p class="dv">' + esc(dev(src)) + '</p>' + (F.hi ? '<p class="fh">' + esc(b[2]) + '</p>' : ''); F.sp = b[0]; const s = performance.now(), need = 900 + reading(src).length * (F.slow ? 190 : 125);
      const ok = await V.say(src, { pitch: WHO[b[0]][2], rate: F.slow ? .65 : undefined }); if (!F || F.run !== run) return; const gone = performance.now() - s; if (!ok || gone < need) if (!await wait(need - gone, run)) return; F.sp = null; if (!await wait(420, run)) return;
    }
    if (!F.on) return; if (F.i >= ALL.length - 1) { if (await wait(1200, run)) { shutf(); location.hash = PG.length < NP ? '#unlock' : '#manga-' + (NP + 1); } return; } if (!await wait(260, run)) return; F.i++; show();
  }
  function shutf() { if (!F) return; F.run++; F = null; V.stop(); rain(0); cancelAnimationFrame(anim); const b = $('#film'); b.hidden = true; b.innerHTML = ''; if (!FN.Quiz.on) document.documentElement.classList.remove('inquiz'); }
  const go = d => { if (!F) return; F.i = Math.max(0, Math.min(ALL.length - 1, F.i + d)); show(); };

  /* ---------- mock test ---------- */
  const mc = (o, a, w) => { const op = shuffle([a, ...w]); return Object.assign({ t: 'mc', id: null, op, a: op.indexOf(a), ans: a }, o); };
  FN.start.manga = function () {
    const tries = FN.pr().tests.filter(t => t.k === 'manga').length, qs = FN.seeded(4242 + tries * 137, () => {
      const st = QS.map(([k, q, a, w, hi, j]) => mc({ sec: 'r', ask: 'कहानी के बारे में', panel: { k }, sit: j ? undefined : q, line: j ? q : undefined, hi, ok: 'jps' }, a, w));
      const fl = shuffle(FILL).slice(0, 5).map(([k, i, w]) => { const b = B[k][i]; return mc({ sec: 'g', ask: 'ख़ाली बोली में क्या आएगा?', panel: { k, blank: i }, hi: b[2], ok: 'jps' }, say(b), w.map(x => x.replace(/\//g, ' '))); });
      const sd = shuffle(SQS).slice(0, 4).map(([k, w]) => mc({ sec: 'v', ask: 'यहाँ कौन-सा आवाज़ वाला शब्द आएगा?', panel: { k, quiet: 1, n: 0 }, hi: SF[k][1], ok: 'jps' }, SF[k][0], w));
      const cs = shuffle(CQ).slice(0, 4).map(([i, w]) => mc({ sec: 'g', ask: 'किताब वाली विनम्र बोली में कैसे कहेंगे?', big: CAS[i][0], hi: CAS[i][2], ok: 'jps', why: 'मंगा में छोटा रूप, बड़ों से ～ます / ～です वाला रूप।' }, CAS[i][1], w));
      const od = mc({ sec: 'r', ask: 'कहानी का सही क्रम कौन-सा है?', ok: 'hi', hi: 'पहले छाता मिला, फिर वह बोला, फिर हवा चली, और अंत में दादी माँ मिलीं।' }, 'छाता मिला → छाता बोला → हवा चली → दादी माँ मिलीं', ['छाता बोला → छाता मिला → दादी माँ मिलीं → हवा चली', 'हवा चली → छाता मिला → छाता बोला → दादी माँ मिलीं', 'दादी माँ मिलीं → छाता मिला → हवा चली → छाता बोला']);
      return st.concat([od], fl, sd, cs);
    });
    FN.Quiz.run({ title: 'मंगा का मॉक टेस्ट', kind: 'manga', mode: 'exam', qs, limit: 12 * 60, pass: FN.PASS, mk: ['manga', 'm'], again: ['manga'] });
  };
  Object.assign(FN.A, { mgb, mgfilm: e => { V.stop(); film(+e.dataset.v); }, mgtest: () => FN.start.manga(), fx: shutf, fnext: () => go(1), fprev: () => go(-1), fplay: () => { if (!F) return; F.on = F.on ? 0 : 1; if (F.on) show(); else { F.run++; V.stop(); F.sp = null; $('.fpl').innerHTML = icon('play'); } }, fhi: e => { F.hi = F.hi ? 0 : 1; e.setAttribute('aria-pressed', !!F.hi); const h = $('.fh'); if (h) h.hidden = !F.hi; }, fslow: e => { F.slow = F.slow ? 0 : 1; e.setAttribute('aria-pressed', !!F.slow); } });
  document.addEventListener('keydown', e => {
    if (F) { if (e.key === 'Escape') { e.preventDefault(); shutf(); } else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); return; }
    const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t.classList && t.classList.contains('bub')) { e.preventDefault(); mgb(t); }
  });
  FN.views.manga = manga;
})();
