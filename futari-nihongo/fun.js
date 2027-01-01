/* The picture corner: scenes to tap in, and the way into the manga. */
(function () {
  'use strict';
  const { $, $$, esc, jp, mix, dev, plain, icon, spk, shuffle, REG, WORDS } = FN, V = FN.Voice;
  const by = {}; WORDS.forEach(w => { const p = plain(w.src); if (!by[p]) by[p] = w; }); if (FN.SAMPLE) FN.SAMPLE.dict.forEach(x => { const p = plain(x[0]); if (!by[p]) by[p] = { src: x[0], hi: x[1] }; });
  /* one thing in a scene: how it is written, what it means, its card */
  const thing = o => { const w = by[o[0]]; return o[5] ? { src: o[5], hi: o[6] } : w ? { src: w.src, hi: w.hi.split(/[,;]/)[0], id: w.id } : { src: o[0], hi: '' }; };
  const S = () => FN.SCENES.filter(s => !FN.SAMPLE || FN.SAMPLE.scenes.includes(s.id)), stars = b => '<span class="str" aria-label="' + b + '%">' + [40, 70, 95].map(x => '<i class="' + (b >= x ? 'on' : '') + '">' + icon('star') + '</i>').join('') + '</span>';
  function pics() {
    const open = S(), m = FN.best('manga', 'm');
    return '<section class="band"><h1 class="rekha">चित्र वाली दुनिया</h1><p class="lead">किसी जगह के अंदर जाइए। चीज़ छुइए तो उसका जापानी नाम सुनाई देगा। फिर ऐप पूछेगा और आप ढूँढेंगे।</p><a class="mgdoor" href="#manga"><span class="mgp">' + (FN.mangaCover ? FN.mangaCover() : FN.pic('~anime')) + '</span><span><b>मंगा: <span class="jp" lang="ja">しゃべる かさ</span></b><small>बोलने वाला छाता। आवाज़, हिंदी मदद और अंत में मॉक टेस्ट' + (m ? ', सबसे अच्छा ' + m + '%' : '') + '</small></span>' + icon('right') + '</a><ul class="scs">' + FN.SCENES.map(s => { const on = open.includes(s), b = FN.best('s-' + s.id, 'b'); return '<li><a href="#' + (on ? 'scene-' + s.id : 'unlock') + '"><span class="sct">' + FN.sceneSvg(s, { flat: 1 }) + (on ? '' : '<span class="lk">' + icon('lock') + '</span>') + '</span><span class="scn2"><b>' + esc(s.t) + '</b>' + jp(s.j, 'jj') + stars(b) + '</span></a></li>'; }).join('') + '</ul></section>';
  }
  let G = null;
  function scene(id) {
    const s = FN.SCENES.find(x => x.id === id) || FN.SCENES[0]; if (!S().includes(s)) return FN.views.unlock(); G = { s, mode: 'see', seen: new Set(), t: s.o.map(thing) };
    return '<section class="band scw"><a class="back" href="#pics">' + icon('left') + 'सभी जगहें</a><h1 class="rekha">' + esc(s.t) + ' <small>' + jp(s.j) + '</small></h1><div class="tools"><div class="segs" role="group" aria-label="खेल">' + [['see', 'छुइए और सुनिए'], ['find', 'ढूँढिए'], ['name', 'नाम चुनिए']].map(x => '<button data-a="smode" data-v="' + x[0] + '"' + (x[0] === 'see' ? ' aria-pressed="true"' : '') + '>' + x[1] + '</button>').join('') + '</div></div><div class="scbar" id="sc-bar" aria-live="polite">' + say0() + '</div><div class="scbox" id="sc-box">' + FN.sceneSvg(s) + '</div><div id="sc-foot"></div></section>';
  }
  const say0 = () => '<p>किसी भी चीज़ को छुइए। <b>' + G.seen.size + '/' + G.s.o.length + '</b> देख लिए।</p>';
  const lab = t => '<span class="big1j">' + jp(t.src) + '</span> <span class="dv">' + esc(dev(t.src)) + '</span> <b>' + esc(t.hi) + '</b>';
  const grp = i => $('#sc-box .hot[data-i="' + i + '"]');
  function flash(i, cls) { const g = grp(i); if (!g) return; g.classList.remove('ok', 'no', 'tap'); void g.getBoundingClientRect(); g.classList.add(cls); }
  /* a thing was tapped */
  function hot(e) {
    if (!G) return; const i = +e.dataset.i, t = G.t[i], bar = $('#sc-bar');
    if (G.mode === 'see') { G.seen.add(i); flash(i, 'tap'); e.classList.add('seen'); V.say(t.src); bar.innerHTML = '<p>' + lab(t) + ' ' + spk(t.src) + '</p><small>' + G.seen.size + '/' + G.s.o.length + '</small>'; return; }
    if (G.mode !== 'find' || G.wait) return; const want = G.q[G.i];
    if (i === want) { G.wait = 1; const first = !G.miss; if (first) G.ok++; FN.fx(1); flash(i, 'ok'); grade(t, first); say('y', '<b>सही!</b> ' + lab(t)); setTimeout(nextf, 1500); }
    else { G.miss = (G.miss || 0) + 1; FN.fx(0); flash(i, 'no'); say('n', '<b>ग़लत।</b> यह है ' + lab(t) + (G.miss > 1 ? '' : ' फिर से ढूँढिए।')); if (G.miss >= 3) { G.wait = 1; flash(want, 'ok'); grade(G.t[want], false); setTimeout(nextf, 1900); } }
  }
  const grade = (t, ok) => { if (t.id) FN.grade(t.id, ok, 5, { known: 1 }); else FN.log(ok, 5); };
  const say = (c, h) => { $('#sc-say').className = 'scr ' + c; $('#sc-say').innerHTML = icon(c === 'y' ? 'check' : 'x') + '<span>' + h + '</span>'; };
  const cells = () => '<span class="qbar">' + G.q.map((x, k) => '<i class="' + (k === G.i ? 'now ' : '') + (G.res[k] == null ? '' : G.res[k] ? 'y' : 'n') + '"></i>').join('') + '</span>';
  function begin(mode) {
    G.mode = mode; G.i = -1; G.ok = 0; G.res = []; G.q = shuffle(G.s.o.map((_, i) => i)).slice(0, 10); G.miss = 0; $('#sc-foot').innerHTML = ''; $$('#sc-box .hot').forEach(g => g.classList.remove('ok', 'no', 'tap', 'seen', 'ask')); nextf();
  }
  function nextf() {
    if (!G || !$('#sc-bar') || G.mode === 'see') return; if (G.i >= 0) G.res[G.i] = !G.miss; G.i++; G.miss = 0; G.wait = 0; $$('#sc-box .hot').forEach(g => g.classList.remove('ok', 'no', 'ask'));
    if (G.i >= G.q.length) return end(); const t = G.t[G.q[G.i]];
    if (G.mode === 'find') { $('#sc-bar').innerHTML = '<div class="scq">' + cells() + '<p class="ask1">' + jp(t.src + ' は どこ です か。') + ' ' + spk(t.src + ' は どこ です か。') + '</p></div><p class="scr" id="sc-say">चित्र में उसे छुइए</p>'; V.say(t.src + ' は どこ です か。'); }
    else { grp(G.q[G.i]).classList.add('ask'); $('#sc-bar').innerHTML = '<div class="scq">' + cells() + '<p class="ask1">' + jp('これ は {何|なん} です か。') + '</p></div><p class="scr" id="sc-say">चमकती हुई चीज़ का नाम चुनिए</p>'; const w = shuffle(G.t.filter(x => x !== t && x.hi !== t.hi)).slice(0, 3), op = shuffle([t, ...w]); $('#sc-foot').innerHTML = '<div class="ops jp sco">' + op.map(x => '<button class="op" data-a="sname" data-ok="' + (x === t ? 1 : 0) + '" data-s="' + esc(x.src) + '">' + jp(x.src) + '</button>').join('') + '</div>'; }
  }
  function end() {
    const n = G.q.length, pct = Math.round(G.ok / n * 100), was = FN.best('s-' + G.s.id, 'b'); FN.mark('s-' + G.s.id, 'b', pct); FN.fx(pct >= 60 ? 2 : 1); const m = G.mode; G.mode = 'see'; G.seen = new Set();
    $('#sc-foot').innerHTML = ''; $('#sc-bar').innerHTML = '<div class="scend"><p class="score"><b>' + G.ok + '</b> / ' + n + '</p><p>' + stars(pct) + (pct > was && was ? ' नया रिकॉर्ड!' : '') + '</p><div class="row"><button class="btn" data-a="smode" data-v="' + m + '">एक बार और</button><button class="btn line" data-a="smode" data-v="' + (m === 'find' ? 'name' : 'find') + '">' + (m === 'find' ? 'अब नाम चुनिए' : 'अब ढूँढिए') + '</button><a class="btn line" href="#pics">दूसरी जगह</a></div></div>'; tabs('see');
  }
  const tabs = v => $$('[data-a=smode].on,.segs [data-a=smode]').forEach(b => { if (b.closest('.segs')) b.dataset.v === v ? b.setAttribute('aria-pressed', 'true') : b.removeAttribute('aria-pressed'); });
  Object.assign(FN.A, {
    hot, smode: e => { const v = e.dataset.v; V.stop(); tabs(v); if (v === 'see') { G.mode = 'see'; G.seen = new Set(); $('#sc-foot').innerHTML = ''; $$('#sc-box .hot').forEach(g => g.classList.remove('ok', 'no', 'ask', 'seen')); $('#sc-bar').innerHTML = say0(); } else begin(v); },
    sname: e => { if (G.wait) return; const ok = e.dataset.ok === '1', t = G.t[G.q[G.i]]; if (ok) { G.wait = 1; if (!G.miss) G.ok++; grade(t, !G.miss); e.classList.add('y'); FN.fx(1); V.say(t.src); say('y', '<b>सही!</b> ' + lab(t)); setTimeout(nextf, 1500); } else { G.miss++; e.classList.add('n'); e.disabled = true; FN.fx(0); say('n', '<b>ग़लत।</b> फिर से चुनिए।'); } }
  });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('hot')) { e.preventDefault(); hot(e.target); } });
  Object.assign(FN.views, { pics, scene });
})();
