/* Every learnable item (word, kanji, kana, grammar point) as a card, and the questions made from it. */
(function () {
  'use strict';
  const { shuffle, pick, uniq, plain, reading, dev, hira } = FN;
  const REG = {}, BYL = {}, TEACH = {}, KANAIDS = [], KINDS = { v: 'शब्द', c: 'कांजी', h: 'हिरागाना', k: 'काताकाना', g: 'व्याकरण' };
  const add = c => { REG[c.id] = c; return c; };
  const pos = s => { const p = plain(s).replace(/[。？！]/g, ''); return /ます$/.test(p) ? 'v' : /な$/.test(p) && p.length > 2 ? 'na' : /[いしたかなえう]い$/.test(p) || /(さい|きい|るい|くい|つい|つい|まい|ろい|らい)$/.test(p) ? 'i' : 'n'; };
  /* kana */
  const KROW = {};
  ['h', 'k'].forEach(s => ['b', 'd', 'y', 'x'].forEach(g => (FN.KANA[s][g] || []).forEach((row, ri) => row.forEach(([ch, w, hi]) => {
    const c = add({ id: s + ':' + ch, k: s, n: 0, lv: 5, ch, grp: g, row: g + ri, snd: FN.wdev(ch), w, hi }); (KROW[s] = KROW[s] || []).push(c);
    if (g === 'b' || g === 'd') KANAIDS.push(c.id);
  }))));
  const KBY = {}; FN.KANJI.forEach(k => { (KBY[k[2]] = KBY[k[2]] || []).push(k); });
  const WORDS = [], SENT = [];
  for (let n = 1; n <= 50; n++) {
    const l = FN.L[n], lv = n <= 25 ? 5 : 4, vs = [], ks = [], gs = []; if (!l) continue;
    l.v.forEach(([s, hi]) => { const c = add({ id: 'v:' + n + ':' + plain(s), k: 'v', n, lv, src: s, hi, pos: pos(s) }); vs.push(c.id); WORDS.push(c); });
    (KBY[n] || []).forEach(k => { ks.push(add({ id: 'c:' + k[0], k: 'c', n, lv, ch: k[0], on: k[3], kun: k[4], hi: k[5], tip: k[6], ws: k[7] }).id); });
    l.g.forEach((g, i) => { gs.push(add({ id: 'g:' + n + ':' + (i + 1), k: 'g', n, lv, p: g.p, h: g.h, note: g.n, x: g.x, q: g.q }).id); g.x.forEach(x => SENT.push({ n, lv, src: x[0], hi: x[1], g: 'g:' + n + ':' + (i + 1) })); });
    BYL[n] = [...vs, ...ks, ...gs];
    /* teaching order: a few words, then a kanji or a grammar point */
    const t = [], a = vs.slice(), b = []; const m = Math.max(ks.length, gs.length); for (let i = 0; i < m; i++) { if (gs[i]) b.push(gs[i]); if (ks[i]) b.push(ks[i]); }
    const step = Math.max(2, Math.floor(a.length / (b.length + 1))); while (a.length || b.length) { t.push(...a.splice(0, step)); if (b.length) t.push(b.shift()); }
    TEACH[n] = t;
  }
  /* the picture of a word; good = clear enough to ask about */
  const wpic = c => { const p = plain(c.src), s = FN.WPN[c.n + ':' + p] || FN.WP[p]; return s ? s.replace('?', '') : ''; }, good = c => { const p = plain(c.src), s = FN.WPN[c.n + ':' + p] || FN.WP[p]; return !!s && s.slice(-1) !== '?'; };
  const picsOf = n => (BYL[n] || []).filter(i => i[0] === 'v' && good(REG[i]));
  const KW = FN.KANJI.flatMap(k => k[7].map(w => ({ src: w[0], hi: w[1], ch: k[0], lv: k[1] })));

  /* ---------- distractors ---------- */
  const bits = h => h.replace(/\([^)]*\)/g, '').split(/[,;/]/).map(s => s.trim()).filter(Boolean);
  /* words so close in meaning that offering both would be unfair */
  const NEAR = ('車 自動車|出ます 出かけます 出発します|見せます 案内します|どれ どちら どっち|洗います 洗濯します|持って行きます 連れて行きます|持って来ます 連れて来ます|習います 勉強します|直します 修理します|話します 言います|働きます 勤めます|着きます 届きます 到着します|難しい 大変な|おもしろい 楽しい おいしい うまい|楽しい うれしい|すごい すばらしい いい|きれいな かわいい|優しい 親切な|悪い ひどい 嫌な|伝言 お知らせ|書類 資料|係 係員 担当|大会 試合|贈り物 お祝い プレゼント お礼 お土産|火 火事|絶対に 必ず きっと|たぶん もしかしたら 確か どうも|かなり ずいぶん とても たくさん|だいたい ほとんど たいてい 約|すぐ もうすぐ 早く|ちょっと 少し もう少し|でも しかし けど それでも|最初 最初に|一人で 自分で|みんな 皆様 全部 みんなで|食堂 レストラン|説明書 案内書|袋 かばん|知らせます 伝えます 連絡します|片付けます 掃除します しまいます 戻します|生活します 過ごします|戻ります 帰ります 帰って来ます|返します 戻します|見つけます 探します 見つかります|遅れます 遅刻します|誘います 招待します 呼びます|頼みます お願いします|落ちます 転びます 倒れます|行います します やります なさいます いたします|出席します 参加します|休憩します 休みます 早退します|気分がいい 気持ちがいい|気分が悪い 気持ちが悪い|通います 学校に通います 行きます|家を建てます 建てます|作ります 建てます').split('|').map(x => new Set(x.split(' ')));
  const close = (a, b) => { const x = plain(a.src), y = plain(b.src); return NEAR.some(g => g.has(x) && g.has(y)); };
  const clash = (a, b) => { const x = bits(a), y = bits(b); return a === b || x.some(q => y.includes(q)); };
  function near(card, pool, ok, n) {
    const c = shuffle(pool.filter(x => x !== card && ok(x))).sort((a, b) => (Math.abs(a.n - card.n) > 6) - (Math.abs(b.n - card.n) > 6)); return c.slice(0, n || 3);
  }
  function others(c, key) {
    const out = [], test = x => !clash(x.hi, c.hi) && !close(x, c) && plain(x.src) !== plain(c.src) && !out.some(o => clash(o.hi, x.hi) || plain(o.src) === plain(x.src));
    for (const pool of [WORDS.filter(x => x.pos === c.pos && x.lv === c.lv), WORDS.filter(x => x.lv === c.lv), WORDS]) { for (const x of near(c, pool, test, 30)) if (out.length < 3 && test(x)) out.push(x); if (out.length >= 3) break; }
    return out;
  }
  /* other words whose pictures cannot be mistaken for this one */
  function otherPics(c) {
    const me = wpic(c), out = [], b = s => s.split(':')[0], ok = x => good(x) && b(wpic(x)) !== b(me) && !clash(x.hi, c.hi) && !close(x, c) && plain(x.src) !== plain(c.src) && !out.some(o => wpic(o) === wpic(x) || clash(o.hi, x.hi) || plain(o.src) === plain(x.src));
    const kin = me[0] === '~' && /^~(day|week|month|year|pos|n|ppl|kin|ko|pl|span|boss|season|freq|dow|cmp|price|body)\b/.test(me);
    const pools = [kin ? WORDS.filter(x => good(x) && b(wpic(x)) === b(me) && wpic(x) !== me) : [], WORDS.filter(x => x.pos === c.pos && x.lv === c.lv && x.n <= c.n + 6), WORDS.filter(x => x.pos === c.pos), WORDS];
    pools.forEach((pool, i) => { for (const x of near(c, pool, y => i === 0 ? !clash(y.hi, c.hi) : ok(y), 40)) if (out.length < 3 && (i === 0 ? !out.some(o => wpic(o) === wpic(x) || clash(o.hi, x.hi)) : ok(x))) out.push(x); });
    return out;
  }
  const VC = { か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ', た: 'だ', ち: 'じ', て: 'で', と: 'ど', は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ' };
  const VR = {}; for (const a in VC) if (!VR[VC[a]]) VR[VC[a]] = a;
  const KNOWN = new Set(); WORDS.forEach(w => KNOWN.add(plain(w.src) + '|' + hira(reading(w.src)))); KW.forEach(w => KNOWN.add(plain(w.src) + '|' + hira(reading(w.src))));
  /* plausible wrong readings, JLPT style: long/short vowels, voicing, small tsu */
  function fakes(src) {
    const r = hira(reading(src)), a = [...r], set = new Set(), put = s => { if (s !== r && s && !/^[んっゃゅょー]/.test(s) && !/っ$|っ[あいうえおなにぬねのまみむめもやゆよらりるれろわん]/.test(s) && !KNOWN.has(plain(src) + '|' + s)) set.add(s); };
    const tail = src.match(/\}([ぁ-ん]*)$/), keep = tail ? tail[1].length : 0, end = a.length - keep;
    for (let i = 0; i < end; i++) {
      const p = a.slice(0, i).join(''), q = a.slice(i + 1).join(''), c = a[i], nx = a[i + 1];
      if (VC[c]) put(p + VC[c] + q); if (VR[c]) put(p + VR[c] + q);
      if (c === 'っ') put(p + q); if (c === 'う' && i && /[おこそとのほもよろごぞどぼぽょゅくすつふゆる]/.test(a[i - 1])) put(p + q);
      if (/[こそとほもよろごどぼょゅ]/.test(c) && nx !== 'う' && i + 1 <= end) put(p + c + 'う' + q);
      if (i && /[かきくけこさしすせそたちつてと]/.test(c) && a[i - 1] !== 'っ' && a[i - 1] !== 'ん') put(p + 'っ' + c + q);
      if (c === 'い' && i && /[えけせてねへめれ]/.test(a[i - 1])) put(p + q);
    }
    let out = shuffle([...set]);
    if (out.length < 3) {
      const ps = pos(src), end2 = r.slice(-2), like = (f) => shuffle(WORDS.filter(w => /\{/.test(w.src) && w.pos === ps && f(w)).map(w => hira(reading(w.src))).filter(x => x !== r && !set.has(x)));
      out = out.concat(like(w => { const x = hira(reading(w.src)); return Math.abs(x.length - r.length) <= 1 && (ps === 'n' || x.slice(-2) === end2); })).concat(like(w => Math.abs(hira(reading(w.src)).length - r.length) <= 1)).concat(like(() => true));
    }
    return uniq(out).slice(0, 3);
  }
  function lookKana(c, n) {
    const same = (FN.KANA[c.k].b.concat(FN.KANA[c.k].d)).flat().map(x => x[0]); let o = [];
    if (c.grp === 'y' || c.grp === 'x') o = shuffle(KROW[c.k].filter(x => x.grp === c.grp && x.ch !== c.ch && x.snd !== c.snd).map(x => x.ch));
    else {
      FN.LOOK.forEach(g => { if (g.includes(c.ch)) o.push(...shuffle([...g].filter(x => x !== c.ch && same.includes(x)))); });
      const row = KROW[c.k].filter(x => x.row === c.row && x.ch !== c.ch).map(x => x.ch); o = o.slice(0, 2).concat(shuffle(row)).concat(shuffle(same.filter(x => x !== c.ch)));
    }
    const seen = new Set([c.snd]); return o.filter(x => { const s = FN.wdev(x); if (seen.has(s)) return false; seen.add(s); return true; }).slice(0, n || 3);
  }
  function kanjiAlt(w) {
    const p = plain(w.src), ks = [...p].filter(x => /[一-鿿]/.test(x)), all = uniqBy(WORDS.filter(x => /\{/.test(x.src)).concat(KW), x => plain(x.src));
    const wp = pos(w.src), score = x => { const q = plain(x.src); return (q.length === p.length ? 2 : 0) + (pos(x.src) === wp ? 4 : 0) + ([...q].some(z => ks.includes(z)) ? 3 : 0) + Math.random(); };
    return all.filter(x => { const q = plain(x.src); return q !== p && Math.abs(q.length - p.length) <= 1 && !clash(x.hi, w.hi) && hira(reading(x.src)) !== hira(reading(w.src)); }).sort((a, b) => score(b) - score(a)).slice(0, 3);
  }
  const uniqBy = (a, f) => { const s = new Set(); return a.filter(x => { const k = f(x); if (s.has(k)) return false; s.add(k); return true; }); };

  /* ---------- questions: plain data, so a test can be saved and resumed ---------- */
  const mc = (o, right, wrong) => { const op = shuffle([right].concat(wrong)); return Object.assign({ t: 'mc', op, a: op.indexOf(right) }, o); };
  const usable = s => { const n = s.src.split(' ').length; return !/→|……|？.*。|[「（]/.test(s.src) && n >= 3 && n <= 10; };
  const okTiles = s => usable(s) && s.src.split(' ').length >= 4;
  const canSay = () => FN.Voice && FN.Voice.ja();
  const mk = {
    'v-jh': c => mc({ id: c.id, sec: 'v', ask: 'इसका मतलब क्या है?', big: c.src, ans: c.src, hi: c.hi, ok: 'hi' }, c.hi, others(c).map(x => x.hi)),
    'v-hj': c => mc({ id: c.id, sec: 'v', ask: 'जापानी में क्या कहेंगे?', hq: c.hi, ans: c.src, hi: c.hi, ok: 'jp' }, c.src, others(c).map(x => x.src)),
    'v-li': c => canSay() ? mc({ id: c.id, sec: 'l', ask: 'सुनिए। क्या मतलब है?', say: c.src, ans: c.src, hi: c.hi, ok: 'hi' }, c.hi, others(c).map(x => x.hi)) : null,
    'v-pj': c => { if (!good(c)) return null; const o = otherPics(c); return mc({ id: c.id, sec: 'v', ask: c.pos === 'v' ? 'चित्र में क्या हो रहा है?' : 'चित्र में क्या है?', pic: wpic(c), ans: c.src, hi: c.hi, ok: 'jp' }, c.src, o.map(x => x.src)); },
    'v-jp': c => { if (!good(c)) return null; const o = otherPics(c), q = mc({ id: c.id, sec: 'v', ask: 'सही चित्र चुनिए', big: c.src, ans: c.src, hi: c.hi, ok: 'pic' }, wpic(c), o.map(wpic)); return q; },
    'v-lp': c => { if (!good(c) || !canSay()) return null; const o = otherPics(c); return mc({ id: c.id, sec: 'l', ask: 'सुनिए और सही चित्र छुइए', say: c.src, ans: c.src, hi: c.hi, ok: 'pic' }, wpic(c), o.map(wpic)); },
    'v-rd': c => /\{/.test(c.src) ? mc({ id: c.id, sec: 'c', ask: 'इसे कैसे पढ़ेंगे?', big: c.src, nofuri: 1, sub: c.hi, ans: c.src, hi: c.hi, ok: 'jp' }, hira(reading(c.src)), fakes(c.src)) : null,
    'v-kj': c => /\{/.test(c.src) ? mc({ id: c.id, sec: 'c', ask: 'कांजी में सही कौन-सा है?', big: hira(reading(c.src)), sub: c.hi, ans: c.src, hi: c.hi, ok: 'jpk' }, c.src, kanjiAlt(c).map(x => x.src)) : null,
    'v-ty': c => reading(c.src).length <= 9 ? { t: 'type', id: c.id, sec: 'v', ask: 'जापानी में लिखिए', hq: c.hi, ans: c.src, hi: c.hi, acc: [c.src] } : null,
    'v-sp': c => ({ t: 'say', id: c.id, sec: 's', ask: 'जापानी में बोलिए', hq: c.hi, ans: c.src, hi: c.hi }),
    'c-mn': c => { const o = near(c, Object.values(REG).filter(x => x.k === 'c' && x.lv === c.lv), x => !clash(x.hi.replace(/;/g, ','), c.hi.replace(/;/g, ',')), 3); return mc({ id: c.id, sec: 'c', ask: 'इस कांजी का मतलब?', big: c.ch, ans: c.ch, hi: c.hi, ok: 'hi' }, c.hi, o.map(x => x.hi)); },
    'c-mk': c => { const o = near(c, Object.values(REG).filter(x => x.k === 'c' && x.lv === c.lv), x => !clash(x.hi.replace(/;/g, ','), c.hi.replace(/;/g, ',')), 3); return mc({ id: c.id, sec: 'c', ask: 'कौन-सी कांजी?', hq: c.hi, ans: c.ch, hi: c.hi, ok: 'jpb' }, c.ch, o.map(x => x.ch)); },
    'c-rd': c => { const w = pick(c.ws); return mc({ id: c.id, sec: 'c', ask: 'इसे कैसे पढ़ेंगे?', big: w[0], nofuri: 1, sub: w[1], ans: w[0], hi: w[1], ok: 'jp' }, hira(reading(w[0])), fakes(w[0])); },
    'c-wr': c => ({ t: 'write', id: c.id, sec: 'w', ask: 'याद से लिखिए', hq: c.hi, sub: c.kun || c.on, ch: c.ch, ans: c.ch, hi: c.hi }),
    'k-ks': c => mc({ id: c.id, sec: 'k', ask: 'यह कौन-सी ध्वनि है?', big: c.ch, ans: c.ch, hi: c.snd, ok: 'hi' }, c.snd, lookKana(c).map(x => FN.wdev(x))),
    'k-sk': c => mc({ id: c.id, sec: 'k', ask: canSay() ? 'सुनिए और अक्षर चुनिए' : 'सही अक्षर चुनिए', hq: canSay() ? undefined : c.snd, hid: c.snd, say: canSay() ? c.ch : undefined, ans: c.ch, hi: c.snd, ok: 'jpb' }, c.ch, lookKana(c).map(x => x)),
    'k-wr': c => c.ch.length === 1 && FN.STROKES[c.ch] ? { t: 'write', id: c.id, sec: 'w', ask: (c.k === 'h' ? 'हिरागाना' : 'काताकाना') + ' में लिखिए', hq: c.snd, ch: c.ch, ans: c.ch, hi: c.snd } : null,
    'k-ty': c => ({ t: 'type', id: c.id, sec: 'k', ask: 'रोमाजी या हिंदी में लिखिए', big: c.ch, ans: c.ch, hi: c.snd, acc: [c.ch], kana: 1 }),
    'g-cl': c => { const q = pick(c.q); return cloze(q, c.id); },
    'g-or': c => { const s = pick(c.x.map(x => ({ src: x[0], hi: x[1] })).filter(okTiles)); return s ? order(s, c.id) : null; },
    'g-li': c => { const s = pick(c.x.map(x => ({ src: x[0], hi: x[1] })).filter(usable)); return s && canSay() ? listen(s, c.id, c.n) : null; },
    'g-hj': c => { const s = pick(c.x.map(x => ({ src: x[0], hi: x[1] })).filter(usable)); if (!s) return null; const o = near({ n: c.n }, SENT, x => x.hi !== s.hi && usable(x) && Math.abs(x.n - c.n) < 8, 3); return mc({ id: c.id, sec: 'g', ask: 'जापानी में सही वाक्य कौन-सा है?', hq: s.hi, ans: s.src, hi: s.hi, ok: 'jps' }, s.src, o.map(x => x.src)); },
    'g-sp': c => { const s = pick(c.x.map(x => ({ src: x[0], hi: x[1] })).filter(usable)); return s ? { t: 'say', id: c.id, sec: 's', ask: 'जापानी में बोलिए', hq: s.hi, ans: s.src, hi: s.hi } : null; }
  };
  function cloze(q, id) { return mc({ id, sec: 'g', ask: 'ख़ाली जगह में क्या आएगा?', line: q[0], ans: q[0].replace(/＿/g, q[1]), hi: q[3], ok: 'jp' }, q[1], q[2]); }
  function order(s, id) { const ts = tiles(s.src); let sh = shuffle(ts.map((_, i) => i)); if (sh.every((x, i) => x === i)) sh = sh.reverse(); return { t: 'order', id, sec: 'g', ask: 'शब्दों को सही क्रम में लगाइए', hq: s.hi, ts, sh, ans: s.src, hi: s.hi }; }
  function listen(s, id, n) { const o = near({ n }, SENT, x => x.hi !== s.hi && Math.abs(x.n - n) < 6 && Math.abs(x.hi.length - s.hi.length) < 22, 3); return mc({ id, sec: 'l', ask: 'सुनिए। क्या मतलब है?', say: s.src, ans: s.src, hi: s.hi, ok: 'hi' }, s.hi, o.map(x => x.hi)); }
  /* which phrase fits? from the situations written for each lesson, and whole sentences from the grammar questions */
  const phrase = (x, spoken) => { const r = x[1] === 'r'; return mc({ id: null, ls: x[0], sec: 'p', ask: r ? 'सही जवाब कौन-सा है?' : 'आप क्या कहेंगे?', pic: x[6], hear: r ? x[2] : undefined, sit: r ? undefined : x[2], say: r && canSay() ? x[2] : undefined, ans: x[3], hi: x[5], ok: 'jps' }, x[3], x[4]); };
  const whole = (q, id) => { const put = s => q[0].replace(/＿/g, s); return mc({ id, sec: 'p', ask: 'इनमें से सही वाक्यांश कौन-सा है?', hq: q[3], ans: put(q[1]), hi: q[3], ok: 'jps' }, put(q[1]), q[2].map(put)); };
  const phrasesOf = n => (FN.PH || []).filter(x => x[0] === n);
  const pairs = cs => ({ t: 'pair', id: null, sec: 'v', ask: 'जोड़े मिलाइए', ps: cs.map(c => ({ id: c.id, src: c.src, hi: c.hi, pic: good(c) ? wpic(c) : '' })), a1: shuffle(cs.map((_, i) => i)), a2: shuffle(cs.map((_, i) => i)), ans: cs[0].src, hi: cs[0].hi });
  const tiles = src => src.replace(/[。、？！]/g, ' ').trim().split(/\s+/);
  const reads = (n, spoken) => FN.L[n].c.map(c => mc({ id: null, sec: spoken ? 'l' : 'r', ask: spoken ? 'सुनकर जवाब दीजिए' : 'पढ़कर जवाब दीजिए', pass: FN.L[n].r[0], passHi: FN.L[n].r[1], spoken: spoken ? 1 : 0, line: c[0], ans: c[1], hi: c[3], ok: 'jp', ls: n }, c[1], c[2]));

  /* order questions: same phrases in another order is fine, as long as the verb stays last */
  const PT = new Set('は が を に へ で と も から まで より や'.split(' ')), FREE = new Set('昨日 今日 明日 毎日 毎朝 毎晩 今 今朝 今晩 先週 来週 今週 先月 来月 今月 去年 今年 来年 よく いつも 時々 もう まだ ちょっと 少し 全部 一緒に'.split(' '));
  function units(ts) { const u = []; let cur = []; ts.forEach((t, i) => { const p = plain(t); cur.push(p); if ((PT.has(p) || FREE.has(p)) && i < ts.length - 1 && !(PT.has(plain(ts[i + 1] || '')))) { u.push(cur.join('')); cur = []; } }); u.push(cur.join('')); return u; }
  function checkOrder(given, ts) {
    const a = given.map(plain).join(''), b = ts.map(plain).join(''); if (a === b) return 2;
    const x = units(given), y = units(ts); if (x.length !== y.length || x[x.length - 1] !== y[y.length - 1]) return 0;
    return x.slice().sort().join('|') === y.slice().sort().join('|') ? 1 : 0;
  }

  /* pick a question type that suits how well the card is known */
  const LADDER = {
    v: [['v-pj', 'v-jh'], ['v-hj', 'v-li', 'v-jp', 'v-lp'], ['v-sp', 'v-rd', 'v-li', 'v-pj', 'v-lp'], ['v-ty', 'v-kj', 'v-sp', 'v-rd', 'v-jp'], ['v-ty', 'v-sp', 'v-li'], ['v-ty', 'v-sp', 'v-kj'], ['v-ty', 'v-sp']],
    c: [['c-mn'], ['c-wr', 'c-rd'], ['c-wr', 'c-mk', 'c-rd'], ['c-wr', 'c-mk'], ['c-wr', 'c-rd'], ['c-wr'], ['c-wr', 'c-rd']],
    h: [['k-ks'], ['k-wr', 'k-sk'], ['k-sk', 'k-wr'], ['k-wr', 'k-ty'], ['k-wr', 'k-ty'], ['k-wr'], ['k-wr', 'k-ty']],
    g: [['g-cl'], ['g-or', 'g-hj', 'g-cl'], ['g-or', 'g-li', 'g-sp'], ['g-or', 'g-sp', 'g-cl'], ['g-sp', 'g-or', 'g-cl'], ['g-sp', 'g-cl'], ['g-cl', 'g-or']]
  }; LADDER.k = LADDER.h;
  function make(id, box, set) {
    const c = REG[id]; if (!c) return null; set = set || {};
    const skip = m => (/-(sp)$/.test(m) && set.speak === 0) || (/-(wr)$/.test(m) && set.write === 0);
    const opts = shuffle(LADDER[c.k][Math.max(0, Math.min(6, box))]).concat(LADDER[c.k][0], c.k === 'c' ? ['c-rd'] : []);
    for (const m of opts) { if (skip(m)) continue; const q = mk[m](c); if (q && (q.t !== 'mc' || q.op.length >= 3)) { q.m = m; if (q.t === 'write' && box < 2) { q.trace = 1; q.ask = 'हल्की लकीरों के ऊपर लिखिए'; } return q; } }
    return null;
  }
  const by = (id, m) => { const q = mk[m] && REG[id] ? mk[m](REG[id]) : null; if (q) q.m = m; return q; };

  Object.assign(FN, { REG, BYL, TEACH, KANAIDS, KROW, KINDS, WORDS, SENT, KW, make, by, reads, checkOrder, tiles, usable, okTiles, order, listen, cloze, fakes, clash, wpic, good, picsOf, phrase, whole, phrasesOf, pairs });
})();
