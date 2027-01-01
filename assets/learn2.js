/* Udyarth Mentors: working parts for the training modules (biosafety, ethics, statistics,
   bioinformatics, AI, ecology, systematic review, docking, integrity, writing, Fiji, Prism, tools).
   Everything a visitor types stays in this browser. */
{
const { $, $$, el, store, words, dot, cut, low, iso, long, day, add, today, copy, download, marks, print, flash } = window.UDM;
const V = id => { const e = document.getElementById(id); return e ? e.value.trim() : ""; };
const N = id => { const x = parseFloat(V(id)); return isFinite(x) ? x : NaN; };
const live = (ids, run) => { const L = ids.map(i => document.getElementById(i)).filter(Boolean); if (!L.length) return; L.forEach(f => f.addEventListener("input", run)); run(); };
const out = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
const lines = t => String(t || "").split("\n").map(x => x.trim()).filter(Boolean);
const rnd = (x, d = 2) => isFinite(x) ? (+x).toFixed(d).replace(/\.?0+$/, "") : "—";
const pick = box => $$(".chip[aria-pressed=true]", box).map(b => b.dataset.v);
const radios = (box, run) => $$("ul.sort li", box).forEach(l => $$(".chip", l).forEach(b => b.addEventListener("click", () => { $$(".chip", l).forEach(x => x.setAttribute("aria-pressed", x === b)); l.dataset.v = b.dataset.v; run(); })));
const card = (b, t, body) => { const o = el("div", "panel"); o.append(el("b", "", t)); (Array.isArray(body) ? body : [body]).forEach(x => o.append(typeof x === "string" ? el("p", "", x) : x)); b.replaceChildren(o); };
const erf = x => { const s = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + .3275911 * x), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return s * y; };
const pnorm = z => .5 * (1 + erf(z / Math.SQRT2));
const zcrit = p => { /* inverse normal, Acklam-style short version */ const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924], b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857], c = [-.00778489400243029, -.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878], d = [.00778469570904146, .32246712907004, 2.445134137143, 3.75440866190742];
  const pl = .02425; let q, r; if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - pl) return -zcrit(1 - p); q = p - .5; r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); };

/* ---------- module: biosafety ---------- */
if ($("#bs-q")) {
  const box = $("#bs-q"), run = () => {
    const a = Object.fromEntries($$("ul.sort li", box).map(l => [l.dataset.k, l.dataset.v])), o = $("#bs-out");
    if (!a.rg) return card(o, "Answer the questions", "The answer appears here.");
    const gm = a.gm === "y", rg = a.rg;
    if (rg === "34") return card(o, "Stop. This is not BSL-2 work.", ["Risk group 3 and 4 organisms need a BSL-3 or BSL-4 facility. In India the facility must be certified by RCGM, and the experiments need IBSC authorisation and then RCGM approval.", "Talk to your biosafety officer before you order anything."]);
    if (!gm) return card(o, rg === "2" ? "BSL-2 practice, no DBT form" : "BSL-1 practice, no DBT form", ["You are not making a genetically engineered organism, so the rDNA categories do not apply. Your institute's biosafety rules still do: register the work with your IBSC if your institute asks for it, and use the containment level that matches the organism's risk group.", "Write a risk assessment, keep the organism list updated, and train everyone who touches it."]);
    if (rg === "1") return card(o, "Category I: tell your IBSC before you start", ["Self-cloning and work with risk group 1 organisms in a BSL-1 lab. The 2017 rules ask you to notify the IBSC of the objective, the design and the organisms before you begin. No separate approval is needed.", "Keep the notification letter with your project file."]);
    return card(o, "Category II: get IBSC authorisation first", ["Genetic engineering work that needs BSL-2 containment. You need prior authorisation from your IBSC on the prescribed form before you start. RCGM approval is not needed unless you go to risk group 3 or 4, toxin genes, vaccine work with infectious agents, or any release outside the lab.", "Plan 4 to 8 weeks: IBSCs usually meet two to four times a year."]);
  };
  radios(box, run); run();
}
live(["sp-v", "sp-rg"], () => {
  const v = N("sp-v"), rg = V("sp-rg"), o = $("#sp-out"); if (!o) return;
  if (!isFinite(v) || v <= 0) return card(o, "Type the volume", "Then you get the steps for your spill.");
  const big = v >= 50 || rg === "3";
  card(o, big ? "Large spill: leave the room first" : "Small spill: you can clean it yourself", big
    ? ["1. Hold your breath, leave the room and close the door. 2. Warn everyone and keep them out for 30 minutes, so that the aerosol settles. 3. Take off any contaminated coat and gloves, wash your hands. 4. Call your biosafety officer and your supervisor. 5. Come back in full protection, cover the spill with absorbent paper, pour disinfectant from the outside inwards, wait the full contact time, then collect everything into the yellow autoclave bag. 6. Write the incident in the register the same day."]
    : ["1. Keep others away. 2. Cover the spill with absorbent paper. 3. Pour disinfectant from the outside inwards and leave it for the full contact time (often 10 to 30 minutes; read your product's label). 4. Pick everything up with forceps or a dustpan, never with bare hands, and put it in the yellow autoclave bag. 5. Wipe the area again, wash your hands. 6. Write it in the incident register, even when nobody was hurt."]);
});

/* ---------- module: ethics (which committee?) ---------- */
if ($("#ec-q")) {
  const box = $("#ec-q"), run = () => {
    const y = pick(box), list = [], o = $("#ec-out");
    if (y.includes("people")) list.push(["Institutional Ethics Committee (IEC)", "Registered with DHR through the Naitik portal. Apply before you recruit anybody, even for a questionnaire."]);
    if (y.includes("samples")) list.push(["Ethics committee, again", "Human samples and identifiable data are human participants research. Material transfer needs a written agreement (MTA)."]);
    if (y.includes("animals")) list.push(["Institutional Animal Ethics Committee (IAEC)", "Your establishment must be registered with CCSEA, and the protocol goes on Form B. Large animals and some species need CCSEA itself."]);
    if (y.includes("gmo")) list.push(["Institutional Biosafety Committee (IBSC)", "Genetic engineering and hazardous organisms. Category II work needs written authorisation before you start."]);
    if (y.includes("bio")) list.push(["National Biodiversity Authority (NBA)", "Indian researchers do not need approval to access Indian biological resources for research, but a foreign collaborator or foreign institution does, and there are rules before any patent. Check with your institute's IPR cell."]);
    if (y.includes("wild")) list.push(["Chief Wildlife Warden of the state", "A permit under the Wild Life (Protection) Act for research in a protected area or with protected species, before any field work."]);
    if (y.includes("data")) list.push(["Data plan", "Write who can see the data, how long you keep it, and how it is anonymised. Indian law now has the Digital Personal Data Protection Act and its 2025 Rules, whose main duties start in 2027."]);
    if (y.includes("radio")) list.push(["Radiation safety officer", "Work with radioisotopes needs AERB clearance through your institute."]);
    if (!list.length) return card(o, "Choose what your project has", "Then you see which committees to approach.");
    const ul = el("ul"); list.forEach(([a, b]) => { const li = el("li"); li.append(el("strong", "", a + ". "), b); ul.append(li); });
    card(o, `${list.length} ${list.length === 1 ? "approval" : "approvals"} to arrange`, [ul, el("p", "", "Start all of them in the same week. They run in parallel, and most take one to three months.")]);
  };
  $$(".chip", box).forEach(b => b.addEventListener("click", () => { b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); run(); })); run();
}

/* ---------- module: biostatistics ---------- */
if ($("#st-q")) {
  const box = $("#st-q"), run = () => {
    const a = Object.fromEntries($$("ul.sort li", box).map(l => [l.dataset.k, l.dataset.v])), o = $("#st-out");
    if (!a.type || !a.groups) return card(o, "Answer the three questions", "The usual test appears here.");
    const paired = a.paired === "y", k = a.groups;
    if (a.type === "cat") return card(o, k === "2" ? "Chi-square test, or Fisher's exact test" : "Chi-square test on the whole table", ["Use Fisher's exact test when any expected count is below 5. For paired yes/no data from the same units, use McNemar's test.", "Report counts and percentages, not only the p-value."]);
    if (a.type === "rank") return card(o, k === "2" ? (paired ? "Wilcoxon signed-rank test" : "Mann-Whitney U test") : "Kruskal-Wallis test", ["These tests work on ranks, so they do not need a normal distribution. They need independent observations.", "Report the median and the range or the interquartile range."]);
    if (k === "2") return card(o, paired ? "Paired t-test" : "Unpaired t-test (Welch)", ["Welch's version does not assume equal variances, so it is the safer default.", "Report the mean difference with a 95% confidence interval, not only the p-value. With fewer than about 10 per group, check the distribution or use the rank test above."]);
    return card(o, paired ? "Repeated-measures ANOVA or a mixed model" : "One-way ANOVA", ["Do the ANOVA first. Only if it is significant, compare pairs with a correction (Tukey, or Dunnett against one control).", "Never run many t-tests and keep the best one. That is how false results are made."]);
  };
  radios(box, run); run();
}
live(["ss-d", "ss-sd", "ss-a", "ss-p"], () => {
  const d = N("ss-d"), sd = N("ss-sd"), al = N("ss-a") || .05, pw = N("ss-p") || 80, o = $("#ss-out");
  if (!o) return;
  if (!(d > 0) || !(sd > 0)) return card(o, "Type the two numbers", "You need the difference you care about and the spread you expect.");
  const za = Math.abs(zcrit(al / 2)), zb = Math.abs(zcrit(1 - pw / 100)), n = Math.ceil(2 * Math.pow((za + zb) * sd / d, 2));
  card(o, `About ${n} per group`, [`To see a difference of ${rnd(d)} when the standard deviation is ${rnd(sd)}, with ${pw}% power at the ${al} level, you need about ${n} in each group, so ${n * 2} in total.`,
    n > 60 ? "That is a lot. Can you measure more precisely, use a paired design, or look for a bigger effect?" : "Add some extra for animals or people who drop out.",
    "This is the standard formula for comparing two means. Check it with a statistician before you write it in a proposal, and use the right formula for your real design."]);
});
live(["pv-p", "pv-n", "pv-lo", "pv-hi"], () => {
  const p = N("pv-p"), lo = N("pv-lo"), hi = N("pv-hi"), o = $("#pv-out"); if (!o) return;
  if (!isFinite(p)) return card(o, "Type your p-value", "And the confidence interval, if you have one.");
  const say = p < .001 ? "Very unlikely under the null hypothesis." : p < .05 ? "Unlikely under the null hypothesis." : p < .1 ? "Not unusual under the null hypothesis." : "Quite usual under the null hypothesis.";
  const L = [`p = ${rnd(p, 4)}. ${say} It does not say that your effect is big, and it does not say how likely your hypothesis is.`];
  if (isFinite(lo) && isFinite(hi)) L.push(lo <= 0 && hi >= 0 ? `Your interval ${rnd(lo)} to ${rnd(hi)} includes zero, so the data also fit "no difference". If the ends are far apart, your study was too small to decide.` : `Your interval ${rnd(lo)} to ${rnd(hi)} does not include zero. The width tells the reader how precise you are, which the p-value never does.`);
  L.push(p > .05 ? "Do not write “no difference”. Write “we did not see a difference”, and give the interval." : "Do not write “highly significant”. Write the effect size and the interval.");
  card(o, p < .05 ? "Below 0.05, but read on" : "Above 0.05, but read on", L);
});

/* ---------- module: AI for life sciences ---------- */
live(["cm-tp", "cm-fp", "cm-fn", "cm-tn"], () => {
  const tp = N("cm-tp") || 0, fp = N("cm-fp") || 0, fn = N("cm-fn") || 0, tn = N("cm-tn") || 0, o = $("#cm-out"); if (!o) return;
  const T = tp + fp + fn + tn; if (!T) return card(o, "Type your four numbers", "Then you see what your model is really doing.");
  const acc = (tp + tn) / T, pre = tp + fp ? tp / (tp + fp) : NaN, rec = tp + fn ? tp / (tp + fn) : NaN, f1 = pre + rec ? 2 * pre * rec / (pre + rec) : NaN;
  const pos = tp + fn, base = Math.max(pos, T - pos) / T;
  const mccD = Math.sqrt((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn)), mcc = mccD ? (tp * tn - fp * fn) / mccD : NaN;
  const t = el("table"), rows = [["Accuracy", rnd(acc * 100, 1) + "%", "Share of all cases that are right"], ["Precision", rnd(pre * 100, 1) + "%", "Of the cases you called positive, how many were"], ["Recall (sensitivity)", rnd(rec * 100, 1) + "%", "Of the real positives, how many you found"], ["Specificity", rnd((tn / (tn + fp)) * 100, 1) + "%", "Of the real negatives, how many you got right"], ["F1", rnd(f1, 3), "Precision and recall together"], ["MCC", rnd(mcc, 3), "Works even when the classes are unbalanced"], ["Always-the-bigger-class", rnd(base * 100, 1) + "%", "What you get by guessing the common class every time"]];
  const tb = el("tbody"); rows.forEach(([a, b, c]) => { const r = el("tr"), h = el("th", "", a); h.scope = "row"; const x = el("td", "", b), y = el("td", "", c); x.dataset.l = "Value"; y.dataset.l = "Meaning"; r.append(h, x, y); tb.append(r); });
  const th = el("thead"), hr = el("tr"); ["Number", "Value", "Meaning"].forEach(x => { const c = el("th", "", x); c.scope = "col"; hr.append(c); }); th.append(hr); t.append(th, tb);
  const warn = acc <= base + .02 ? "Your accuracy is no better than always answering with the bigger class. Accuracy is the wrong number to report here." : pos / T < .2 || pos / T > .8 ? "Your classes are unbalanced, so report recall, precision and MCC, not accuracy alone." : "Report precision and recall together, and say which error costs more in your problem.";
  card(o, `${T} cases`, [t, warn]);
});
if ($("#lk-q")) {
  const box = $("#lk-q"), run = () => {
    const a = Object.fromEntries($$("ul.sort li", box).map(l => [l.dataset.k, l.dataset.v])), bad = [], o = $("#lk-out");
    if (a.split === "random" && a.unit === "many") bad.push("You split single measurements at random, but several come from the same patient, animal or plate. Split by that unit instead, or the model just recognises the unit.");
    if (a.pre === "before") bad.push("You scaled, normalised, selected features or imputed before splitting. Do it inside the training part only, then apply the same numbers to the test part.");
    if (a.tune === "test") bad.push("You chose the model or its settings by looking at the test set. Then it is not a test set any more. Use a validation split, and keep the test set for one final run.");
    if (a.time === "y" && a.split === "random") bad.push("Your data have a time order, so a random split lets the model see the future. Train on the past and test on the later period.");
    card(o, bad.length ? `${bad.length} leak${bad.length > 1 ? "s" : ""} found` : "No leak from these four questions", bad.length ? bad.concat("Leakage is the reason most models look great in the lab and fail outside it.") : ["Good. Still keep the test set unopened until the end, and report how many units, not only how many rows, are in each part."]);
  };
  radios(box, run); run();
}

/* ---------- module: ecology ---------- */
live(["dv-in"], () => {
  const o = $("#dv-out"); if (!o) return;
  const rows = lines(V("dv-in")).map(l => { const m = l.match(/^(.*?)[\s,:]+(\d+(?:\.\d+)?)\s*$/); return m ? [m[1].trim(), +m[2]] : null; }).filter(r => r && r[1] > 0);
  if (!rows.length) return card(o, "Type your counts", "One species on each line, then its count: for example “house sparrow 12”.");
  const T = rows.reduce((s, r) => s + r[1], 0), p = rows.map(r => r[1] / T);
  const H = -p.reduce((s, x) => s + x * Math.log(x), 0), D = p.reduce((s, x) => s + x * x), S = rows.length;
  const even = S > 1 ? H / Math.log(S) : 1, sing = rows.filter(r => r[1] === 1).length, chao = S + (sing * (sing - 1)) / (2 * (rows.filter(r => r[1] === 2).length + 1));
  card(o, `${S} species, ${T} individuals`, [
    `Shannon H′ = ${rnd(H, 3)}. Simpson D = ${rnd(D, 3)}, so 1 − D = ${rnd(1 - D, 3)}. Evenness J′ = ${rnd(even, 3)} (1 means every species is equally common).`,
    `Chao1 estimate of the true richness: about ${rnd(chao, 1)} species. You found ${sing} species only once.`,
    sing / S > .3 ? "More than a third of your species appeared once, so you have not sampled enough. Add more plots or more time before you compare sites." : "Your sample looks reasonably complete, but compare sites only with the same effort in each.",
    "Always report the effort (plots, area, hours) next to the index. An index without effort cannot be compared with anyone else's."]);
});
live(["qd-area", "qd-size", "qd-n"], () => {
  const A = N("qd-area"), s = N("qd-size"), n = N("qd-n"), o = $("#qd-out"); if (!o) return;
  if (!(A > 0) || !(s > 0) || !(n > 0)) return card(o, "Type the three numbers", "Area of the site, size of one plot and how many plots.");
  const cov = n * s * s / (A * 1e4) * 100;
  card(o, `${rnd(cov, 2)}% of the site covered`, [`${n} plots of ${s} × ${s} m = ${rnd(n * s * s)} m² out of ${rnd(A * 1e4)} m².`,
    cov < .1 ? "That is very little. Either add plots or say clearly that this is a first survey." : cov > 10 ? "That is a big share. Check that you can really do this in the time you have." : "That is a normal share for a vegetation survey.",
    "Place the plots at random or on a grid, not where the plants look interesting. Write the method down before you go to the field."]);
});

/* ---------- module: systematic review ---------- */
live(["fl-db", "fl-reg", "fl-oth", "fl-dup", "fl-scr", "fl-ex", "fl-ret", "fl-nor", "fl-as", "fl-exr", "fl-inc"], () => {
  const g = id => Math.max(0, N(id) || 0), o = $("#fl-out"); if (!o) return;
  const db = g("fl-db"), reg = g("fl-reg"), oth = g("fl-oth"), dup = g("fl-dup"), ex = g("fl-ex"), nor = g("fl-nor"), exr = g("fl-exr");
  const found = db + reg + oth, screened = found - dup, ret = screened - ex, ass = ret - nor, inc = ass - exr;
  const bad = [screened, ret, ass, inc].some(x => x < 0);
  const B = (t, n, x) => `${t}\n(n = ${n}${x ? ", " + x : ""})`;
  const svg = `<svg viewBox="0 0 520 430" role="img" aria-label="PRISMA flow diagram with your numbers" xmlns="http://www.w3.org/2000/svg"><style>text{font:13px Figtree,sans-serif;fill:#14204A}.b{fill:#fff;stroke:#14204A;stroke-width:2}.a{stroke:#14204A;stroke-width:2;fill:none;marker-end:url(#ar)}</style><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0l8 4-8 4z" fill="#14204A"/></marker></defs>${
    [[10, 10, 250, 56, B("Records identified", found, `databases ${db}, registers ${reg}, other ${oth}`)], [10, 96, 250, 48, B("Records screened", screened, `duplicates removed ${dup}`)], [10, 182, 250, 48, B("Reports sought", ret)], [10, 268, 250, 48, B("Reports assessed", ass)], [10, 354, 250, 60, B("Studies included in the review", inc)],
    [300, 96, 210, 48, B("Excluded on title and abstract", ex)], [300, 182, 210, 48, B("Not retrieved", nor)], [300, 268, 210, 48, B("Excluded with reasons", exr)]]
      .map(([x, y, w, h, t]) => `<rect class="b" x="${x}" y="${y}" width="${w}" height="${h}"/>${t.split("\n").map((s, i) => `<text x="${x + 10}" y="${y + 22 + i * 17}">${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`).join("")}`).join("")}
    ${[[66, 96], [152, 182], [238, 268], [324, 354]].map(([a, b]) => `<path class="a" d="M135 ${a}V${b - 4}"/>`).join("")}
    ${[[120, 96], [206, 182], [292, 268]].map(([a, b]) => `<path class="a" d="M260 ${a + 24}H${296}"/>`).join("")}</svg>`;
  const h = $("#fl-svg"); if (h) h.innerHTML = svg;
  card(o, bad ? "These numbers do not fit" : `${inc} studies included`, bad ? ["Somewhere you removed more records than you had. Check each line again."] : [
    `We found ${found} records, removed ${dup} duplicates and screened ${screened}. We excluded ${ex} on title and abstract, could not retrieve ${nor}, assessed ${ass} full texts and excluded ${exr} with reasons. ${inc} studies are included.`,
    "Copy this sentence into your Results, and put the diagram as Figure 1. PRISMA 2020 asks for both."]);
  const d = $("#fl-dl"); if (d) d.onclick = () => download("prisma-flow.svg", svg, "image/svg+xml");
});
live(["kp-a", "kp-b", "kp-c", "kp-d"], () => {
  const a = N("kp-a") || 0, b = N("kp-b") || 0, c = N("kp-c") || 0, d = N("kp-d") || 0, o = $("#kp-out"); if (!o) return;
  const n = a + b + c + d; if (!n) return card(o, "Type your four numbers", "How often you and your partner agreed and disagreed.");
  const po = (a + d) / n, pe = ((a + b) * (a + c) + (c + d) * (b + d)) / (n * n), k = pe === 1 ? 1 : (po - pe) / (1 - pe);
  const lab = k < 0 ? "no agreement" : k <= .2 ? "slight" : k <= .4 ? "fair" : k <= .6 ? "moderate" : k <= .8 ? "substantial" : "almost perfect";
  card(o, `κ = ${rnd(k, 3)} (${lab})`, [`You agreed on ${rnd(po * 100, 1)}% of the ${n} records. Chance alone would give about ${rnd(pe * 100, 1)}%, so κ = ${rnd(k, 3)}.`,
    "The words come from Landis and Koch (1977). They are a habit, not a rule, and κ is low when almost everything is excluded, even with good agreement.",
    k < .6 ? "Stop and talk. Go through the disagreements together, make the rules clearer, and screen a new set of 50 before you continue." : "Good enough to continue. Settle every disagreement by discussion, and keep a record of the reasons."]);
});

/* ---------- module: docking ---------- */
live(["gb-x1", "gb-y1", "gb-z1", "gb-x2", "gb-y2", "gb-z2", "gb-pad"], () => {
  const v = ["gb-x1", "gb-y1", "gb-z1", "gb-x2", "gb-y2", "gb-z2"].map(N), pad = isFinite(N("gb-pad")) ? N("gb-pad") : 4, o = $("#gb-out"); if (!o) return;
  if (v.some(x => !isFinite(x))) return card(o, "Type the six coordinates", "The smallest and largest x, y and z of the atoms that line the pocket. Fiji-like tools and PyMOL both show them.");
  const c = [0, 1, 2].map(i => (v[i] + v[i + 3]) / 2), s = [0, 1, 2].map(i => Math.abs(v[i + 3] - v[i]) + 2 * pad);
  const big = s.some(x => x > 30);
  const t = `center_x = ${rnd(c[0], 3)}\ncenter_y = ${rnd(c[1], 3)}\ncenter_z = ${rnd(c[2], 3)}\nsize_x = ${rnd(s[0], 1)}\nsize_y = ${rnd(s[1], 1)}\nsize_z = ${rnd(s[2], 1)}\nexhaustiveness = 16\nnum_modes = 9\nseed = 42`;
  out("gb-conf", t);
  card(o, big ? "Box is large: this is blind docking" : "Box looks like a pocket", [big ? "A side longer than about 30 Å means you are searching most of the protein. Results get noisy. Use a known pocket, or say clearly in the paper that this was blind docking." : "Good. The ligand must be able to turn inside the box, so keep at least 4 Å of space around it.",
    "Write the centre, the size, the exhaustiveness and the random seed in your methods. Without them nobody can repeat your run, not even you."]);
});
live(["rm-val", "rm-top", "rm-best"], () => {
  const r = N("rm-val"), o = $("#rm-out"); if (!o) return;
  if (!isFinite(r)) return card(o, "Type your RMSD", "Dock the crystal ligand back into its own structure, then measure the distance from the real pose.");
  const L = [r <= 2 ? `RMSD ${rnd(r)} Å. Under 2 Å is the usual threshold for “the program found the right pose”. Your settings are a reasonable starting point.` : `RMSD ${rnd(r)} Å is above the usual 2 Å threshold. Do not trust the poses yet: check the protonation states, the water molecules you kept, the box, and whether the ligand is flexible enough.`];
  if (V("rm-top") === "n") L.push("The best-scoring pose was not the best pose. That is common. Look at the top 5 to 10 poses and use chemistry to choose, not only the score.");
  L.push("Re-docking alone is weak evidence. Add cross-docking into another structure of the same protein, and a decoy set, before you claim that your screen works.");
  card(o, r <= 2 ? "Passed the usual check" : "Not passed yet", L);
});

/* ---------- module: AI use, disclosure ---------- */
live(["ds-what", "ds-where", "ds-who", "ds-check", "ds-style"], () => {
  const tool = cut(V("ds-what")) || "[tool and version]", where = cut(V("ds-where")) || "[what you used it for]", who = cut(V("ds-who")) || "[your name or the authors]", o = $("#ds-out"); if (!o) return;
  const st = V("ds-style");
  const t = st === "none" ? `No generative AI tools were used in the preparation of this ${V("ds-kind") || "manuscript"}.`
    : st === "short" ? `During the preparation of this work the author(s) used ${tool} for ${low(where)}. After using this tool, ${who} reviewed and edited the content as needed and take(s) full responsibility for the content of the publication.`
    : `Declaration of generative AI use. ${who} used ${tool} for ${low(where)}. The tool was not used to generate data, results or references. Every fact and citation was checked against the original sources${V("ds-check") ? " (" + cut(V("ds-check")) + ")" : ""}. No confidential or unpublished data of others was entered into the tool. ${who} reviewed and edited all content and take(s) full responsibility for the work. AI tools are not listed as authors, because they cannot take responsibility.`;
  out("ds-out", t);
});

/* ---------- module: plagiarism ---------- */
live(["pl-pc", "pl-where", "pl-core"], () => {
  const p = N("pl-pc"), o = $("#pl-out"); if (!o) return;
  if (!isFinite(p)) return card(o, "Type your similarity percentage", "The number from your institute's tool, after the usual exclusions.");
  const lvl = p <= 10 ? 0 : p <= 40 ? 1 : p <= 60 ? 2 : 3;
  const thesis = ["No penalty under the UGC rule.", "Submit a revised script within six months.", "Debarred from submitting a revised script for one year.", "Registration for the programme is cancelled."][lvl];
  const paper = ["No penalty under the UGC rule.", "Withdraw the manuscript.", "Withdraw the manuscript, lose one annual increment, and no new research students for two years.", "Withdraw the manuscript, lose two annual increments, and no new research students for three years."][lvl];
  const L = [`${rnd(p, 1)}% is Level ${lvl} in the UGC regulations of 2018. For a thesis: ${thesis} For a publication: ${paper}`];
  if (V("pl-core") === "y") L.push("You said the similarity is in the core part: the abstract, hypothesis, results or conclusions. The regulation expects those parts to be your own ideas, so the percentage is not your defence. Rewrite them.");
  L.push("Check that the report excludes quoted work with permission, references, the contents page, the preface, acknowledgements, standard equations and common phrases of up to 14 words. Many reports look bad only because nothing was excluded.");
  L.push("Your institute may set a stricter limit than the UGC. Read its own policy before you submit.");
  card(o, `Level ${lvl}`, L);
}); 

/* ---------- module: writing ---------- */
live(["ab-back", "ab-gap", "ab-did", "ab-found", "ab-means"], () => {
  const g = (id, w) => cut(V(id)) || `[${w}]`, o = $("#ab-out"); if (!o) return;
  const t = `${dot(g("ab-back", "why this topic matters, in one sentence"))} ${dot(g("ab-gap", "what is not known"))} ${dot(g("ab-did", "what you did: method, sample, how many"))} ${dot(g("ab-found", "your main result, with a number"))} ${dot(g("ab-means", "what it means and for whom"))}`;
  out("ab-out", t); const n = words(t.replace(/\[[^\]]*\]/g, ""));
  marks($("#ab-marks"), [[n >= 120 && n <= 250, `${n} words. Most journals allow 150 to 250.`], [/\d/.test(V("ab-found")), "Your result has a number"], [!/\[/.test(t), "No gaps are left"], [!/in this paper|this study aims|we aim to/i.test(t), "It says what you found, not only what you tried to do"]]);
});
live(["rd-in"], () => {
  const t = V("rd-in"), o = $("#rd-out"); if (!o) return;
  if (!t) return card(o, "Paste a paragraph", "You get its sentence lengths and the words that slow a reader down.");
  const sent = t.split(/[.!?]+\s|\n/).map(s => s.trim()).filter(s => words(s) > 1), W = words(t);
  const lng = sent.filter(s => words(s) > 30), avg = sent.length ? W / sent.length : 0;
  const HEAVY = [[/\b(utilis|utiliz)\w*/gi, "use"], [/\bin order to\b/gi, "to"], [/\bdue to the fact that\b/gi, "because"], [/\bit should be noted that\b/gi, "(cut it)"], [/\bthe present study\b/gi, "this study, or we"], [/\ba number of\b/gi, "several, or the number"], [/\bwith regard to\b/gi, "about"], [/\bin the literature\b/gi, "name the papers"], [/\bnovel\b/gi, "say what is new"], [/\bvery\b|\bquite\b|\brather\b/gi, "(cut it)"], [/\bhas been shown to\b/gi, "shows"], [/\bwas performed\b|\bwere performed\b/gi, "we did"]];
  const hits = []; HEAVY.forEach(([re, b]) => { const m = t.match(re); if (m) hits.push(`“${m[0]}” → ${b}`); });
  const pas = (t.match(/\b(was|were|been|is|are)\s+\w+(ed|en)\b/gi) || []).length;
  card(o, `${W} words, ${sent.length} sentences`, [`Average sentence: ${rnd(avg, 1)} words. ${lng.length ? `${lng.length} sentence${lng.length > 1 ? "s are" : " is"} longer than 30 words. Cut those in two.` : "No sentence is longer than 30 words. Good."}`,
    `Passive forms: about ${pas}. Some are right in Methods. In the Introduction and Discussion, say who did what.`,
    hits.length ? "Words to change: " + hits.slice(0, 8).join("; ") + "." : "No heavy phrases found.",
    "Read it aloud. Where you run out of breath, the sentence is too long."]);
});

/* ---------- module: Fiji ---------- */
live(["sc-px", "sc-len", "sc-unit", "sc-bar"], () => {
  const px = N("sc-px"), len = N("sc-len"), u = V("sc-unit") || "µm", bar = N("sc-bar"), o = $("#sc-out"); if (!o) return;
  if (!(px > 0) || !(len > 0)) return card(o, "Type the two numbers", "Draw a line on the image of your calibration slide, then type its length in pixels and what it really is.");
  const ppu = px / len, barpx = isFinite(bar) ? bar * ppu : NaN;
  out("sc-macro", `// Fiji macro: set the scale, then add a scale bar\nrun("Set Scale...", "distance=${rnd(px, 3)} known=${rnd(len, 3)} unit=${u}");\nrun("Scale Bar...", "width=${isFinite(bar) ? rnd(bar, 2) : 20} height=6 font=18 color=White background=None location=[Lower Right] bold overlay");\n// measure what you selected\nrun("Set Measurements...", "area mean min integrated display redirect=None decimal=3");\nrun("Measure");`);
  card(o, `${rnd(ppu, 3)} pixels per ${u}`, [`One pixel is ${rnd(1 / ppu, 4)} ${u}.` + (isFinite(barpx) ? ` A ${rnd(bar)} ${u} scale bar is ${rnd(barpx, 1)} pixels long.` : ""),
    "Set this scale on every image from the same objective, and write the objective and the camera in your methods. A figure without a scale bar cannot be checked by anyone."]);
});

/* ---------- module: Prism and error bars ---------- */
live(["eb-in", "eb-kind"], () => {
  const v = (V("eb-in").match(/-?\d+(\.\d+)?/g) || []).map(Number), o = $("#eb-out"); if (!o) return;
  if (v.length < 2) return card(o, "Type at least two numbers", "Your measurements, separated by spaces or commas.");
  const n = v.length, m = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)), sem = sd / Math.sqrt(n);
  const tt = { 2: 12.71, 3: 4.303, 4: 3.182, 5: 2.776, 6: 2.571, 7: 2.447, 8: 2.365, 9: 2.306, 10: 2.262 }[n] || 1.96 + 2.4 / n, ci = tt * sem;
  card(o, `n = ${n}, mean = ${rnd(m, 3)}`, [`SD = ${rnd(sd, 3)} (how much the measurements spread). SEM = ${rnd(sem, 3)} (how precise the mean is). 95% CI = ${rnd(m - ci, 3)} to ${rnd(m + ci, 3)}.`,
    "SEM bars are always the shortest, so they look best and tell the reader least. Show the points themselves when n is small, which is what Prism's scatter plot does.",
    n <= 3 ? "With n = 3 you cannot judge a distribution. Show every point, and say whether these are separate experiments or repeats of one." : "Say in the legend what the bars are, and whether n counts experiments or technical repeats."]);
});

/* ---------- module: tools, file names ---------- */
live(["fn-date", "fn-proj", "fn-what", "fn-ver", "fn-who"], () => {
  const c = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, ""), o = $("#fn-out"); if (!o) return;
  const d = V("fn-date") ? V("fn-date").replace(/-/g, "") : "YYYYMMDD";
  const name = [d, c(V("fn-proj")) || "project", c(V("fn-what")) || "what", (V("fn-ver") ? "v" + V("fn-ver").replace(/\D/g, "") : "v01"), c(V("fn-who"))].filter(Boolean).join("_");
  out("fn-out", name + ".csv");
  marks($("#fn-marks"), [[!/\s/.test(name), "No spaces"], [!/[^\w.-]/.test(name), "Only letters, numbers, - and _"], [/^\d{8}/.test(name) || d === "YYYYMMDD", "Starts with the date, so files sort by themselves"], [/_v\d/.test(name), "Has a version number"], [name.length <= 60, `${name.length} characters (keep it under 60)`]]);
});
}
