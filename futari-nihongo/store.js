/* People, progress, spaced repetition, saving and syncing.
   Always saved in this browser. When the page runs as a shared Claude artifact it is also
   saved to the artifact's database, so two people on two devices see each other's progress. */
(function () {
  'use strict';
  const KEY = 'futari-nihongo-v1', { ymd, dayNo } = FN;
  const COLORS = { shu: 'सिंदूरी', ai: 'नील', yama: 'गेंदा', matsu: 'हरा', fuji: 'जामुनी', momo: 'गुलाबी' };
  const GAP = [1, 1, 3, 7, 16, 35, 80];           /* days until a card comes back, by box */
  const SET = { furi: 1, dev: 1, roma: 0, rate: 0.85, goal: 30, fresh: 6, speak: 1, write: 1, auto: 1, fx: 1 };
  const blankProg = () => ({ cards: {}, days: {}, tests: [], les: {}, fav: {} });
  let S = null, timer = 0;

  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
    if (!S || S.v !== 1) S = { v: 1, people: [], active: null, prog: {}, duels: [], ui: { theme: 'auto' } };
    S.people.forEach(fix); FN.S = S;
  }
  function fix(p) { p.set = Object.assign({}, SET, p.set); p.upto = p.upto || 0; p.kana = p.kana || 0; S.prog[p.id] = Object.assign(blankProg(), S.prog[p.id]); }
  const put = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { FN.full = true; } };
  function save(parts) { clearTimeout(timer); timer = setTimeout(put, 250); if (parts) FN.Sync.dirty(parts); }
  addEventListener('pagehide', put);

  const people = () => S.people.filter(p => !p.del);
  const me = () => people().find(p => p.id === S.active) || people()[0] || null;
  const pr = id => { id = id || (me() || {}).id; return S.prog[id] || (S.prog[id] = blankProg()); };
  /* best results of a lesson, a scene or the manga: les['5'].m1 = 85 */
  function mark(k, f, v) { const L = pr().les, x = L[k] || (L[k] = {}); if (!(x[f] >= v)) { x[f] = v; save(['log']); } }
  const best = (k, f, id) => ((pr(id).les || {})[k] || {})[f] || 0;
  /* sentences picked by the learner: time of the last change, minus = taken out again */
  function fav(src, hi) { const F = pr().fav, on = F[src] && F[src][0] > 0; F[src] = [on ? -Date.now() : Date.now(), hi]; save(['log']); return !on; }
  const isFav = src => ((pr().fav || {})[src] || [0])[0] > 0, favs = () => Object.entries(pr().fav || {}).filter(x => x[1][0] > 0).sort((a, b) => b[1][0] - a[1][0]).map(x => ({ src: x[0], hi: x[1][1] }));
  function addPerson(name, color, upto, kana) {
    const p = { id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), name: name.trim().slice(0, 24), color, upto: upto | 0, kana: kana | 0, set: {}, upd: Date.now() };
    fix.call(null, p); S.people.push(p); fix(p); if (!S.active) S.active = p.id; save(['who:' + p.id]); return p;
  }
  function edit(p, ch) { if (ch.set) { Object.assign(p.set, ch.set); delete ch.set; } Object.assign(p, ch); p.upd = Date.now(); save(['who:' + p.id]); }

  /* ---------- day log: [answers, right, seconds, new cards, stamp] ---------- */
  function day(id, d) { const P = pr(id); d = d || ymd(); return P.days[d] || [0, 0, 0, 0, 0]; }
  function log(ok, sec, fresh) {
    const P = pr(), d = ymd(), x = P.days[d] || (P.days[d] = [0, 0, 0, 0, 0]);
    x[0]++; if (ok) x[1]++; x[2] += Math.min(60, Math.max(1, Math.round(sec || 5))); if (fresh) x[3]++;
    if (x[0] >= me().set.goal) x[4] = 1;
    save(['log']);
  }
  const stamp = () => { const P = pr(), d = ymd(); (P.days[d] || (P.days[d] = [0, 0, 0, 0, 0]))[4] = 1; save(['log']); };
  function streak(id) {
    const P = pr(id); let n = 0; const d = new Date();
    if (!(P.days[ymd(d)] || [])[4]) d.setDate(d.getDate() - 1);
    while ((P.days[ymd(d)] || [])[4]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  /* ---------- spaced repetition: card = [box, due day, reps, lapses, last time] ---------- */
  function grade(id, ok, sec, o) {
    o = o || {};
    const P = pr(), t = dayNo(), isNew = !P.cards[id], c = P.cards[id] || [0, t, 0, 0, 0];
    if (ok) {
      if (isNew && o.known) c[0] = 3; else if (isNew || c[1] <= t) c[0] = Math.min(6, c[0] + 1);
      if (isNew || c[1] <= t) c[1] = t + GAP[c[0]] + (c[0] > 2 ? Math.floor(Math.random() * 3) : 0);
    } else { c[3]++; c[0] = c[0] >= 4 ? 2 : c[0] >= 2 ? 1 : 0; c[1] = t + 1; }
    c[2]++; c[4] = Date.now(); P.cards[id] = c;
    log(ok, sec, isNew && !o.known); FN.Sync.dirty([part(id)]); lift();
  }
  const part = id => { const k = id[0]; return k === 'v' ? (+id.split(':')[1] <= 25 ? 'v1' : 'v2') : (k === 'h' || k === 'k') ? 'k' : k; };
  /* once every item of the next lesson has been met, it counts as studied */
  function lift() {
    const p = me(), P = pr();
    while (p.upto < 50 && FN.BYL[p.upto + 1] && (p.kana > 0 || FN.KANAIDS.every(i => P.cards[i])) && FN.BYL[p.upto + 1].every(i => P.cards[i])) edit(p, { upto: p.upto + 1 });
  }
  const strength = (id, pid) => { const c = pr(pid).cards[id]; return c ? c[0] : -1; };
  /* the parts of a lesson and how far each has come (0..1) */
  const CR = [.25, .6, .8, 1, 1, 1, 1], PW = { v: .28, c: .08, g: .18, p: .08, f: .1, d: .04, r: .04, m: .2 };
  function parts(n, pid) {
    const ids = FN.BYL[n] || [], L = (pr(pid).les || {})[n] || {}, o = [];
    const deck = (k, t, tab) => { const x = ids.filter(i => i[0] === k); if (!x.length) return; let v = 0, met = 0; x.forEach(i => { const b = strength(i, pid); if (b >= 0) v += CR[b]; if (b >= 1) met++; }); o.push({ k, t, tab, v: v / x.length, s: met + '/' + x.length }); };
    deck('v', 'शब्द', 'v'); if (FN.picsOf(n).length > 3) o.push({ k: 'p', t: 'चित्र खेल', tab: 'v', v: Math.min(1, (L.p || 0) / 90), s: L.p ? L.p + '%' : '—' }); deck('c', 'कांजी', 'v'); deck('g', 'व्याकरण', 'g');
    o.push({ k: 'f', t: 'वाक्यांश', tab: 'f', v: Math.min(1, (L.f || 0) / 90), s: L.f ? L.f + '%' : '—' }, { k: 'd', t: 'संवाद', tab: 'd', v: L.d ? 1 : 0, s: L.d ? 'सुना' : '—' }, { k: 'r', t: 'पढ़ना', tab: 'r', v: Math.min(1, (L.r || 0) / 90), s: L.r ? L.r + '%' : '—' });
    const M = [1, 2, 3].map(i => L['m' + i] || 0); o.push({ k: 'm', t: 'मॉक टेस्ट', tab: 'm', v: M.reduce((a, b) => a + Math.min(1, b / FN.PASS), 0) / 3, s: M.filter(x => x >= FN.PASS).length + '/3' }); return o;
  }
  FN.PASS = 80;
  function lessonPct(n, pid) { const p = parts(n, pid); let a = 0, w = 0; p.forEach(x => { a += x.v * PW[x.k]; w += PW[x.k]; }); return w ? a / w : 0; }
  function weak(pid, n) {
    const C = pr(pid).cards;
    return Object.keys(C).filter(i => FN.REG[i] && C[i][3] > 0 && C[i][0] < 4).sort((a, b) => (C[b][3] * 3 - C[b][0]) - (C[a][3] * 3 - C[a][0]) || C[b][4] - C[a][4]).slice(0, n || 40);
  }

  /* ---------- what to do today ---------- */
  function plan(extra) {
    const p = me(), P = pr(), t = dayNo(), did = day()[0], goal = p.set.goal;
    const left = extra ? Math.max(10, Math.round(goal / 2)) : Math.max(goal - did, 0) || Math.max(10, Math.round(goal / 2));
    const un = i => !P.cards[i];
    let due = Object.keys(P.cards).filter(i => FN.REG[i] && P.cards[i][1] <= t && P.cards[i][4] < Date.now() - 36e5 / 6).sort((a, b) => P.cards[a][0] - P.cards[b][0] || P.cards[a][1] - P.cards[b][1]);
    const dueAll = due.length;
    let fresh = [];
    if (p.kana === 0) fresh = FN.KANAIDS.filter(un);
    for (let n = p.upto + 1; n <= 50 && fresh.length < p.set.fresh; n++) fresh = fresh.concat((FN.TEACH[n] || []).filter(un));
    /* when repeats are waiting, take in fewer new things, so that revision never piles up */
    const press = dueAll / Math.max(8, goal * .6), ease = press > 3 ? 0 : press > 2 ? .2 : press > 1.3 ? .5 : 1;
    const newToday = Math.max(0, Math.ceil(p.set.fresh * ease) - (extra ? 0 : day()[3]));
    fresh = fresh.slice(0, Math.min(newToday, Math.ceil(left / 3) + 1));
    let near = [], far = [];
    if (p.kana === 1) far = FN.KANAIDS.filter(un);
    for (let n = 1; n <= p.upto; n++) (n > p.upto - 5 ? near : far).push(...(FN.BYL[n] || []).filter(un));
    near = FN.shuffle(near); far = FN.shuffle(far);
    const room = Math.max(0, left - fresh.length), revMin = near.length + far.length ? Math.ceil(room * .35 * Math.max(.15, ease)) : 0;
    due = due.slice(0, Math.max(0, room - revMin));
    const rev = [], need = room - due.length;
    while (rev.length < need && (near.length || far.length)) { const a = (rev.length % 2 && far.length) || !near.length ? far : near; rev.push(a.pop()); }
    if (due.length + rev.length + fresh.length < Math.min(left, 8)) {
      const have = new Set([...due, ...rev, ...fresh]);
      due.push(...Object.keys(P.cards).filter(i => FN.REG[i] && !have.has(i)).sort((a, b) => P.cards[a][0] - P.cards[b][0] || P.cards[a][4] - P.cards[b][4]).slice(0, 12 - due.length - rev.length - fresh.length));
    }
    return { due, rev, fresh, dueAll, total: due.length + rev.length + fresh.length, did, goal };
  }

  /* ---------- merging two copies of the same progress ---------- */
  function mergeProg(a, b) {
    let ch = false;
    for (const i in b.cards || {}) { const x = a.cards[i], y = b.cards[i]; if (Array.isArray(y) && (!x || y[4] > x[4])) { a.cards[i] = y.slice(); ch = true; } }
    for (const d in b.days || {}) { const x = a.days[d] || (a.days[d] = [0, 0, 0, 0, 0]); (b.days[d] || []).forEach((v, k) => { if (v > (x[k] || 0)) { x[k] = v; ch = true; } }); }
    a.les = a.les || {}; a.fav = a.fav || {};
    for (const k in b.les || {}) { const x = a.les[k] || (a.les[k] = {}); for (const f in b.les[k]) if (!(x[f] >= b.les[k][f])) { x[f] = b.les[k][f]; ch = true; } }
    for (const k in b.fav || {}) { const y = b.fav[k]; if (Array.isArray(y) && Math.abs(y[0]) > Math.abs((a.fav[k] || [0])[0])) { a.fav[k] = y.slice(); ch = true; } }
    const have = new Set(a.tests.map(t => t.t)); (b.tests || []).forEach(t => { if (t && !have.has(t.t)) { a.tests.push(t); ch = true; } });
    if (ch) { a.tests.sort((x, y) => x.t - y.t); a.tests = a.tests.slice(-120); }
    return ch;
  }
  function mergePerson(q) {
    if (!q || typeof q.id !== 'string') return false;
    const p = S.people.find(x => x.id === q.id);
    if (!p) { S.people.push(q); fix(q); return true; }
    if ((q.upd || 0) > (p.upd || 0)) { Object.assign(p, q); fix(p); return true; }
    if ((q.upto || 0) > p.upto) { p.upto = q.upto; return true; }
    return false;
  }
  /* the same name set up separately on two devices becomes one person */
  const nm = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  function fold(from, to) {
    if (from === to || !S.prog[from]) return; mergeProg(pr(to), S.prog[from]); delete S.prog[from];
    const a = S.people.find(p => p.id === from), b = S.people.find(p => p.id === to); if (a && b) b.upto = Math.max(b.upto, a.upto);
    S.people = S.people.filter(p => p.id !== from); S.duels.forEach(d => d.p.forEach(x => { if (x.id === from) x.id = to; })); if (S.active === from) S.active = to;
  }
  const backup = () => JSON.stringify({ app: 'futari-nihongo', v: 1, at: new Date().toISOString(), people: S.people, prog: S.prog, duels: S.duels });
  function restore(txt) {
    const b = JSON.parse(txt); if (b.app !== 'futari-nihongo') throw new Error('not a backup');
    let n = 0; const mine = people().map(p => [p.id, nm(p.name)]);
    const have = new Set(S.duels.map(d => d.t)); (b.duels || []).forEach(d => { if (!have.has(d.t)) S.duels.push(d); });
    (b.people || []).forEach(q => { mergePerson(q); if (b.prog && b.prog[q.id]) mergeProg(pr(q.id), b.prog[q.id]); if (!q.del) n++; const t = mine.find(m => m[1] === nm(q.name) && m[0] !== q.id); if (t && !mine.some(m => m[0] === q.id)) fold(q.id, t[0]); });
    if (!S.active && people()[0]) S.active = people()[0].id;
    save(['all']); return n;
  }

  /* ---------- shared saving (only inside a Claude artifact) ----------
     One document per person ("people/<id>"), one per kind of progress ("progress/<id>-<part>").
     Copies are merged card by card, newest first, and only what the shared copy lacks is written. */
  const Sync = (function () {
    let db = null, state = 'local', q = new Set(), t = 0, busy = false, ready = null, mine = null, hint = Promise.resolve(null); const subs = [], srv = {};
    const set = s => { if (s === state) return; state = s; subs.forEach(f => f(s)); }, copy = x => JSON.parse(JSON.stringify(x));
    const PARTS = ['log', 'k', 'c', 'v1', 'v2', 'g'], wait = ms => { clearTimeout(t); t = setTimeout(flush, ms); };
    const slice = (pid, x) => { const P = pr(pid); if (x === 'log') return { days: P.days, tests: P.tests, les: P.les || {}, fav: P.fav || {} }; const o = {}; for (const i in P.cards) if (part(i) === x) o[i] = P.cards[i]; return { cards: o }; };
    /* does this device know something the shared copy does not? */
    function ahead(x) {
      if (x === 'duels') { const h = new Set(((srv['people/duels'] || {}).list || []).map(z => z.t)); return S.duels.some(z => !h.has(z.t)); }
      if (x.startsWith('who:')) { const p = S.people.find(y => y.id === x.slice(4)), s = srv['people/' + x.slice(4)]; return !!p && (!s || (s.upd || 0) < p.upd || (s.upto || 0) < p.upto); }
      const [k, pid] = x.split('@'), s = srv['progress/' + pid + '-' + k] || {}, m = slice(pid, k);
      if (k !== 'log') return Object.keys(m.cards).some(i => !(s.cards || {})[i] || s.cards[i][4] < m.cards[i][4]);
      const D = s.days || {}, T = new Set((s.tests || []).map(z => z.t)), LS = s.les || {}, FV = s.fav || {};
      if (Object.keys(m.les).some(a => Object.keys(m.les[a]).some(f => !(((LS[a] || {})[f]) >= m.les[a][f]))) || Object.keys(m.fav).some(a => Math.abs(m.fav[a][0]) > Math.abs((FV[a] || [0])[0]))) return true;
      return Object.keys(m.days).some(d => !D[d] || m.days[d].some((v, i) => v > (D[d][i] || 0))) || m.tests.some(z => !T.has(z.t));
    }
    const all = () => ['duels'].concat(...S.people.map(p => ['who:' + p.id].concat(p.del ? [] : PARTS.map(k => k + '@' + p.id))));
    function push() { if (!db || state === 'readonly') return; all().forEach(x => { if (ahead(x)) q.add(x); }); if (q.size) wait(2500 + Math.random() * 2500); }
    function dirty(list) {
      if (!db || state === 'readonly') return; const id = (me() || {}).id;
      list.forEach(x => (x === 'all' ? all() : [x === 'duels' || x.startsWith('who:') ? x : x + '@' + id]).forEach(y => q.add(y))); wait(5000);
    }
    async function flush() {
      if (!db || busy || !q.size || state === 'readonly') return; busy = true; const list = [...q]; q.clear();
      for (let i = 0; i < list.length; i++) {
        const x = list[i]; if (!ahead(x)) continue; let path, data;
        if (x === 'duels') { path = 'people/duels'; data = { kind: 'duels', list: S.duels.slice(-60) }; }
        else if (x.startsWith('who:')) { path = 'people/' + x.slice(4); data = S.people.find(y => y.id === x.slice(4)); }
        else { const [k, pid] = x.split('@'); path = 'progress/' + pid + '-' + k; data = Object.assign({ pid, part: k }, slice(pid, k)); }
        data = copy(data);
        try { await db.doc(path).set(data); srv[path] = data; set('shared'); }
        catch (e) { if (e && e.code === 'invalid_argument') { set('readonly'); break; } list.slice(i).forEach(y => q.add(y)); set('waiting'); break; }
      }
      busy = false; if (q.size && state !== 'readonly') wait(15000);
    }
    function take(doc, isPeople) {
      if (!doc.exists) return false; const d = copy(doc.data() || {}); srv[(isPeople ? 'people/' : 'progress/') + doc.id] = d;
      if (isPeople) { if (d.kind === 'duels') { const h = new Set(S.duels.map(z => z.t)); let c = false; (d.list || []).forEach(z => { if (z && !h.has(z.t)) { S.duels.push(z); c = true; } }); return c; } return mergePerson(d); }
      return typeof d.pid === 'string' && mergeProg(pr(d.pid), { cards: d.cards || {}, days: d.days || {}, tests: d.tests || [], les: d.les || {}, fav: d.fav || {} });
    }
    /* set up here before the shared copy arrived, under a name that is already in it: same person */
    function settle() { const there = S.people.filter(p => srv['people/' + p.id] && !p.del); S.people.filter(p => !srv['people/' + p.id]).forEach(p => { const x = there.find(y => nm(y.name) === nm(p.name)); if (x) fold(p.id, x.id); }); put(); push(); }
    /* which of the two uses this account: kept in the viewer's private corner */
    async function whoami(id) { if (!mine) return null; try { if (id) { await mine.set({ active: id }); return id; } const s = await mine.get(); return s.exists ? (s.data() || {}).active || null : null; } catch (e) { return null; } }
    function start(onChange) {
      if (!window.claude || !window.claude.use) return Promise.resolve(false);
      return ready || (ready = (async () => {
        try { db = await window.claude.use('db'); } catch (e) { db = null; }
        if (!db) return false;
        hint = window.claude.use('user').then(u => u && u.id()).then(id => { if (!id) return null; mine = db.doc('data/users/' + id + '/prefs'); return S.active ? whoami(S.active) : whoami(); }).catch(() => null);
        return new Promise(res => {
          let left = 2; const lim = setTimeout(() => res(false), 10000);
          ['people', 'progress'].forEach(col => {
            let first = true; const fail = () => { clearTimeout(lim); res(false); };
            try {
              db.collection(col).onSnapshot(sn => {
                let ch = false, own = false; sn.docs.forEach(d => { if (d.metadata.hasPendingWrites) own = true; else ch = take(d, col === 'people') || ch; });
                if (ch) put();
                if (first && !sn.metadata.fromCache) { first = false; if (--left === 0) { clearTimeout(lim); set('shared'); settle(); res(true); } }
                else if (!left && !own) push();
                if (ch && !left && onChange) onChange();
              }, fail);
            } catch (e) { fail(); }
          });
        });
      })());
    }
    addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
    return { start, dirty, flush, whoami, ahead, get hint() { return hint; }, get state() { return state; }, on: f => subs.push(f) };
  })();

  Object.assign(FN, { COLORS, GAP, load, save, put, people, me, pr, addPerson, edit, day, log, stamp, streak, grade, strength, parts, lessonPct, mark, best, fav, isFav, favs, weak, plan, backup, restore, mergeProg, mergePerson, Sync });
})();
