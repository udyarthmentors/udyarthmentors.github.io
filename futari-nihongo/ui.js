/* Icons, dialogs, small shared pieces of screen. */
(function () {
  'use strict';
  const { $, esc, jp, mix, dev, rom } = FN;
  FN.A = {}; FN.F = {};                             /* click actions and form handlers by name */
  const P = {
    today: 'M5 4.5h14v15H5zM5 9h14M9 2.5v4M15 2.5v4M12 12.2a2.3 2.3 0 1 0 .01 0', book: 'M4 5c3-1.4 5.5-1.1 8 .8 2.5-1.9 5-2.2 8-.8v13.500c-3-1.4-5.5-1.1-8 .8-2.5-1.9-5-2.2-8-.8zM12 5.800v13.5',
    pen: 'M4 20l1-4.500L16 4.500l3.5 3.500L8.5 19zM14 6.5 17.5 10', mic: 'M12 3.500a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM5.5 11.500a6.5 6.5 0 0 0 13 0M12 18v3', test: 'M7 4h10v3H7zM7 5.500H5V21h14V5.500h-2M8.5 13l2.5 2.5 4.5-5',
    sound: 'M4 9.500h3.500L12 5.500v13l-4.5-4H4zM15 9a4 4 0 0 1 0 6M17.5 6.500a8 8 0 0 1 0 11', x: 'M6 6l12 12M18 6 6 18', left: 'M14.5 5.5 8 12l6.5 6.5', right: 'M9.5 5.5 16 12l-6.5 6.5', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', play: 'M7 4.5 19 12 7 19.500z', plus: 'M12 5v14M5 12h14', check: 'M5 12.500 10 17.500 19.500 7', pic: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9.500a1 1 0 1 0 .01 0', star: 'M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900L12 16.900 6.800 19.700l1-5.900L3.500 9.700l5.900-.800z', lock: 'M6 10.500h12V20H6zM8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500M12 14v2.500', list: 'M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01'
  };
  FN.icon = n => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + P[n] + '"/></svg>';
  const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('hi', { granularity: 'grapheme' }) : null;
  const first = s => { s = (s || '?').trim(); return seg ? (seg.segment(s)[Symbol.iterator]().next().value || { segment: '?' }).segment : s[0]; };
  FN.seal = (p, big) => '<svg class="seal c-' + (p ? esc(p.color) : 'shu') + (big ? ' big' : '') + '" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><text x="24" y="31.5" text-anchor="middle">' + esc(first(p && p.name)) + '</text></svg>';

  /* the round date stamp used in Japanese offices: name, date, "done" */
  FN.stampSvg = p => {
    const d = new Date(), n = p.name.trim(), len = Math.max(2, (seg ? [...seg.segment(n)].length : n.length)), z = Math.min(25, 104 / len);
    return '<svg class="dst c-' + esc(p.color) + '" viewBox="0 0 120 120" role="img" aria-label="' + esc(n) + ' की आज की मुहर"><circle cx="60" cy="60" r="56"/><path d="M6.500 43h107M6.500 77h107"/><text class="a" x="60" y="' + (30 + z * .32).toFixed(1) + '" font-size="' + z.toFixed(1) + '">' + esc(n) + '</text><text class="b" x="60" y="68.500">' + d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() + '</text><text class="z" x="60" y="104" lang="ja">済</text></svg>';
  };

  /* short sounds for right and wrong, so that every answer is clearly heard too */
  let ac = null;
  FN.fx = ok => {
    const p = FN.me(); if (p && !p.set.fx) return; const C = window.AudioContext || window.webkitAudioContext;
    try {
      ac = ac || new C(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime + .01;
      (ok === 2 ? [[523, 0], [659, .1], [784, .2], [1047, .32]] : ok ? [[660, 0], [990, .11]] : [[220, 0], [175, .13]]).forEach(([h, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ok ? 'triangle' : 'sine'; o.frequency.value = h; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(ok ? .2 : .26, t + d + .015); g.gain.exponentialRampToValueAtTime(.001, t + d + .3); o.connect(g).connect(ac.destination); o.start(t + d); o.stop(t + d + .32); });
    } catch (e) { }
    try { navigator.vibrate && navigator.vibrate(ok ? 30 : [45, 60, 45]); } catch (e) { }
  };
  FN.starb = (src, hi) => '<button class="spk star" data-a="fav" data-s="' + esc(src) + '" data-h="' + esc(hi) + '" aria-pressed="' + FN.isFav(src) + '" aria-label="मेरे वाक्यों में रखें">' + FN.icon('star') + '</button>';
  FN.A.fav = e => { const on = FN.fav(e.dataset.s, e.dataset.h); e.setAttribute('aria-pressed', on); FN.toast(on ? 'आपके चुने हुए वाक्यों में जुड़ गया' : 'सूची से हटा दिया'); };

  let tt = 0; FN.toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3600); };
  FN.sheet = (html, cls) => { const s = $('#sheet'); s.className = cls || ''; s.innerHTML = '<button class="icb shx" data-a="shut" aria-label="बंद करें">' + FN.icon('x') + '</button>' + html; if (!s.open) s.showModal ? s.showModal() : s.setAttribute('open', ''); s.scrollTop = 0; return s; };
  FN.shut = () => { const s = $('#sheet'); if (s.open) s.close ? s.close() : s.removeAttribute('open'); FN.Voice.stop(); };
  let yes = null; FN.ask = (msg, ok, fn) => { yes = fn; FN.sheet('<p class="askm">' + esc(msg) + '</p><div class="row c"><button class="btn line" data-a="shut">नहीं</button><button class="btn" data-a="yes">' + esc(ok) + '</button></div>', 'small'); };
  Object.assign(FN.A, { shut: () => FN.shut(), yes: () => { FN.shut(); const f = yes; yes = null; f && f(); }, say: async e => { e.classList.add('on'); const ok = await FN.Voice.say(e.dataset.s, { rate: +e.dataset.r || undefined }); e.classList.remove('on'); if (!ok && FN.Voice.known() && !FN.Voice.ja()) FN.noVoice(); } });
  FN.noVoice = () => FN.sheet('<h2 class="rekha">जापानी आवाज़ नहीं मिली</h2><p>इस ब्राउज़र में जापानी बोलने वाली आवाज़ नहीं है। इनमें से कोई एक कीजिए:</p><ul class="ul"><li>कंप्यूटर पर <b>Microsoft Edge</b> या <b>Google Chrome</b> में खोलिए। दोनों में जापानी आवाज़ पहले से है।</li><li>Windows: Settings, Time &amp; language, Speech, Add voices, फिर Japanese चुनिए।</li><li>फ़ोन: सेटिंग में Text-to-speech खोलकर जापानी आवाज़ डाउनलोड कीजिए।</li></ul>', 'mid');

  FN.spk = (src, r) => '<button class="spk" data-a="say" data-s="' + esc(src) + '"' + (r ? ' data-r="' + r + '"' : '') + ' aria-label="सुनिए">' + FN.icon('sound') + '</button>';
  FN.example = x => '<div class="ex"><div>' + '<p class="exj">' + jp(x[0]) + '</p><p class="dv">' + esc(dev(x[0])) + '</p><p class="rm">' + esc(rom(x[0])) + '</p><p class="exh">' + mix(esc(x[1])) + '</p></div><div class="exb">' + (/→/.test(x[0]) ? '' : FN.spk(x[0]) + '<button class="spk" data-a="tryit" data-s="' + esc(x[0]) + '" data-h="' + esc(x[1]) + '" aria-label="बोलकर देखिए">' + FN.icon('mic') + '</button>' + FN.starb(x[0], x[1])) + '</div></div>';
  /* say one sentence and get it checked, from anywhere */
  FN.A.tryit = async e => {
    const src = e.dataset.s, hi = e.dataset.h, V = FN.Voice; FN.sheet('<div class="try"><p class="bigjp s">' + jp(src) + '</p><p class="dv">' + esc(dev(src)) + '</p><p>' + mix(esc(hi)) + '</p><div class="row c">' + FN.spk(src) + FN.spk(src, .6).replace('aria-label="सुनिए">', 'aria-label="धीरे सुनिए">').replace('</svg>', '</svg><small>धीरे</small>') + '</div>' + (V.can() ? '<button class="mic" data-a="trymic" data-s="' + esc(src) + '" aria-label="बोलिए">' + FN.icon('mic') + '</button><p class="wmsg" id="t-m">सुनिए, फिर माइक दबाकर दोहराइए</p>' : '<p class="wmsg">सुनिए और ज़ोर से दोहराइए। आवाज़ की जाँच Chrome या Edge में चलती है।</p>') + '<div id="t-r"></div></div>', 'mid'); V.say(src);
  };
  FN.A.trymic = async e => {
    const V = FN.Voice, m = $('#t-m'), src = e.dataset.s; if (e.classList.contains('on')) return V.halt(); e.classList.add('on'); m.textContent = 'सुन रहा हूँ… बोलिए';
    try { const r = V.score(await V.listen({ part: t => { m.textContent = t; } }), src); m.textContent = r.ok ? 'बहुत बढ़िया!' : r.near ? 'लगभग सही, रेखांकित शब्द दोहराइए' : 'फिर से कोशिश कीजिए'; $('#t-r').innerHTML = '<p class="heard">सुनाई दिया: <span class="jp" lang="ja">' + esc(r.text) + '</span> <b>' + Math.round(r.pct * 100) + '%</b></p><p class="diff">' + r.words.map(w => '<span class="' + (w.ok ? 'y' : 'n') + '">' + jp(w.t) + '</span>').join('') + '</p>'; }
    catch (x) { m.textContent = V.blocked ? 'माइक की इजाज़त नहीं मिली।' : x === 'network' ? 'आवाज़ पहचानने के लिए इंटरनेट चाहिए।' : 'कुछ सुनाई नहीं दिया, फिर से दबाइए।'; } e.classList.remove('on');
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && FN.A[b.dataset.a]) { if (b.tagName !== 'INPUT') e.preventDefault(); FN.A[b.dataset.a](b, e); } });
  document.addEventListener('submit', e => { const f = e.target.closest('[data-f]'); if (f) { e.preventDefault(); FN.F[f.dataset.f] && FN.F[f.dataset.f](f, e); } });
  document.addEventListener('change', e => { const c = e.target.closest('[data-c]'); if (c && FN.A[c.dataset.c]) FN.A[c.dataset.c](c, e); });
})();
