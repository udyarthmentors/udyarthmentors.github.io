/* Futari Nihongo: language engine and small helpers.
   Course text is written as "{漢字|かんじ} の {本|ほん}" with spaces between words.
   Everything (furigana, Devanagari, romaji, speech text) is derived from that one form. */
window.FN = window.FN || {};
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RUBY = /\{([^|{}]+)\|([^{}]+)\}/g;

  /* ---------- kana tables ---------- */
  const ROWS = { '': 'あいうえお', k: 'かきくけこ', g: 'がぎぐげご', s: 'さしすせそ', z: 'ざじずぜぞ', t: 'たちつてと', d: 'だぢづでど', n: 'なにぬねの', h: 'はひふへほ', b: 'ばびぶべぼ', p: 'ぱぴぷぺぽ', m: 'まみむめも', r: 'らりるれろ' };
  const VOW = 'aiueo', KT = {};
  for (const c in ROWS) [...ROWS[c]].forEach((k, i) => { KT[k] = [c, VOW[i]]; });
  Object.assign(KT, { し: ['sh', 'i'], じ: ['j', 'i'], ち: ['ch', 'i'], つ: ['ts', 'u'], ぢ: ['j', 'i'], づ: ['z', 'u'], ふ: ['f', 'u'], や: ['y', 'a'], ゆ: ['y', 'u'], よ: ['y', 'o'], わ: ['w', 'a'], を: ['', 'o'], ゔ: ['v', 'u'] });
  const SY = { ゃ: 'a', ゅ: 'u', ょ: 'o' }, SV = { ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o' };
  const PD = { '。': '।', '、': ',', '？': '?', '！': '!', '「': '"', '」': '"', '・': ' ', '〜': '~', '（': '(', '）': ')', '／': '/', '　': ' ' };
  const PR = Object.assign({}, PD, { '。': '.' });
  const DC = { k: 'क', g: 'ग', s: 'स', sh: 'श', z: 'ज़', j: 'ज', t: 'त', ch: 'च', ts: 'त्स', d: 'द', n: 'न', h: 'ह', f: 'फ़', b: 'ब', p: 'प', m: 'म', y: 'य', r: 'र', w: 'व', v: 'व' };
  const IND = { a: 'आ', i: 'इ', u: 'उ', e: 'ए', o: 'ओ' }, INDL = { a: 'आː', i: 'ई', u: 'ऊ', e: 'एː', o: 'ओː' };
  const MAT = { a: 'ा', i: 'ि', u: 'ु', e: 'े', o: 'ो' }, MATL = { a: 'ाː', i: 'ी', u: 'ू', e: 'ेː', o: 'ोː' };
  const RL = { a: 'ā', i: 'ii', u: 'ū', e: 'ē', o: 'ō' };
  const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const kata = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));

  /* one kana word -> syllables {c,v,long} | {N} | {Q} | {p} */
  function syl(word) {
    const out = [];
    for (const ch of word) {
      if (ch === "'") { out.push({ brk: 1 }); continue; }
      if (ch === 'ー') { out.push({ L: 1 }); continue; }
      const h = hira(ch), prev = out[out.length - 1];
      if (h === 'ん') { out.push({ N: 1 }); continue; }
      if (h === 'っ') { out.push({ Q: 1 }); continue; }
      if (SY[h] && prev && prev.c != null) { if (!/^(sh|ch|j)$/.test(prev.c)) prev.c += 'y'; prev.v = SY[h]; continue; }
      if (SV[h] && prev && prev.c != null) { if (prev.c === '' && prev.v === 'u') prev.c = 'w'; prev.v = SV[h]; continue; }
      if (KT[h]) { out.push({ c: KT[h][0], v: KT[h][1] }); continue; }
      out.push({ p: ch });
    }
    const res = [];
    for (const s of out) {
      const prev = res[res.length - 1];
      if (s.L) { if (prev && prev.v) prev.long = 1; continue; }
      if (prev && prev.v && s.c === '' && !prev.long) {
        if (prev.v === s.v || (prev.v === 'o' && s.v === 'u') || (prev.v === 'e' && s.v === 'i')) { prev.long = 1; continue; }
      }
      res.push(s);
    }
    return res.filter(s => !s.brk);
  }
  const cdev = c => (c.length > 1 && c.endsWith('y')) ? DC[c.slice(0, -1)] + '्य' : DC[c];
  function wdev(word) {
    const ss = syl(word); let o = '';
    ss.forEach((s, i) => {
      const n = ss[i + 1];
      if (s.p) { o += PD[s.p] != null ? PD[s.p] : s.p; return; }
      if (s.N) { o += n && n.c ? (n.c[0] === 'n' ? 'न्' : 'ं') : 'न'; return; }
      if (s.Q) {
        if (n && n.c) { const c = n.c.length > 1 && n.c.endsWith('y') ? n.c.slice(0, -1) : n.c; o += (c === 'ch' || c === 'ts') ? 'त्' : DC[c] + '्'; }
        return;
      }
      o += s.c === '' ? (s.long ? INDL : IND)[s.v] : cdev(s.c) + (s.long ? MATL : MAT)[s.v];
    });
    return o;
  }
  function wrom(word) {
    const ss = syl(word); let o = '';
    ss.forEach((s, i) => {
      const n = ss[i + 1];
      if (s.p) { o += PR[s.p] != null ? PR[s.p] : s.p; return; }
      if (s.N) { o += n && (n.c === '' || n.c === 'y') ? "n'" : 'n'; return; }
      if (s.Q) { if (n && n.c) o += n.c[0] === 'c' ? 't' : n.c[0]; return; }
      o += s.c + (s.long ? RL[s.v] : s.v);
    });
    return o;
  }

  /* ---------- course text ---------- */
  const plain = src => src.replace(RUBY, '$1').replace(/[\^' ]/g, '');
  const PUNC = /[。、？！「」…〜（）／・,.?!()"~\s　]/g;
  /* reading of each word, with は/へ/を particles written as they sound */
  function words(src) {
    return src.trim().split(/\s+/).map(tok => {
      let raw = tok.replace(/\^(.)/g, (m, c) => ({ は: 'わ', へ: 'え', を: 'お' }[c] || c));
      const tail = (raw.match(/[。、？！」）]+$/) || [''])[0];
      let body = raw.slice(0, raw.length - tail.length);
      const lead = (body.match(/^[「（]+/) || [''])[0]; body = body.slice(lead.length);
      if (body === 'は') body = 'わ'; else if (body === 'へ') body = 'え'; else if (body === 'を') body = 'お';
      else if (/[^}]は$|\}は$/.test(body)) body = body.slice(0, -1) + 'わ';
      else if (/.へ$/.test(body)) body = body.slice(0, -1) + 'え';
      return lead + body.replace(RUBY, '$2') + tail;
    });
  }
  const tidy = s => s.replace(/\s+([।.,?!)])/g, '$1').replace(/\s+/g, ' ').trim();
  const ONE = /^[ぁ-ゖァ-ヺ][ゃゅょャュョぁぃぅぇぉァィゥェォ]?$/;   /* a letter on its own: は is ha here, not the particle */
  const dev = src => ONE.test(src) ? wdev(src) : tidy(words(src).map(wdev).join(' '));
  const rom = src => ONE.test(src) ? wrom(src) : tidy(words(src).map(wrom).join(' '));
  /* plain kana reading (orthographic, particles stay は) */
  const reading = src => src.replace(RUBY, '$2').replace(/[\^' ]/g, '');
  const NOBREAK = new Set('は が を に で へ と も の か ね よ です や から まで より だ な し ほど だけ しか でした'.split(' '));
  const DV = /[ऀ-ॿ]/;
  function ruby(src, o) {
    o = o || {};
    const toks = src.trim().split(/\s+/);
    return toks.map((t, i) => {
      const clean = t.replace(/\^/g, '').replace(/'/g, '');
      let h = '', last = 0; RUBY.lastIndex = 0; let m;
      while ((m = RUBY.exec(clean))) {
        h += esc(clean.slice(last, m.index));
        h += '<ruby>' + esc(m[1]) + '<rt>' + esc(m[2]) + '</rt></ruby>'; last = m.index + m[0].length;
      }
      h += esc(clean.slice(last));
      h = h.replace(/＿/g, '<span class="blank" aria-label="ख़ाली जगह"></span>');
      const bare = clean.replace(PUNC, '');
      const gap = o.sp || (DV.test(clean) && (DV.test(toks[i - 1] || '') || clean[0] === '(')) ? ' ' : NOBREAK.has(bare) || !bare ? '' : '<wbr>';
      return (i ? gap : '') + h;
    }).join('');
  }
  const jp = (src, cls, o) => '<span class="jp' + (cls ? ' ' + cls : '') + '" lang="ja">' + ruby(src, o) + '</span>';
  /* Hindi text (trusted course HTML) with Japanese runs inside it */
  const RUN = /(?:\{[^|{}]+\|[^{}]+\}|[、-ヿ一-鿿！-ﾟ])(?:\s*(?:\{[^|{}]+\|[^{}]+\}|[、-ヿ一-鿿！-ﾟ]))*/g;
  const mix = t => String(t).replace(RUN, m => jp(m));

  /* ---------- comparing answers ---------- */
  const VOF = {}; for (const k in KT) VOF[k] = KT[k][1];
  Object.assign(VOF, { ゃ: 'a', ゅ: 'u', ょ: 'o', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o' });
  const VK = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' };
  const unlong = s => { let o = ''; for (const c of s) o += c === 'ー' ? (VK[VOF[o[o.length - 1]]] || '') : c; return o; };
  const nk = s => unlong(hira(String(s).normalize('NFKC').replace(PUNC, ''))).replace(/を/g, 'お').replace(/づ/g, 'ず').replace(/ぢ/g, 'じ');
  function lev(a, b) {
    a = [...a]; b = [...b]; let p = b.map((_, i) => i + 1); p.unshift(0);
    for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
    return p[b.length];
  }
  /* romaji -> hiragana while typing */
  const R2K = {};
  (function () {
    for (const c in ROWS) [...ROWS[c]].forEach((k, i) => { R2K[c + VOW[i]] = k; });
    Object.assign(R2K, { shi: 'し', chi: 'ち', tsu: 'つ', fu: 'ふ', ji: 'じ', ya: 'や', yu: 'ゆ', yo: 'よ', wa: 'わ', wo: 'を', si: 'し', ti: 'ち', tu: 'つ', hu: 'ふ', zi: 'じ', '-': 'ー', fa: 'ふぁ', fi: 'ふぃ', fe: 'ふぇ', fo: 'ふぉ', she: 'しぇ', che: 'ちぇ', je: 'じぇ', thi: 'てぃ', dhi: 'でぃ', va: 'ゔぁ', vi: 'ゔぃ', vu: 'ゔ', ve: 'ゔぇ', vo: 'ゔぉ', la: 'ら', li: 'り', lu: 'る', le: 'れ', lo: 'ろ' });
    const y = { k: 'き', g: 'ぎ', n: 'に', h: 'ひ', b: 'び', p: 'ぴ', m: 'み', r: 'り' };
    for (const c in y) [['a', 'ゃ'], ['u', 'ゅ'], ['o', 'ょ']].forEach(([v, s]) => { R2K[c + 'y' + v] = y[c] + s; });
    [['sh', 'し'], ['ch', 'ち'], ['j', 'じ'], ['sy', 'し'], ['ty', 'ち'], ['zy', 'じ'], ['jy', 'じ'], ['cy', 'ち']].forEach(([c, k]) => [['a', 'ゃ'], ['u', 'ゅ'], ['o', 'ょ']].forEach(([v, s]) => { R2K[c + v] = k + s; }));
  })();
  function toKana(s, live) {
    let o = '', i = 0; s = s.toLowerCase().replace(/ā/g, 'aa').replace(/ī/g, 'ii').replace(/ū/g, 'uu').replace(/ē/g, 'ei').replace(/ō/g, 'ou');
    while (i < s.length) {
      const c = s[i];
      if (!/[a-z\-']/.test(c)) { o += c; i++; continue; }
      if (c === "'") { i++; continue; }
      if (c === 'n' && s[i + 1] === "'") { o += 'ん'; i += 2; continue; }
      if (c === 'n' && s[i + 1] === 'n' && !/[aiueoy]/.test(s[i + 2] || '')) { o += 'ん'; i += 2; continue; }
      if (c === 'n' && s[i + 1] && !/[aiueoy]/.test(s[i + 1])) { o += 'ん'; i++; continue; }
      if (c === 'm' && /[bpm]/.test(s[i + 1] || '') && !/[aiueoy]/.test(s[i + 1])) { o += 'ん'; i++; continue; }
      if (c === s[i + 1] && /[kstpgdbzjcfhr]/.test(c)) { o += 'っ'; i++; continue; }
      if (c === 't' && s.substr(i + 1, 2) === 'ch') { o += 'っ'; i++; continue; }
      let hit = false;
      for (let L = 4; L >= 1; L--) { const k = R2K[s.substr(i, L)]; if (k && s.substr(i, L).length === L) { o += k; i += L; hit = true; break; } }
      if (hit) continue;
      if (!live && c === 'n') { o += 'ん'; i++; continue; }
      o += c; i++;
    }
    return o;
  }
  /* Devanagari typed by the learner, folded so that spelling habits don't matter */
  function fold(d) {
    let s = String(d).normalize('NFC').replace(/[ः़ː:]/g, '').replace(/क़/g, 'क').replace(/ज़/g, 'ज').replace(/फ़/g, 'फ').replace(/ख़/g, 'ख').replace(/ग़/g, 'ग').replace(PUNC, '').replace(/[।\-]/g, '');
    s = s.replace(/ँ/g, 'ं').replace(/[नमणञङ]्(?=[क-ह])/g, 'ं').replace(/[नम]्$/g, 'न').replace(/ं$/g, 'न');
    s = s.replace(/ी/g, 'ि').replace(/ू/g, 'ु').replace(/ै/g, 'े').replace(/ौ/g, 'ो').replace(/ई/g, 'इ').replace(/ऊ/g, 'उ').replace(/ऐ/g, 'ए').replace(/औ/g, 'ओ').replace(/आ/g, 'अ').replace(/ा/g, '');
    s = s.replace(/ोउ|ोओ|ोु/g, 'ो').replace(/ेइ|ेए/g, 'े').replace(/ुउ/g, 'ु').replace(/िइ/g, 'ि').replace(/्व/g, 'व').replace(/षि/g, 'शि').replace(/ष/g, 'श').replace(/छ/g, 'च').replace(/थ/g, 'त').replace(/ध/g, 'द').replace(/ट/g, 'त').replace(/ड/g, 'द');
    return s.replace(/([क-ह])अ/g, '$1');
  }
  /* typed answer in kana, romaji, kanji or Devanagari -> 2 exact, 1 near, 0 no */
  function checkTyped(input, srcs) {
    input = String(input || '').trim(); if (!input) return 0;
    let best = 0;
    for (const src of srcs) {
      const forms = [reading(src), plain(src)];
      if (/[ऀ-ॿ]/.test(input)) {
        const a = fold(input), b = fold(dev(src).replace(/\s/g, ''));
        if (a === b) return 2;
        if (b.length > 4 && lev(a, b) <= 1) best = Math.max(best, 1);
        continue;
      }
      const a = nk(toKana(input));
      for (const f of forms) {
        const b = nk(f), b2 = b.replace(/な$/, '');
        if (a === b || (/な$/.test(f) && a === b2)) return 2;
        if (b.length > 3 && lev(a, b) === 1) best = Math.max(best, 1);
      }
      const fl = x => x.replace(/([おこそとのほもよろごぞどぼぽょ])う/g, '$1お').replace(/([えけせてねへめれげぜでべぺ])い/g, '$1え');
      if (fl(a) === fl(nk(forms[0]))) best = Math.max(best, 1);
    }
    return best;
  }

  /* ---------- numbers, time, dates, counters ---------- */
  const DG = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
  function num(n) {
    if (n === 0) return 'ゼロ';
    let o = '';
    const man = Math.floor(n / 10000); if (man) { o += num(man) + 'まん'; n %= 10000; }
    const sen = Math.floor(n / 1000); if (sen) { o += sen === 1 ? 'せん' : sen === 3 ? 'さんぜん' : sen === 8 ? 'はっせん' : DG[sen] + 'せん'; n %= 1000; }
    const hy = Math.floor(n / 100); if (hy) { o += hy === 1 ? 'ひゃく' : hy === 3 ? 'さんびゃく' : hy === 6 ? 'ろっぴゃく' : hy === 8 ? 'はっぴゃく' : DG[hy] + 'ひゃく'; n %= 100; }
    const ju = Math.floor(n / 10); if (ju) { o += (ju === 1 ? '' : DG[ju]) + 'じゅう'; n %= 10; }
    return o + DG[n];
  }
  const HOUR = [, 'いちじ', 'にじ', 'さんじ', 'よじ', 'ごじ', 'ろくじ', 'しちじ', 'はちじ', 'くじ', 'じゅうじ', 'じゅういちじ', 'じゅうにじ'];
  function minute(m) {
    const t = Math.floor(m / 10), u = m % 10, T = t ? (t === 1 ? '' : DG[t]) + 'じゅう' : '';
    if (!u) return (t === 1 ? '' : DG[t]) + 'じゅっぷん';
    return T + [, 'いっぷん', 'にふん', 'さんぷん', 'よんぷん', 'ごふん', 'ろっぷん', 'ななふん', 'はっぷん', 'きゅうふん'][u];
  }
  const MONTH = [, 'いちがつ', 'にがつ', 'さんがつ', 'しがつ', 'ごがつ', 'ろくがつ', 'しちがつ', 'はちがつ', 'くがつ', 'じゅうがつ', 'じゅういちがつ', 'じゅうにがつ'];
  const DAY = [, 'ついたち', 'ふつか', 'みっか', 'よっか', 'いつか', 'むいか', 'なのか', 'ようか', 'ここのか', 'とおか'];
  const mday = d => d <= 10 ? DAY[d] : d === 14 ? 'じゅうよっか' : d === 20 ? 'はつか' : d === 24 ? 'にじゅうよっか' : num(d).replace(/なな$/, 'しち').replace(/きゅう$/, 'く') + 'にち';
  const CNT = {
    つ: { hi: 'चीज़ें', k: 'つ', r: [, 'ひとつ', 'ふたつ', 'みっつ', 'よっつ', 'いつつ', 'むっつ', 'ななつ', 'やっつ', 'ここのつ', 'とお'] },
    人: { hi: 'लोग', k: '人', r: [, 'ひとり', 'ふたり', 'さんにん', 'よにん', 'ごにん', 'ろくにん', 'しちにん', 'はちにん', 'きゅうにん', 'じゅうにん'] },
    枚: { hi: 'काग़ज़, शर्ट', k: '枚', r: [, 'いちまい', 'にまい', 'さんまい', 'よんまい', 'ごまい', 'ろくまい', 'ななまい', 'はちまい', 'きゅうまい', 'じゅうまい'] },
    台: { hi: 'गाड़ियाँ, मशीनें', k: '台', r: [, 'いちだい', 'にだい', 'さんだい', 'よんだい', 'ごだい', 'ろくだい', 'ななだい', 'はちだい', 'きゅうだい', 'じゅうだい'] },
    本: { hi: 'पेंसिलें, बोतलें', k: '本', r: [, 'いっぽん', 'にほん', 'さんぼん', 'よんほん', 'ごほん', 'ろっぽん', 'ななほん', 'はっぽん', 'きゅうほん', 'じゅっぽん'] },
    冊: { hi: 'किताबें', k: '冊', r: [, 'いっさつ', 'にさつ', 'さんさつ', 'よんさつ', 'ごさつ', 'ろくさつ', 'ななさつ', 'はっさつ', 'きゅうさつ', 'じゅっさつ'] },
    回: { hi: 'बार', k: '回', r: [, 'いっかい', 'にかい', 'さんかい', 'よんかい', 'ごかい', 'ろっかい', 'ななかい', 'はっかい', 'きゅうかい', 'じゅっかい'] },
    階: { hi: 'मंज़िल', k: '階', r: [, 'いっかい', 'にかい', 'さんがい', 'よんかい', 'ごかい', 'ろっかい', 'ななかい', 'はっかい', 'きゅうかい', 'じゅっかい'] },
    歳: { hi: 'साल (उम्र)', k: '歳', r: [, 'いっさい', 'にさい', 'さんさい', 'よんさい', 'ごさい', 'ろくさい', 'ななさい', 'はっさい', 'きゅうさい', 'じゅっさい'] },
    匹: { hi: 'छोटे जानवर', k: '匹', r: [, 'いっぴき', 'にひき', 'さんびき', 'よんひき', 'ごひき', 'ろっぴき', 'ななひき', 'はっぴき', 'きゅうひき', 'じゅっぴき'] }
  };

  /* ---------- verb forms ---------- */
  const G1 = { う: 'わいえお', く: 'かきけこ', ぐ: 'がぎげご', す: 'さしせそ', つ: 'たちてと', ぬ: 'なにねの', ぶ: 'ばびべぼ', む: 'まみめも', る: 'らりれろ' };
  const TE = { う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して' };
  const FORMS = [
    ['masu', 'ます-रूप', 'विनम्र: करता हूँ', 4], ['nai', 'ない-रूप', 'नहीं करता', 17], ['jisho', 'शब्दकोश-रूप', 'मूल रूप', 18], ['te', 'て-रूप', 'करके', 14], ['ta', 'た-रूप', 'किया', 19],
    ['tai', 'たい-रूप', 'करना चाहता हूँ', 13], ['kano', 'संभाव्य', 'कर सकता हूँ', 27], ['iko', 'इच्छा-सूचक', 'चलो करें', 31], ['meirei', 'आदेश', 'करो!', 33], ['kinshi', 'निषेध', 'मत करो!', 33], ['ba', 'ば-रूप', 'अगर करे', 35], ['uke', 'कर्मवाच्य', 'किया जाना', 37], ['shieki', 'प्रेरणार्थक', 'करवाना', 48]
  ];
  function conj(src, g, f) {
    const tail = src[src.length - 1], st = src.slice(0, -1);
    if (g === 3) {
      if (src.endsWith('する')) {
        const b = src.slice(0, -2), t = { masu: 'します', nai: 'しない', jisho: 'する', te: 'して', ta: 'した', tai: 'したい', kano: 'できる', iko: 'しよう', meirei: 'しろ', kinshi: 'するな', ba: 'すれば', uke: 'される', shieki: 'させる' };
        return b + t[f];
      }
      const b = src.replace(/\{来\|く\}る$/, ''), t = { masu: ['き', 'ます'], nai: ['こ', 'ない'], jisho: ['く', 'る'], te: ['き', 'て'], ta: ['き', 'た'], tai: ['き', 'たい'], kano: ['こ', 'られる'], iko: ['こ', 'よう'], meirei: ['こ', 'い'], kinshi: ['く', 'るな'], ba: ['く', 'れば'], uke: ['こ', 'られる'], shieki: ['こ', 'させる'] }[f];
      return b + '{来|' + t[0] + '}' + t[1];
    }
    if (g === 2) return st + { masu: 'ます', nai: 'ない', jisho: 'る', te: 'て', ta: 'た', tai: 'たい', kano: 'られる', iko: 'よう', meirei: 'ろ', kinshi: 'るな', ba: 'れば', uke: 'られる', shieki: 'させる' }[f];
    const [a, i, e, o] = [...G1[tail]];
    const te = /\{行\|い\}く$/.test(src) ? 'って' : TE[tail];
    return st + { masu: i + 'ます', nai: a + 'ない', jisho: tail, te, ta: te.replace('て', 'た').replace('で', 'だ'), tai: i + 'たい', kano: e + 'る', iko: o + 'う', meirei: e, kinshi: tail + 'な', ba: e + 'ば', uke: a + 'れる', shieki: a + 'せる' }[f];
  }

  /* ---------- misc ---------- */
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const uniq = a => [...new Set(a)];
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const dayNo = d => { d = d || new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  const MON = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];

  Object.assign(FN, { $, $$, esc, RUBY, hira, kata, syl, wdev, wrom, words, dev, rom, reading, plain, ruby, jp, mix, nk, lev, toKana, fold, checkTyped, num, HOUR, minute, MONTH, mday, CNT, FORMS, conj, shuffle, pick, uniq, ymd, dayNo, MON, pad, PUNC });
})();
