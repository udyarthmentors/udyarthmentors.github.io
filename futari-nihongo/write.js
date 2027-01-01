/* Stroke order: animation and a writing pad that checks each stroke as it is drawn. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', cache = {};
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const grid = '<path class="gd" d="M54.5 3V106M3 54.5H106"/><rect class="gb" x="1.5" y="1.5" width="106" height="106"/>';
  function sample(d, n) {
    const k = d + n; if (cache[k]) return cache[k];
    const p = el('path', { d }), L = p.getTotalLength(), o = []; for (let i = 0; i < n; i++) { const q = p.getPointAtLength(L * i / (n - 1)); o.push([q.x, q.y]); }
    o.len = L; return cache[k] = o;
  }
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function resample(pts, n) {
    let L = 0; for (let i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i]);
    const o = [pts[0].slice()]; o.len = L; if (!L) { while (o.length < n) o.push(pts[0].slice()); return o; }
    const st = L / (n - 1); let acc = 0; let a = pts[0];
    for (let i = 1; i < pts.length;) { const b = pts[i], d = dist(a, b); if (acc + d >= st && d > 0) { const t = (st - acc) / d; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; o.push(a.slice()); acc = 0; if (o.length === n) break; } else { acc += d; a = b; i++; } }
    while (o.length < n) o.push(pts[pts.length - 1].slice()); return o;
  }
  function fit(u, m) {
    const n = u.length; let D = 0; const c = p => p.reduce((s, q) => [s[0] + q[0] / n, s[1] + q[1] / n], [0, 0]), a = c(u), b = c(m); let F = 0;
    for (let i = 0; i < n; i++) { D += dist(u[i], m[i]) / n; F += dist([u[i][0] - a[0], u[i][1] - a[1]], [m[i][0] - b[0], m[i][1] - b[1]]) / n; }
    const v = [u[n - 1][0] - u[0][0], u[n - 1][1] - u[0][1]], w = [m[n - 1][0] - m[0][0], m[n - 1][1] - m[0][1]], lv = Math.hypot(...v), lw = Math.hypot(...w);
    const cos = lv > 5 && lw > 5 ? (v[0] * w[0] + v[1] * w[1]) / (lv * lw) : 1, small = m.len < 18, r = u.len / Math.max(m.len, 1);
    return { ok: D < 25 && F < (small ? 14 : 13.5) && cos > .45 && r > (small ? .15 : .42) && r < (small ? 4 : 2.1), D, F, cos };
  }
  const strokes = ch => FN.STROKES[ch] || [];
  /* static or animated picture of a character */
  function show(box, ch, o) {
    o = o || {}; const ss = strokes(ch); box.innerHTML = '<svg class="ink" viewBox="0 0 109 109" role="img" aria-label="' + ch + '">' + grid + ss.map(d => '<path class="gh" d="' + d + '"/>').join('') + ss.map(d => '<path class="st" d="' + d + '"/>').join('') + (o.nums ? nums(ss) : '') + '</svg>';
    const ps = [...box.querySelectorAll('.st')]; if (box._t) box._t.forEach(clearTimeout); box._t = [];
    if (!o.play || matchMedia('(prefers-reduced-motion:reduce)').matches) return Promise.resolve();
    ps.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L + ' ' + L; p.style.strokeDashoffset = L; p.style.visibility = 'hidden'; });
    return new Promise(res => { let t = 150; ps.forEach((p, i) => { const L = p.getTotalLength(), d = 220 + L * 6; box._t.push(setTimeout(() => { p.style.visibility = ''; p.style.transition = 'stroke-dashoffset ' + d + 'ms linear'; p.getBoundingClientRect(); p.style.strokeDashoffset = 0; if (i === ps.length - 1) box._t.push(setTimeout(res, d)); }, t)); t += d + 130; }); if (!ps.length) res(); });
  }
  const nums = ss => ss.map((d, i) => { const p = sample(d, 12), a = p[0], b = p[2], L = dist(a, b) || 1, x = a[0] - (b[0] - a[0]) / L * 6 - 2, y = a[1] - (b[1] - a[1]) / L * 6 + 3; return '<text class="nu" x="' + Math.max(3, Math.min(100, x)).toFixed(1) + '" y="' + Math.max(9, Math.min(105, y)).toFixed(1) + '">' + (i + 1) + '</text>'; }).join('');

  /* writing pad. mode: 'trace' shows the shape underneath, 'memory' does not */
  function pad(box, ch, o) {
    const ss = strokes(ch), N = 24; let i = 0, miss = 0, bad = 0, hints = 0, pts = null, dead = false;
    box.innerHTML = '<svg class="ink pad" viewBox="0 0 109 109" aria-label="लिखने की जगह">' + grid + '<g class="g0">' + (o.mode === 'trace' ? ss.map(d => '<path class="gh" d="' + d + '"/>').join('') : '') + '</g><g class="g1"></g><path class="me" d=""/></svg>';
    const svg = box.firstChild, g0 = svg.querySelector('.g0'), g1 = svg.querySelector('.g1'), me = svg.querySelector('.me');
    const at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 109, (e.clientY - r.top) / r.height * 109]; };
    const tell = (k, x) => o.tell && o.tell(k, x);
    const hint = () => { hints++; g0.querySelectorAll('.nx').forEach(x => x.remove()); if (ss[i]) { const p = el('path', { d: ss[i], class: 'gh nx' }); g0.append(p); } };
    svg.addEventListener('pointerdown', e => { if (dead) return; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) { } pts = [at(e)]; me.setAttribute('d', ''); });
    svg.addEventListener('pointermove', e => { if (!pts) return; e.preventDefault(); (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(c => { const p = at(c); if (dist(p, pts[pts.length - 1]) > .6) pts.push(p); }); me.setAttribute('d', 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')); });
    const up = () => {
      if (!pts) return; const raw = pts; pts = null; me.setAttribute('d', ''); if (dead || i >= ss.length) return;
      if (raw.length < 2) raw.push([raw[0][0] + 1, raw[0][1] + 1]);
      const u = resample(raw, N), m = sample(ss[i], N), f = fit(u, m);
      if (f.ok) {
        g1.append(el('path', { d: ss[i], class: 'st' })); g0.querySelectorAll('.nx').forEach(x => x.remove()); i++; bad = 0;
        if (i >= ss.length) { dead = true; tell('done'); o.done && o.done({ miss, hints, n: ss.length, ok: miss + hints <= Math.max(1, Math.round(ss.length * .25)) }); } else tell('ok', i);
        return;
      }
      miss++; bad++; const back = u.slice().reverse(); back.len = u.len;
      let why = 'no'; if (fit(back, m).ok) why = 'rev'; else for (let k = i + 1; k < ss.length; k++) if (fit(u, sample(ss[k], N)).ok) { why = 'order'; break; }
      const w = el('path', { d: 'M' + raw.map(p => p.join(' ')).join('L'), class: 'er' }); g1.append(w); setTimeout(() => w.remove(), 450);
      if (bad >= 2) hint(); tell(why, i);
    };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', () => { pts = null; me.setAttribute('d', ''); });
    svg.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
    return { hint: () => { if (!dead) hint(); }, stop: () => { dead = true; }, get i() { return i; } };
  }
  FN.Write = { show, pad, strokes, fit, sample, resample };
})();
