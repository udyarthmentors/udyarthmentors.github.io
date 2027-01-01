/* Action pictures: two small people who act out the verbs, drawn from joints, so that every picture can move.
   An action is a function of time t (0..1, looping) that returns SVG. Fixed pictures use one moment of it. */
(function () {
  'use strict';
  const FN = window.FN, sin = t => Math.sin(t * 2 * Math.PI), pp = t => (1 - Math.cos(t * 2 * Math.PI)) / 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, u) => a + (b - a) * u, step = (t, a, b) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  /* there and back with a rest at each end */
  const hold = t => step(t, .08, .38) - step(t, .62, .92);
  const f = n => Math.round(n * 10) / 10;
  const SK = '#c68d7b', SD = '#b0725f', HR = '#4a302f', MO = '#990838';
  const WHO = {
    a: { top: '#00a3a8', tp2: '#018389', low: '#4b4673', shoe: '#2c2440', hair: 'm' },
    b: { top: '#f0512f', tp2: '#cf3b1c', low: '#6a5a8f', shoe: '#3a2a4a', hair: 'w' },
    c: { top: '#ffb02e', tp2: '#e8940a', low: '#3f7cc4', shoe: '#2c2440', hair: 'm', kid: 1 },
    d: { top: '#fff', tp2: '#d9e4ea', low: '#5b7a92', shoe: '#2c2440', hair: 'm' },
    e: { top: '#8d65c5', tp2: '#7348ab', low: '#3d3a5c', shoe: '#2c2440', hair: 'w' },
    o: { top: '#7c9a5e', tp2: '#647f49', low: '#6b5b4b', shoe: '#3a2f28', hair: 'o' },
    q: { top: '#b5739b', tp2: '#96577d', low: '#6b5b6b', shoe: '#3a2f38', hair: 'q' }
  };
  const ic = (n, x, y, s, r, o) => { const b = FN.PIC && FN.PIC[n]; if (!b) return ''; const k = s / 32; return '<g transform="translate(' + f(x) + ' ' + f(y) + ')' + (r ? ' rotate(' + f(r) + ')' : '') + ' scale(' + (Math.round((o && o.flip ? -k : k) * 1000) / 1000) + ' ' + Math.round(k * 1000) / 1000 + ') translate(-16 -16)"' + (o && o.op != null ? ' opacity="' + f(o.op) + '"' : '') + '>' + b + '</g>'; };
  const line = (d, c, w, x) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (x || '') + '/>';
  const box = (x, y, w, h, c, r) => '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" rx="' + (r == null ? 2 : r) + '" fill="' + c + '"/>';
  const dot = (x, y, r, c) => '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + c + '"/>';
  const txt = (s, x, y, z, c, o) => '<text x="' + f(x) + '" y="' + f(y) + '" font-size="' + f(z) + '" text-anchor="middle" fill="' + (c || '#48636a') + '" font-weight="800" font-family="\'Anek D\',\'Klee\',sans-serif"' + (o != null ? ' opacity="' + f(o) + '"' : '') + '>' + s + '</text>';
  const shade = (x, w) => '<ellipse cx="' + f(x) + '" cy="110" rx="' + f(w) + '" ry="3.2" fill="#10282b" opacity=".13"/>';

  /* ---------- a head seen from the front; e: eyes, m: mouth, gx/gy: where it looks ---------- */
  function head(c, o) {
    const gx = (o.gx || 0) * 2.6, gy = (o.gy || 0) * 1.8, h = c.hair, gr = h === 'o' || h === 'q', hc = gr ? '#b9b4bd' : HR; let s = '';
    if (h === 'w') s += '<path d="M-15.500 -2C-17 -19 17 -19 15.500 -2C16.500 6 17 12 14 16C9 18 -9 18 -14 16C-17 12 -16.500 6 -15.500 -2Z" fill="' + hc + '"/>';
    if (h === 'q') s += dot(0, -16, 5.5, hc);
    s += dot(-13.6 + gx * .3, 1.5, 3.1, SD) + dot(13.6 + gx * .3, 1.5, 3.1, SD);
    s += '<path d="M-13.500 -2C-13.500 -17 13.500 -17 13.500 -2C13.500 8.500 8 14 0 14C-8 14 -13.500 8.500 -13.500 -2Z" fill="' + SK + '"/>';
    const X = gx, Y = gy;
    /* eyes */
    const e = o.e || 'n', ey = 1.2 + Y, ex = 5.4;
    if (e === 'n') s += [-1, 1].map(d => '<ellipse cx="' + f(d * ex + X) + '" cy="' + f(ey) + '" rx="1.9" ry="2.5" fill="#2b1b20"/>' + dot(d * ex + X - .6, ey - .9, .7, '#fff')).join('');
    if (e === 'z') s += [-1, 1].map(d => line('M' + f(d * ex + X - 2.6) + ' ' + f(ey) + 'q2.600 2.400 5.200 0', '#2b1b20', 1.5)).join('');
    if (e === 'h') s += [-1, 1].map(d => line('M' + f(d * ex + X - 2.6) + ' ' + f(ey + 1) + 'q2.600 -3.400 5.200 0', '#2b1b20', 1.6)).join('');
    if (e === 'w') s += [-1, 1].map(d => dot(d * ex + X, ey, 3.3, '#fff') + dot(d * ex + X, ey, 1.6, '#2b1b20')).join('');
    if (e === 'x') s += [-1, 1].map(d => line(d < 0 ? 'M' + f(-ex + X - 2) + ' ' + f(ey - 2) + 'l3.600 2-3.600 2' : 'M' + f(ex + X + 2) + ' ' + f(ey - 2) + 'l-3.600 2 3.600 2', '#2b1b20', 1.5)).join('');
    /* brows */
    const b = o.b || 0, by = ey - 5.4; s += [-1, 1].map(d => line('M' + f(d * (ex + 2.6) + X) + ' ' + f(by + (b < 0 ? 1.4 : b > 0 ? -.6 : .4)) + 'L' + f(d * (ex - 2.4) + X) + ' ' + f(by + (b < 0 ? -.9 : b > 0 ? 1.4 : 0)), gr ? '#8d8792' : HR, 1.3)).join('');
    /* mouth */
    const m = o.m || 's', my = 7.6 + Y;
    if (m === 's') s += line('M' + f(X - 3.2) + ' ' + f(my) + 'q3.200 2.800 6.400 0', MO, 1.6);
    if (m === 'S') s += '<path d="M' + f(X - 4) + ' ' + f(my - .8) + 'h8c0 5.600-8 5.600-8 0Z" fill="' + MO + '"/>';
    if (m === 'o') s += '<ellipse cx="' + f(X) + '" cy="' + f(my + .6) + '" rx="' + f(1.6 + (o.mo || 0) * 1.6) + '" ry="' + f(1.6 + (o.mo == null ? .6 : o.mo) * 2.4) + '" fill="' + MO + '"/>';
    if (m === 'f') s += line('M' + f(X - 3) + ' ' + f(my + 1.6) + 'q3-2.800 6 0', MO, 1.6);
    if (m === '-') s += line('M' + f(X - 2.4) + ' ' + f(my + .6) + 'h4.800', MO, 1.6);
    if (o.blush) s += dot(-8.6 + X, 5.6 + Y, 2, '#e8736a') + dot(8.6 + X, 5.6 + Y, 2, '#e8736a');
    /* hair over the forehead */
    if (h === 'm') s += '<path d="M-14 -1.500C-16.500 -14 -9 -20 0 -19.500C9.500 -20 16.500 -13.500 14 -1.500C13 -4 12.500 -6.500 11 -8.500C7 -6.500 -1 -7 -5.500 -10.500C-7.500 -7.500 -12.500 -6 -14 -1.500Z" fill="' + hc + '"/>';
    if (h === 'w') s += '<path d="M-14 1C-16.500 -14 -8 -18.500 0 -18.500C8.500 -18.500 16.500 -14 14 1C13 -4.500 9 -8.500 3 -10.500C-1 -7 -11 -6 -14 1Z" fill="' + hc + '"/>';
    if (h === 'q') s += '<path d="M-14 0C-16 -13 -8 -17.500 0 -17.500C8 -17.500 16 -13 14 0C11.500 -6 6 -10 0 -10C-6 -10 -11.500 -6 -14 0Z" fill="' + hc + '"/>';
    if (h === 'o') s += '<path d="M-14 1.500C-16 -5 -15 -9 -11 -11.500C-11.500 -7 -12.500 -4 -14 1.500ZM14 1.500C16 -5 15 -9 11 -11.500C11.500 -7 12.500 -4 14 1.500Z" fill="' + hc + '"/>';
    if (o.sweat) s += '<path d="M14 -12c2.200 3 3.200 4.600 3.200 6a3.200 3.200 0 0 1-6.400 0c0-1.400 1-3 3.200-6Z" fill="#5ab4f0"/>';
    return s + (o.on || '');
  }
  /* ---------- a person. Joints are measured from the point between the feet ---------- */
  const STD = { h: [0, -77, 0], s: [0, -57], p: [0, -33], la: [-15, -45, -13.5, -33], ra: [15, -45, 13.5, -33], ll: [-5.5, -17, -6.5, -2], rl: [5.5, -17, 6.5, -2] };
  function P(k, x, y, j, o) {
    const c = WHO[k], J = Object.assign({}, STD, j); o = o || {}; const z = (o.z || 1) * (c.kid ? .74 : 1), sh = 9.5, L = (a, b, n) => 'M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]) + 'L' + f(n[0]) + ' ' + f(n[1]);
    const S = J.s, H = J.p, dx = S[0] - H[0], dy = S[1] - H[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;   /* across the body */
    const SL = [S[0] - nx * sh * -1, S[1] - ny * sh * -1], SR = [S[0] + nx * sh * -1, S[1] + ny * sh * -1], left = SL[0] < SR[0] ? SL : SR, right = SL[0] < SR[0] ? SR : SL;
    const leg = (a, d) => { const hp = [H[0] + d * 4.6, H[1] + 1], kn = [a[0], a[1]], ft = [a[2], a[3]], dr = a[4] == null ? d : a[4]; return line(L(hp, kn, ft), c.low, 8.6) + '<path d="M' + f(ft[0] - 3.8) + ' ' + f(ft[1] + 3.2) + 'h7.600' + 'a3.800 3.800 0 0 0 0-5h-7.600a3.800 3.800 0 0 0 0 5Z" fill="' + c.shoe + '" transform="translate(' + f(dr * 1.6) + ' 0)' + (a[5] ? ' rotate(' + a[5] + ' ' + f(ft[0]) + ' ' + f(ft[1]) + ')' : '') + '"/>'; };
    const arm = (a, sp, held) => { const el = [a[0], a[1]], hd = [a[2], a[3]], md = [mix(sp[0], el[0], .92), mix(sp[1], el[1], .92)]; return line(L(sp, el, hd), SK, 5.6) + line('M' + f(sp[0]) + ' ' + f(sp[1]) + 'L' + f(md[0]) + ' ' + f(md[1]), c.tp2, 7.4) + (held || '') + dot(hd[0], hd[1], 3.7, SK); };
    const torso = '<path d="M' + f(left[0]) + ' ' + f(left[1]) + 'L' + f(right[0]) + ' ' + f(right[1]) + 'L' + f(H[0] + 7.2) + ' ' + f(H[1] + 1) + 'L' + f(H[0] - 7.2) + ' ' + f(H[1] + 1) + 'Z" fill="' + c.top + '" stroke="' + c.top + '" stroke-width="6" stroke-linejoin="round"/>';
    const hd = '<g transform="translate(' + f(J.h[0]) + ' ' + f(J.h[1]) + ')' + (J.h[2] ? ' rotate(' + f(J.h[2]) + ')' : '') + (c.kid ? ' scale(1.18)' : '') + '">' + head(c, o) + '</g>', neck = line('M' + f(S[0]) + ' ' + f(S[1]) + 'L' + f(mix(S[0], J.h[0], .7)) + ' ' + f(mix(S[1], J.h[1], .7)), SD, 6.5);
    const la = arm(J.la, left, o.inL), ra = arm(J.ra, right, o.inR), bk = o.back || '';     /* back: arms drawn behind the body ('l','r') */
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')' + (z !== 1 ? ' scale(' + f(z * 100) / 100 + ')' : '') + '">' + (bk.includes('l') ? la : '') + (bk.includes('r') ? ra : '') + (o.behind || '') + leg(J.ll, -1) + leg(J.rl, 1) + (bk.includes('n') ? '' : neck) + torso + (o.mid || '') + hd + (o.front || '') + (bk.includes('l') ? '' : la) + (bk.includes('r') ? '' : ra) + (o.over || '') + '</g>';
  }
  /* ready-made ways to stand */
  const walk = (w, lean) => ({ h: [3 + (lean || 0) * 1.6, -77 + Math.abs(w) * 1.2, 0], s: [(lean || 0), -57 + Math.abs(w)], p: [0, -33 + Math.abs(w)], ll: [-1 + w * 7, -17, w * 12 - 2, -2 - Math.max(0, -w) * 3, 1], rl: [1 - w * 7, -17, -w * 12 + 2, -2 - Math.max(0, w) * 3, 1], la: [-10 - w * 7, -46, -6 - w * 12, -35], ra: [10 + w * 7, -46, 10 + w * 12, -36] });
  const run = w => ({ h: [9, -76 + Math.abs(w) * 2, 4], s: [5, -57 + Math.abs(w) * 2], p: [0, -35 + Math.abs(w) * 2], ll: [3 + w * 11, -22, w * 17 - 5, -4 - Math.max(0, -w) * 12, 1], rl: [3 - w * 11, -22, -w * 17 - 5, -4 - Math.max(0, w) * 12, 1], la: [-6 - w * 9, -46, 2 - w * 13, -45], ra: [14 + w * 9, -46, 20 + w * 11, -52] });
  /* on a chair, turned to the right */
  const SIT = { h: [1, -73, 0], s: [-1, -53], p: [-3, -27], ll: [13, -28, 12, -2, 1], rl: [17, -27, 18, -2, 1] };
  const sit = j => Object.assign({}, SIT, j);
  const table = (x, w, y) => box(x, y || 72, w, 5, '#9c6b4f', 2) + box(x + 4, (y || 72) + 5, 4, 33 - ((y || 72) - 72), '#7f5540', 1) + box(x + w - 8, (y || 72) + 5, 4, 33 - ((y || 72) - 72), '#7f5540', 1);
  const chair = x => box(x - 12, 83, 24, 5, '#c58a5c', 2) + box(x - 13, 58, 5, 30, '#c58a5c', 2) + box(x - 12, 88, 4, 22, '#a56f45', 1) + box(x + 7, 88, 4, 22, '#a56f45', 1);
  const steam = (x, y, t) => [0, .33, .66].map((d, i) => { const u = (t + d) % 1; return line('M' + f(x + (i - 1) * 5) + ' ' + f(y - u * 12) + 'q3-3 0-6', '#b9c7cc', 1.8, ' opacity="' + f((1 - u) * .9) + '"'); }).join('');
  const zz = (x, y, t) => [0, .5].map(d => { const u = (t + d) % 1; return txt('z', x + u * 14, y - u * 20, 9 + u * 9, '#00757d', Math.sin(u * Math.PI)); }).join('');
  const notes = (x, y, t) => [0, .5].map((d, i) => { const u = (t + d) % 1; return ic(i ? 'musical-note' : 'musical-notes', x + (i ? 8 : -4) + Math.sin(u * 6) * 3, y - u * 22, 13, 0, { op: Math.sin(u * Math.PI) }); }).join('');
  const arrow = (x, y, w, c) => '<path d="M' + x + ' ' + y + 'h' + (w - 9) + 'v-6l11 9-11 9v-6h-' + (w - 9) + 'z" fill="' + (c || '#f3b61f') + '"/>';
  FN.R = { sin, pp, mix, step, hold, ic, line, box, dot, txt, shade, P, head, walk, run, sit, table, chair, steam, zz, notes, arrow, WHO, STD, clamp, SK, f };
})();
