/* What each button starts: daily practice, drills, tests, mock exam, voice teacher, match. */
(function () {
  'use strict';
  const { shuffle, pick, uniq, plain, reading, hira, REG, BYL } = FN;
  const inR = (c, r) => c.n >= r[0] && c.n <= r[1];
  const pool = (k, r) => Object.values(REG).filter(c => c.k === k && (k === 'h' || k === 'k' ? true : inR(c, r)));
  const set = () => FN.me().set;
  const S = FN.start = {};

  FN.daily = function (extra) {
    const pl = FN.plan(extra), qs = [], P = FN.pr();
    pl.due.forEach(i => { const q = FN.make(i, FN.strength(i), set()); if (q) qs.push(q); });
    pl.rev.forEach(i => { const q = FN.make(i, pick([0, 1, 1, 2]), set()); if (q) { q.known = 1; qs.push(q); } });
    let list = shuffle(qs);
    pl.fresh.forEach((i, j) => {
      const c = REG[i], a = FN.make(i, 0, set()), b = FN.make(i, 1, set()); if (!a) return; if (b) b.re = 1;
      const at = Math.min(list.length, Math.floor((j + .3) * (list.length + 1) / pl.fresh.length));
      list.splice(at, 0, { t: 'intro', id: i, say: c.k === 'v' ? c.src : c.k === 'g' ? (c.x[0] || [])[0] : c.k === 'c' ? c.ws[0][0] : c.ch });
      list.splice(Math.min(list.length, at + 2), 0, a); if (b) list.splice(Math.min(list.length, at + 6), 0, b);
    });
    FN.Quiz.run({ title: 'आज का अभ्यास', kind: 'daily', mode: 'learn', qs: list, again: 'daily' });
  };

  /* sample n questions of one section */
  function sec(k, n, r) {
    const out = [], seen = new Set(), take = (ids, ms) => { for (const id of shuffle(ids)) { if (out.length >= n) return; if (seen.has(id)) continue; for (const m of shuffle(ms)) { const q = FN.by(id, m); if (q && (q.t !== 'mc' || q.op.length > 3)) { seen.add(id); out.push(q); break; } } } };
    const ids = x => pool(x, r).map(c => c.id);
    if (k === 'v') take(ids('v'), ['v-jh', 'v-hj']);
    if (k === 'c') { const a = ids('c'), b = pool('v', r).filter(c => /\{/.test(c.src)).map(c => c.id), h = Math.ceil(n * .6), full = n; n = Math.min(h, full); take(a, ['c-mn', 'c-mk', 'c-rd', 'c-rd']); n = full; take(b, ['v-rd', 'v-kj']); take(a, ['c-rd', 'c-mn']); }
    if (k === 'g') { const h = Math.ceil(n * .7), full = n; n = h; cl(out, seen, n, r); n = full; take(ids('g'), ['g-or', 'g-hj']); if (out.length < n) cl(out, seen, n, r); }
    if (k === 'l') { const full = n; n = Math.ceil(full * .5); take(ids('g'), ['g-li']); n = full; take(ids('v'), ['v-li']); }
    if (k === 'k') { const a = ids('h').concat(ids('k')); take(a, ['k-ks', 'k-sk']); }
    if (k === 'r') { const ls = shuffle(Array.from({ length: r[1] - r[0] + 1 }, (_, i) => r[0] + i)); for (const l of ls) { if (out.length >= n) break; out.push(...FN.reads(l).slice(0, n - out.length)); } }
    return shuffle(out).sort((a, b) => k === 'r' ? (a.ls || 0) - (b.ls || 0) : 0);
  }
  function cl(out, seen, n, r) { const all = shuffle(pool('g', r).flatMap(c => c.q.map((q, i) => [c.id, q, c.id + '#' + i]))); for (const [id, q, key] of all) { if (out.length >= n) break; if (seen.has(key)) continue; seen.add(key); out.push(FN.cloze(q, id)); } }
  const W = { v: 3, c: 2, g: 3, l: 1.5, r: 1, k: 1 };
  function split(ks, n) { const T = ks.reduce((s, k) => s + W[k], 0), o = ks.map(k => Math.max(1, Math.floor(n * W[k] / T))); let i = 0; while (o.reduce((a, b) => a + b, 0) < n) { o[i % ks.length]++; i++; } while (o.reduce((a, b) => a + b, 0) > n) { const m = o.indexOf(Math.max(...o)); o[m]--; } return o; }

  S.test = function (c) {
    const ks = c.secs.length ? c.secs : ['v', 'g'], r = [Math.min(c.from, c.to), Math.max(c.from, c.to)], ns = split(ks, c.n); let qs = [];
    ks.forEach((k, i) => { qs = qs.concat(sec(k, ns[i], r)); });
    FN.Quiz.run({ title: 'टेस्ट: ' + (r[0] === r[1] ? 'पाठ ' + r[0] : 'पाठ ' + r[0] + '–' + r[1]), kind: 'test', mode: c.live ? 'drill' : 'exam', qs, limit: c.time && !c.live ? Math.round(qs.length * 40) : 0, again: ['test', c] });
  };
  S.mock = function (lv, no) {
    if (no > 0) return seeded(lv * 5000 + no * 311 + FN.pr().tests.filter(t => t.k === 'mock' + lv + '-' + no).length * 17, () => S.mock(lv, -no));
    const num = no ? -no : 0, r = lv === 5 ? [1, 25] : [26, 50], n5 = lv === 5, V = FN.Voice.ja(); let qs = [];
    const c = pool('v', r).filter(x => /\{/.test(x.src)).map(x => x.id), a = shuffle(c), used = new Set(), grab = (ids, m, n) => { const o = []; for (const i of ids) { if (o.length >= n) break; if (used.has(i)) continue; const q = FN.by(i, m); if (q && (q.t !== 'mc' || q.op.length > 3)) { o.push(q); used.add(i); } } return o; };
    qs = qs.concat(grab(a, 'v-rd', n5 ? 5 : 6), grab(a, 'v-kj', n5 ? 4 : 5), grab(shuffle(pool('v', r).map(x => x.id)), 'v-jh', 5));
    const g = []; cl(g, new Set(), n5 ? 9 : 11, r); qs = qs.concat(g, grab(shuffle(pool('g', r).map(x => x.id)), 'g-or', 3));
    const ls = shuffle(Array.from({ length: 25 }, (_, i) => r[0] + i)); qs = qs.concat(FN.reads(ls[0]), FN.reads(ls[1]), FN.reads(ls[2]).slice(0, 1));
    if (V) qs = qs.concat(sec('l', n5 ? 6 : 8, r), FN.reads(ls[3], 1).slice(0, 1), FN.reads(ls[4], 1).slice(0, 1));
    qs = qs.concat(shuffle((FN.PH || []).filter(x => x[0] >= r[0] && x[0] <= r[1])).slice(0, 4).map(x => FN.phrase(x)));
    FN.Quiz.run({ title: 'मॉक टेस्ट N' + lv + (num ? ', नंबर ' + num : ''), kind: 'mock' + lv + (num ? '-' + num : ''), mode: 'exam', qs, limit: (n5 ? 35 : 45) * 60, pass: 60, mk: num ? ['N' + lv, 'm' + num] : null, again: num ? ['mock', lv, num] : ['mock', lv] });
  };
  S.duel = function (c) {
    const r = [Math.min(c.from, c.to), Math.max(c.from, c.to)], n = c.n * 2; let qs = shuffle(sec('v', Math.ceil(n * .4), r).concat(sec('c', Math.ceil(n * .25), r), sec('g', Math.ceil(n * .35), r).filter(q => q.t === 'mc'))).slice(0, n); if (qs.length % 2) qs.pop();
    FN.Quiz.run({ title: 'मुक़ाबला', kind: 'duel', mode: 'duel', qs, players: c.players, again: ['duel', c] });
  };
  /* the same number always gives the same set of questions */
  function seeded(n, fn) { const old = Math.random; let a = (n * 2654435761) >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; try { return fn(); } finally { Math.random = old; } }
  const grab = (used, ids, ms, n) => { const o = []; let k = 0; for (const i of ids) { if (o.length >= n) break; if (used.has(i)) continue; for (let z = 0; z < ms.length; z++) { const q = FN.by(i, ms[(k + z) % ms.length]); if (q && (q.t !== 'mc' || q.op.length > 2)) { o.push(q); used.add(i); k++; break; } } } return o; };
  /* three mock tests at the end of every lesson: with pictures, mixed, and in the style of the real exam */
  const MK = FN.MOCKS = [null, { t: 'मॉक 1', d: 'चित्रों के साथ', m: 8 }, { t: 'मॉक 2', d: 'मिला-जुला', m: 10 }, { t: 'मॉक 3', d: 'JLPT जैसा', m: 14 }];
  S.lmock = function (n, k) {
    const tries = FN.pr().tests.filter(t => t.k === 'les' + n + 'm' + k).length, ja = FN.Voice.ja();
    const qs = seeded(n * 100 + k * 7 + tries * 1013, () => {
      const ids = BYL[n], v = shuffle(ids.filter(i => i[0] === 'v')), c = shuffle(ids.filter(i => i[0] === 'c')), g = shuffle(ids.filter(i => i[0] === 'g')), u = new Set(), pv = v.filter(i => FN.good(REG[i])), kv = v.filter(i => /\{/.test(REG[i].src)), ph = shuffle(FN.phrasesOf(n)), cz = []; cl(cz, new Set(), 12, [n, n]);
      const ps = ph.filter(x => x[1] === 's'), pr = ph.filter(x => x[1] === 'r'), half = Math.floor(cz.length / 2);
      if (k === 1) return [].concat(grab(u, pv, ['v-pj', 'v-jp'], 6), grab(u, v, ['v-jh', 'v-hj'], 4), grab(u, c, ['c-mn', 'c-rd'], 2), cz.slice(0, Math.min(4, half)), ps.slice(0, 1).map(x => FN.phrase(x)), pr.slice(0, 1).map(x => FN.phrase(x)));
      if (k === 2) return [].concat(grab(u, v, ['v-hj', 'v-jh'], 4), grab(u, kv, ['v-rd', 'v-kj'], 3), grab(u, c, ['c-rd', 'c-mk'], 2), cz.slice(half, half + 4), grab(u, g, ['g-or'], 2), ph.slice(0, 3).map(x => FN.phrase(x)), ja ? grab(u, pv, ['v-lp'], 2) : [], FN.reads(n).slice(0, 1));
      return [].concat(grab(u, kv, ['v-rd', 'v-kj'], 4), grab(u, v, ['v-jh', 'v-hj'], 2), shuffle(cz).slice(0, 4), g.slice(0, 2).map(i => { const q = pick(REG[i].q); return FN.whole(q, i); }), grab(new Set(), g, ['g-or'], 2), FN.reads(n), ja ? [].concat(grab(new Set(), g, ['g-li'], 2), grab(u, v, ['v-li', 'v-lp'], 2)) : [], pr.map(x => FN.phrase(x)));
    }).filter(Boolean);
    const m = MK[k]; FN.Quiz.run({ title: 'पाठ ' + n + ', ' + m.t, kind: 'les' + n + 'm' + k, mode: 'exam', qs, limit: m.m * 60, pass: FN.PASS, mk: [n, 'm' + k], les: n, again: ['lmock', n, k] });
  };
  /* one mock for every five lessons, and numbered full mocks */
  S.gmock = function (a, b) { const r = [a, b], ks = FN.Voice.ja() ? ['v', 'c', 'g', 'l', 'r'] : ['v', 'c', 'g', 'r'], tries = FN.pr().tests.filter(t => t.k === 'g' + a).length, ns = split(ks, 28); const qs = seeded(a * 991 + tries * 57, () => ks.reduce((o, k, i) => o.concat(sec(k, ns[i], r)), []).concat(shuffle((FN.PH || []).filter(x => x[0] >= a && x[0] <= b)).slice(0, 4).map(x => FN.phrase(x)))); FN.Quiz.run({ title: 'मॉक: पाठ ' + a + '–' + b, kind: 'g' + a, mode: 'exam', qs, limit: 20 * 60, pass: FN.PASS, mk: ['g' + a, 'm'], again: ['gmock', a, b] }); };
  /* pictures of one lesson (or several): word to picture, picture to word, and matching */
  S.pics = function (r, n, les) {
    const cs = shuffle(pool('v', r).filter(FN.good)), qs = [], ms = FN.Voice.ja() ? ['v-pj', 'v-jp', 'v-lp'] : ['v-pj', 'v-jp']; cs.slice(0, n).forEach((c, i) => { const q = FN.by(c.id, ms[i % ms.length]); if (q) { q.known = les ? 0 : 1; qs.push(q); } });
    if (cs.length >= 5) { const p = FN.pairs(shuffle(cs).slice(0, 5)); p.known = 1; qs.splice(Math.floor(qs.length / 2), 0, p); }
    FN.Quiz.run({ title: les ? 'पाठ ' + les + ', चित्र खेल' : 'चित्र से शब्द', mode: 'drill', qs, mk: les ? [les, 'p'] : null, les, again: ['pics', r, n, les] });
  };
  /* choose the phrase that fits */
  S.phrases = function (r, n, les) {
    const ph = shuffle((FN.PH || []).filter(x => x[0] >= r[0] && x[0] <= r[1])), g = shuffle(pool('g', r)), qs = ph.slice(0, les ? 4 : Math.ceil(n * .7)).map(x => FN.phrase(x)); const gs = g.slice(0, les ? 5 : n - qs.length).map(c => FN.whole(pick(c.q), c.id)), os = les ? g.map(c => FN.by(c.id, 'g-or')).filter(Boolean).slice(0, 2) : [];
    const all = []; const A = qs.slice(), B = gs.concat(os); while (A.length || B.length) { if (A.length) all.push(A.shift()); if (B.length) all.push(B.shift()); } all.forEach(q => { q.known = 1; });
    FN.Quiz.run({ title: les ? 'पाठ ' + les + ', सही वाक्यांश' : 'सही वाक्यांश चुनिए', mode: 'drill', qs: all, mk: les ? [les, 'f'] : null, les, again: ['phrases', r, n, les] });
  };
  S.match = function (r, n) { const cs = shuffle(pool('v', r)), qs = []; for (let i = 0; i + 5 <= cs.length && qs.length < n; i += 5) { const g = [], seen = new Set(); for (const c of cs.slice(i).concat(cs)) { const h = c.hi.split(/[,;]/)[0]; if (g.length < 5 && !seen.has(h) && !g.some(x => FN.clash(x.hi, c.hi) || FN.plain(x.src) === FN.plain(c.src))) { g.push(c); seen.add(h); } } if (g.length === 5) { const p = FN.pairs(g); p.known = 1; qs.push(p); } } FN.Quiz.run({ title: 'जोड़े मिलाइए', mode: 'drill', qs, again: ['match', r, n] }); };
  /* the learner's own list */
  S.favs = function () { const f = shuffle(FN.favs()).slice(0, 15), all = FN.SENT.concat(FN.WORDS); if (!f.length) return FN.toast('पहले तारे वाला बटन दबाकर कुछ वाक्य चुनिए'); const qs = f.map((s, i) => { if (i % 3 === 1 && FN.okTiles(s)) return FN.order(s, null); if (i % 3 === 2) return { t: 'say', id: null, sec: 's', ask: 'जापानी में बोलिए', hq: s.hi, ans: s.src, hi: s.hi }; const w = shuffle(all.filter(x => x.hi !== s.hi && !FN.clash(x.hi, s.hi) && Math.abs(x.src.length - s.src.length) < 14)).slice(0, 3).map(x => x.src), op = shuffle([s.src, ...w]); return { t: 'mc', id: null, sec: 'p', ask: 'जापानी में कैसे कहेंगे?', hq: s.hi, op, a: op.indexOf(s.src), ans: s.src, hi: s.hi, ok: 'jps' }; }); FN.Quiz.run({ title: 'मेरे चुने हुए वाक्य', mode: 'drill', qs, again: ['favs'] }); };
  /* everything from one lesson */
  S.lesson = function (n) {
    const ids = shuffle(BYL[n]), vs = ids.filter(i => i[0] === 'v').slice(0, 9), cs = ids.filter(i => i[0] === 'c').slice(0, 3), gs = ids.filter(i => i[0] === 'g');
    const qs = vs.concat(cs).map(i => FN.make(i, Math.max(0, Math.min(3, FN.strength(i) + pick([0, 1]))), set())).concat(gs.map(i => FN.by(i, 'g-cl')), gs.slice(0, 3).map(i => FN.make(i, 2, set()))).filter(Boolean);
    const pv = ids.filter(i => i[0] === 'v' && FN.good(REG[i])); if (pv.length > 4) qs.push(FN.pairs(shuffle(pv).slice(0, 5).map(i => REG[i]))); qs.push(...shuffle(FN.phrasesOf(n)).slice(0, 2).map(x => FN.phrase(x)));
    const seen = new Set(), one = qs.filter(q => { const k = JSON.stringify([q.id, q.m, q.big, q.line, q.sit, q.pic, q.hq, q.ts, q.say, q.ans]); return !seen.has(k) && seen.add(k); });
    FN.Quiz.run({ title: 'पाठ ' + n + ' का अभ्यास', mode: 'learn', qs: shuffle(one).concat(FN.reads(n)), les: n, again: ['lesson', n] });
  };
  S.weak = () => { const ids = FN.weak(null, 15); FN.Quiz.run({ title: 'कमज़ोर चीज़ें', mode: 'learn', qs: ids.map(i => FN.make(i, FN.strength(i), set())).filter(Boolean), again: ['weak'] }); };

  /* ---------- verb forms ---------- */
  function wrongs(v, f) {
    const [src, g] = v, ok = plain(FN.conj(src, g, f)), okr = reading(FN.conj(src, g, f)), o = [], push = s => { if (s && plain(s) !== ok && reading(s) !== okr && !o.some(x => reading(x) === reading(s))) o.push(s); };
    const st = src.slice(0, -1);
    if (g === 1) { if (f === 'te' || f === 'ta') { const e = f === 'te' ? ['って', 'んで', 'いて', 'いで', 'して'] : ['った', 'んだ', 'いた', 'いだ', 'した']; shuffle(e).forEach(x => push(st + x)); } else { push(FN.conj(src, 2, f)); if (/う$/.test(src) && f === 'nai') push(st + 'あない'); } }
    if (g === 2) push(FN.conj(src, 1, f)); if (g === 3 && /する$/.test(src)) { const b = src.slice(0, -2); push(b + { masu: 'すります', nai: 'すない', te: 'すて', ta: 'すた', kano: 'すれる', iko: 'すよう', meirei: 'すれ', ba: 'しれば', uke: 'しられる', shieki: 'しさせる', tai: 'すたい', kinshi: 'しな', jisho: 'しる' }[f]); }
    shuffle(FN.FORMS.filter(x => x[0] !== f)).forEach(x => { if (o.length < 6) push(FN.conj(src, g, x[0])); }); return o.slice(0, 3);
  }
  S.verb = function (fs, n, type) {
    const F = FN.FORMS.filter(x => fs.includes(x[0])), qs = []; let bag = [];
    while (qs.length < n) { if (!bag.length) bag = shuffle(FN.VERBS); const v = bag.pop(), f = pick(F), a = FN.conj(v[0], v[1], f[0]); const from = f[0] === 'masu' || (f[0] !== 'jisho' && Math.random() < .5) ? v[0] : FN.conj(v[0], v[1], 'masu'); if (plain(from) === plain(a)) continue;
      const base = { id: null, sec: 'f', ask: f[1] + ' बनाइए (' + f[2] + ')', big: from, sub: v[2], ans: a, hi: v[2], why: 'समूह ' + v[1] + (v[1] === 3 ? ' (अनियमित)' : '') + ', पाठ ' + f[3], hint: null };
      if (type) qs.push(Object.assign(base, { t: 'type', acc: [a] })); else { const w = wrongs(v, f[0]), op = shuffle([a, ...w]); qs.push(Object.assign(base, { t: 'mc', op, a: op.indexOf(a), ok: 'jp' })); } }
    FN.Quiz.run({ title: 'क्रिया के रूप', mode: 'drill', qs, again: ['verb', fs, n, type] });
  };
  /* ---------- numbers, prices, time, dates, counters ---------- */
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const NUM = {
    price() { const k = pick([[1, 9, 100], [10, 99, 100], [100, 999, 10], [1, 30, 1000], [10, 99, 1000]]), n = rnd(k[0], k[1]) * k[2]; const f = x => FN.num(x) + 'えん'; return { s: n.toLocaleString('en-US') + '円', r: f(n), w: uniq([n * 10, n / 10 | 0, n + k[2], n + 100, n + 1000, n + 200].filter(x => x > 0 && x !== n)).map(f), hi: n.toLocaleString('en-IN') + ' येन' }; },
    time() { const h = rnd(1, 12), m = pick([0, 0, 5, 10, 15, 20, 25, 30, 40, 45, 50, 3, 8]); const f = (a, b) => FN.HOUR[a] + (b ? b === 30 ? ' はん' : ' ' + FN.minute(b) : ''); const o = [[h % 12 + 1, m], [(h + 10) % 12 + 1, m], [h, m === 30 ? 20 : 30], [h, (m + 10) % 60], [h, (m + 5) % 60]].map(x => f(...x)); return { s: h + ':' + FN.pad(m), r: f(h, m), w: uniq([({ 4: 'よんじ', 9: 'きゅうじ' })[h] ? ({ 4: 'よんじ', 9: 'きゅうじ' })[h] + (m ? m === 30 ? ' はん' : ' ' + FN.minute(m) : '') : null, ...shuffle(o)].filter(Boolean)), hi: h + ':' + FN.pad(m) }; },
    date() { const m = rnd(1, 12), d = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 20, 24, rnd(11, 31)]), f = (a, b) => FN.MONTH[a] + ' ' + FN.mday(b); const o = [d % 10 + 1, d > 1 ? d - 1 : 3, d <= 10 ? (d + 3) % 10 + 1 : d - 10 || 5].map(x => f(m, x)).concat([17, 19, 27, 29].includes(d) ? [] : FN.MONTH[m] + ' ' + FN.num(d) + 'にち', f(m % 12 + 1, d)); return { s: m + '月' + d + '日', r: f(m, d), w: uniq(o), hi: d + ' ' + FN.MON[m - 1] }; },
    count() { const k = pick(Object.keys(FN.CNT)), c = FN.CNT[k], n = rnd(1, 10); return { s: k === 'つ' ? n + ' ' + 'つ' : n + c.k, r: c.r[n], w: uniq([c.r[n % 10 + 1], c.r[(n + 7) % 10 + 1], n === 8 || (n === 7 && k === '人') || (n === 3 && k === '階') ? null : FN.num(n) + (k === 'つ' ? 'つ' : reading({ 人: 'にん', 枚: 'まい', 台: 'だい', 本: 'ほん', 冊: 'さつ', 回: 'かい', 階: 'かい', 歳: 'さい', 匹: 'ひき' }[k])), c.r[(n + 4) % 10 + 1], FN.CNT[pick(Object.keys(FN.CNT))].r[n]]), hi: n + ' ' + c.hi }; }
  };
  S.num = function (ks, n) {
    const qs = []; let guard = 0; while (qs.length < n && guard++ < 400) { const x = NUM[pick(ks)](), w = uniq(x.w).filter(y => y && y !== x.r).slice(0, 3); if (w.length < 3) continue; const listen = FN.Voice.ja() && Math.random() < .5;
      if (listen) { const all = [x]; while (all.length < 4) { const y = NUM[ks.length === 1 ? ks[0] : /円/.test(x.s) ? 'price' : /:/.test(x.s) ? 'time' : /月/.test(x.s) ? 'date' : 'count'](); if (!all.some(z => z.s === y.s || z.r === y.r)) all.push(y); } const op = shuffle(all.map(z => z.s)); qs.push({ t: 'mc', id: null, sec: 'n', ask: 'सुनिए और चुनिए', say: x.r, op, a: op.indexOf(x.s), ok: 'jpk', ans: x.r, hi: x.hi }); }
      else { const op = shuffle([x.r, ...w]); qs.push({ t: 'mc', id: null, sec: 'n', ask: 'कैसे पढ़ेंगे?', bigt: x.s, hq: x.s, op, a: op.indexOf(x.r), ok: 'jp', ans: x.r, hi: x.hi }); } }
    FN.Quiz.run({ title: 'गिनती, समय और तारीख़', mode: 'drill', qs, again: ['num', ks, n] });
  };
  /* ---------- drills by kind over a lesson range ---------- */
  S.drill = function (kind, r, n) {
    const cs = k => shuffle(pool(k, r)), bs = a => a.slice().sort((x, y) => FN.strength(x.id) - FN.strength(y.id) + (Math.random() - .5) * 3); let qs = [], o = {};
    if (kind === 'sayw' || kind === 'read') { qs = kind === 'read' ? shuffle(FN.SENT.filter(s => inR(s, r) && FN.usable(s))).slice(0, n).map(s => ({ t: 'say', id: s.g, sec: 's', ask: 'पढ़कर बोलिए', hq: s.hi, ans: s.src, hi: s.hi })) : bs(cs('v')).slice(0, n).map(c => FN.by(c.id, 'v-sp')); o = { read: kind === 'read' ? 1 : 0 }; }
    if (kind === 'says' || kind === 'auto') { qs = shuffle(FN.SENT.filter(s => inR(s, r) && FN.usable(s) && s.src.split(' ').length <= 8)).slice(0, n).map(s => ({ t: 'say', id: s.g, sec: 's', ask: 'जापानी में बोलिए', hq: s.hi, ans: s.src, hi: s.hi })); if (kind === 'auto') { qs = shuffle(qs.slice(0, Math.ceil(n / 2)).concat(bs(cs('v')).slice(0, Math.floor(n / 2)).map(c => FN.by(c.id, 'v-sp')))); o = { auto: 1 }; } }
    if (kind === 'talk') qs = shuffle(Object.values(FN.L).filter(l => l.n >= r[0] && l.n <= r[1])).slice(0, n).map(l => ({ t: 'talk', id: null, sec: 's', ask: 'सवाल सुनिए और जापानी में जवाब दीजिए', say: l.s[0], qhi: l.s[1], ans: l.s[2], hi: l.s[3], keys: l.s[4] }));
    if (kind === 'listen') qs = shuffle(FN.SENT.filter(s => inR(s, r) && FN.usable(s))).slice(0, Math.ceil(n * .6)).map(s => FN.listen(s, s.g, s.n)).concat(bs(cs('v')).slice(0, Math.floor(n * .4)).map(c => FN.by(c.id, 'v-li')));
    if (kind === 'order') qs = shuffle(FN.SENT.filter(s => inR(s, r) && FN.okTiles(s))).slice(0, n).map(s => FN.order(s, s.g));
    if (kind === 'type') qs = bs(cs('v')).map(c => FN.by(c.id, 'v-ty')).filter(Boolean).slice(0, n);
    if (kind === 'gram') { const a = []; cl(a, new Set(), n, r); qs = a; }
    if (kind === 'pics') return S.pics(r, n);
    if (kind === 'phr') return S.phrases(r, n);
    if (kind === 'match') return S.match(r, Math.max(2, Math.round(n / 5)));
    if (kind === 'word') qs = bs(cs('v')).slice(0, n).map(c => FN.by(c.id, pick(['v-jh', 'v-hj'])));
    if (kind === 'flash') qs = bs(cs('v').concat(cs('c'), cs('g').slice(0, 5))).slice(0, n).map(c => ({ t: 'flip', id: c.id, sec: c.k === 'g' ? 'g' : c.k === 'c' ? 'c' : 'v', ask: FN.S.ui.flip === 'hi' ? 'जापानी में क्या है?' : 'मतलब याद है?', side: FN.S.ui.flip || 'jp', ans: c.k === 'v' ? c.src : c.k === 'c' ? c.ch : c.p, hi: c.k === 'g' ? c.h.replace(/<[^>]+>/g, '') : c.hi }));
    if (kind === 'kmean' || kind === 'kread' || kind === 'kwrite') qs = bs(cs('c')).slice(0, n).map(c => FN.by(c.id, { kmean: pick(['c-mn', 'c-mk']), kread: 'c-rd', kwrite: 'c-wr' }[kind]));
    qs = qs.filter(Boolean); const T = { sayw: 'शब्द बोलिए', says: 'वाक्य बोलिए', read: 'पढ़कर बोलिए', auto: 'आवाज़ वाला टीचर', talk: 'सवाल-जवाब', listen: 'सुनकर समझिए', order: 'वाक्य बनाइए', type: 'शब्द लिखिए', gram: 'व्याकरण', word: 'शब्द', flash: 'फ्लैशकार्ड', kmean: 'कांजी के अर्थ', kread: 'कांजी पढ़ना', kwrite: 'कांजी लिखना' };
    qs.forEach(q => { q.known = 1; }); FN.Quiz.run(Object.assign({ title: T[kind], mode: 'drill', qs, again: ['drill', kind, r, n] }, o));
  };
  /* kana drill over chosen rows */
  S.kana = function (ids, how, n) {
    let list = []; while (list.length < n && ids.length) list = list.concat(shuffle(ids)); list = list.slice(0, Math.max(n, 0)); const m = { see: ['k-ks'], hear: ['k-sk'], type: ['k-ty'], write: ['k-wr'], mix: ['k-ks', 'k-sk', 'k-ty'] }[how];
    FN.Quiz.run({ title: 'अक्षर अभ्यास', mode: 'drill', qs: list.map(i => FN.by(i, pick(m)) || FN.by(i, 'k-ks')).map(q => Object.assign(q, { known: 1 })), again: ['kana', ids, how, n] });
  };
  FN.pool = pool; FN.sec = sec; FN.seeded = seeded;
})();
