/* Speaking (text to speech) and listening (speech recognition) with scoring of what was said. */
(function () {
  'use strict';
  const { plain, reading, nk, lev, hira, kata, RUBY, PUNC, num, HOUR, minute, MONTH, mday, CNT } = FN;
  const synth = window.speechSynthesis, SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const FIX = new Set(FN.TTSFIX); let vs = [], seq = 0, cap = null, rec = null;
  const V = FN.Voice = { blocked: false };
  const load = () => { try { vs = synth ? synth.getVoices() : []; } catch (e) { vs = []; } if (V.onvoices) V.onvoices(); };
  load(); if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', load);
  const rank = v => (/natural|online/i.test(v.name) ? 6 : 0) + (/google/i.test(v.name) ? 4 : 0) + (/nanami|kyoko|o-ren|haruka|sayaka|swara|lekha|madhur|premium|enhanced/i.test(v.name) ? 2 : 0) + (v.localService ? .5 : 0);
  V.list = l => vs.filter(v => v.lang.replace('_', '-').toLowerCase().startsWith(l)).sort((a, b) => rank(b) - rank(a));
  const best = l => { const c = V.list(l), want = l === 'ja' && FN.S && FN.S.ui.voice; return c.find(v => v.name === want) || c[0]; };
  V.ja = () => !!best('ja') || !!cap || (!!synth && !vs.length);
  V.hasJa = () => !!best('ja'); V.known = () => vs.length > 0;
  V.useCap = async t => { try { const l = await (t.languages ? t.languages() : []); if ((l || []).some(x => /^ja/.test(x))) cap = t; } catch (e) { } };
  /* kanji a speech engine tends to misread are handed over as kana */
  function spoken(src) {
    if (/^[ぁ-ゖァ-ヺ][ゃゅょャュョぁぃぅぇぉァィゥェォ]?$/.test(src)) return kata(src === 'を' ? 'お' : src);
    return src.replace(/(\S)／(\S)/g, '$1。$2').replace(RUBY, (m, a, b) => FIX.has(a + '|' + b) ? b : a).replace(/[\^' ]/g, '').replace(/……/g, '。').replace(/[「」]/g, '');
  }
  V.spoken = spoken;
  V.stop = () => { seq++; try { synth && synth.cancel(); } catch (e) { } try { cap && cap.stop(); } catch (e) { } };
  V.say = function (src, o) {
    o = o || {}; const hi = o.lang === 'hi', L = hi ? 'hi' : 'ja', text = hi ? String(src).replace(/\([^)]*\)/g, '') : spoken(src), v = best(L);
    V.stop(); const id = ++seq, rate = o.rate || (hi ? 1 : (FN.me() ? FN.me().set.rate : .85));
    return new Promise(res => {
      if (!v && vs.length || !synth) {
        if (cap && !(hi && !o.must)) return cap.speak(text.slice(0, 1900), { language: L, rate: Math.max(.7, rate) }).then(() => res(true), () => res(false));
        return res(false);
      }
      const ch = text.match(/[^。？！।]+[。？！।]?/g) || [text]; let i = 0;
      const next = () => {
        if (id !== seq) return res(false); if (i >= ch.length) return res(true);
        const u = new SpeechSynthesisUtterance(ch[i++]); u.lang = hi ? 'hi-IN' : 'ja-JP'; if (v) u.voice = v; u.rate = rate; if (o.pitch) u.pitch = o.pitch;
        let done = false; const fin = () => { if (!done) { done = true; clearTimeout(g); next(); } }; const g = setTimeout(fin, 3500 + u.text.length * 420 / rate);
        u.onend = fin; u.onerror = fin; V._u = u; synth.speak(u);
      };
      setTimeout(next, 30);
    });
  };

  /* ---------- listening ---------- */
  const mark = v => { try { v ? localStorage.setItem('futari-mic', v) : localStorage.removeItem('futari-mic'); } catch (e) { } };
  V.justAllowed = () => { let v = 0; try { v = +localStorage.getItem('futari-mic') || 0; } catch (e) { } mark(0); return Date.now() - v < 9e4; };
  V.can = () => !!SR && !V.blocked;
  V.halt = () => { try { rec && rec.abort(); } catch (e) { } rec = null; };
  V.listen = function (o) {
    o = o || {}; V.halt(); V.stop();
    return new Promise((res, rej) => {
      const r = rec = new SR(); let got = null, part = null; r.lang = 'ja-JP'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
      const t = setTimeout(() => { try { r.stop(); } catch (e) { } }, o.max || 10000);
      r.onresult = e => { const R = e.results[e.results.length - 1], al = Array.from({ length: R.length }, (_, i) => R[i].transcript); part = al; if (R.isFinal) got = al; else if (o.part) o.part(al[0]); };
      r.onerror = e => { clearTimeout(t); if (/not-allowed|service-not-allowed|audio-capture/.test(e.error)) V.blocked = true; rej(e.error); };
      r.onend = () => { clearTimeout(t); if (!V.blocked) mark(0); if (rec === r) rec = null; got || part ? res(got || part) : rej('no-speech'); };
      if (window.claude) mark(Date.now());          /* a first yes to the microphone reloads the page there */
      try { r.start(); } catch (e) { clearTimeout(t); rej('start'); }
    });
  };
  /* what the recogniser wrote (kanji, digits) -> kana, helped by the sentence we expect */
  let DICT = null, ONE = null;
  function dict() {
    if (DICT) return; DICT = new Map(); ONE = new Map();
    const eat = s => { s.trim().split(/\s+/).forEach(t => { if (!/\{/.test(t)) return; const a = plain(t).replace(PUNC, ''), b = reading(t).replace(PUNC, ''); if (!DICT.has(a)) DICT.set(a, b); }); let m; RUBY.lastIndex = 0; while ((m = RUBY.exec(s))) { if (m[1].length > 1 && !DICT.has(m[1])) DICT.set(m[1], m[2]); if (m[1].length === 1) { const x = ONE.get(m[1]) || []; if (!x.includes(m[2])) x.push(m[2]); ONE.set(m[1], x); } } };
    FN.WORDS.forEach(w => eat(w.src)); FN.SENT.forEach(s => eat(s.src)); FN.KW.forEach(w => eat(w.src));
    for (const n in FN.L) { const l = FN.L[n]; l.d.l.forEach(x => eat(x[1])); eat(l.r[0]); eat(l.s[0]); eat(l.s[2]); }
    FN.KANJI.forEach(k => { const x = ONE.get(k[0]) || []; (k[3] + ',' + k[4]).split(',').map(s => hira(s.trim().split('-')[0])).filter(Boolean).forEach(r => { if (!x.includes(r)) x.push(r); }); ONE.set(k[0], x); });
  }
  function digits(s) {
    return s.replace(/(\d[\d,]*)(時半|時|分|月|日|人|つ|階|円|歳|才|年|回|枚|台|本|冊|匹)?/g, (m, d, c) => {
      const n = +d.replace(/,/g, ''); if (!c) return num(n);
      if (c === '時') return HOUR[n] || num(n) + 'じ'; if (c === '時半') return (HOUR[n] || num(n) + 'じ') + 'はん'; if (c === '分') return minute(n); if (c === '月') return MONTH[n] || num(n) + 'がつ'; if (c === '日') return mday(n); if (c === '円') return num(n) + 'えん'; if (c === '年') return num(n).replace(/よん$/, 'よ') + 'ねん';
      const k = CNT[c === '才' ? '歳' : c]; return k && k.r[n] || num(n) + (k ? '' : c);
    });
  }
  function heard(t, want) {
    dict(); let s = digits(String(t).normalize('NFKC').replace(PUNC, '')), o = '', i = 0;
    while (i < s.length) {
      const c = s[i]; if (!/[一-鿿々]/.test(c)) { o += c; i++; continue; }
      let hit = false;
      for (let L = Math.min(8, s.length - i); L >= 2; L--) { const w = s.substr(i, L), r = DICT.get(w); if (r) { o += r; i += L; hit = true; break; } }
      if (hit) continue;
      const cand = ONE.get(c) || [c]; o += cand.find(r => want.includes(hira(r))) || cand[0]; i++;
    }
    return nk(o);
  }
  const ease = s => s.replace(/([おこそとのほもよろごぞどぼぽょ])う/g, '$1お').replace(/([えけせてねへめれげぜでべぺ])い/g, '$1え').replace(/わ/g, 'は').replace(/お/g, 'を');
  V.score = function (alts, src) {
    const want = nk(reading(src)), W = ease(want); let b = { pct: -1 };
    (Array.isArray(alts) ? alts : [alts]).forEach(t => {
      const same = plain(src).replace(PUNC, '') === String(t).normalize('NFKC').replace(PUNC, ''), h = same ? want : heard(t, want), H = ease(h), p = same ? 1 : 1 - lev(H, W) / Math.max(H.length, W.length, 1);
      if (p > b.pct) b = { pct: p, text: t, kana: h, H };
    });
    /* which words were missed */
    const T = src.trim().split(/\s+/).filter(x => plain(x).replace(PUNC, '')), a = [...W], h = [...(b.H || '')], D = Array.from({ length: a.length + 1 }, () => new Array(h.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = h.length - 1; j >= 0; j--) D[i][j] = a[i] === h[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
    const hit = new Set(); let i = 0, j = 0; while (i < a.length && j < h.length) { if (a[i] === h[j]) { hit.add(i); i++; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
    let pos = 0; b.words = T.map(t => { const n = [...ease(nk(reading(t)))].length; let k = 0; for (let z = pos; z < pos + n; z++) if (hit.has(z)) k++; pos += n; return { t, ok: !n || k / n >= .75 }; });
    b.pct = Math.max(0, b.pct); const L0 = W.length; b.ok = b.pct >= (L0 <= 4 ? .75 : L0 <= 7 ? .8 : .86); b.near = !b.ok && b.pct >= .55; return b;
  };
})();
