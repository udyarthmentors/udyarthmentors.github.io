/* Udyarth Mentors: working parts for the 2027 modules (applications, publishing, Indian rules,
   computing, bench and field, research life). Everything a visitor types stays in this browser. */
{
const { $, $$, el, words, dot, cut, low, iso, long, day, add, today, flash } = window.UDM;
const V = id => { const e = document.getElementById(id); return e ? e.value.trim() : ""; };
const N = id => { const x = parseFloat(V(id)); return isFinite(x) ? x : NaN; };
const out = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
const lines = t => String(t || "").split("\n").map(x => x.trim()).filter(Boolean);
const rnd = (x, d = 2) => isFinite(x) ? String(+(+x).toFixed(d)) : "—";
const on = (attr, fn) => { const b = document.querySelector("[" + attr + "]"); if (b) b.addEventListener("click", () => fn(b)); };
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const mname = (m, y) => MONTHS[((m % 12) + 12) % 12] + " " + (y + Math.floor(m / 12));
const SENT = t => String(t || "").split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
const stem = k => k.replace(/_/g, " ").replace(/e$/, "");
const hasWord = (t, k) => new RegExp("\\b" + stem(k) + "(e|es|ed|ing|ement|ation|ations)?\\b", "i").test(t);
const HEAVY = { utilise: "use", utilize: "use", elucidate: "show", ascertain: "find out", commence: "start", terminate: "end", demonstrate: "show", endeavour: "try", endeavor: "try", facilitate: "help", methodology: "method", prior_to: "before", subsequently: "later", approximately: "about", numerous: "many", additionally: "also", furthermore: "also", moreover: "also", henceforth: "from now", aforementioned: "this", plethora: "many", paradigm: "model", leverage: "use", robust: "strong", novel: "new", myriad: "many" };
const EMPTY = ["it is worth mentioning", "it should be noted", "it is important to note", "due to the fact that", "in order to", "the present study", "a large number of", "in the field of", "as a matter of fact", "it can be seen that", "needless to say", "since childhood", "esteemed", "kindly do the needful", "revert back"];

/* ---------- 3. statement of purpose ---------- */
on("data-sp", () => {
  const f = V("sp-field"), m = V("sp-moment"), p1 = V("sp-p1"), p2 = V("sp-p2"),
    lab = V("sp-lab"), pap = V("sp-paper"), sk = V("sp-skill"), five = V("sp-five");
  if (!f || !m) return out("sp-out", "Fill in at least your field and the moment you met the problem.");
  const t = [];
  t.push(dot(m) + " That is when " + low(dot(f)).replace(/\.$/, "") + " stopped being a subject and became a question I wanted to answer.");
  t.push("");
  if (p1) t.push(dot(p1) + " What it taught me mattered more than the result: research is mostly the part nobody publishes.");
  if (p2) t.push("", dot(p2));
  t.push("");
  if (lab) t.push("This is why I am writing to " + cut(lab) + ". " + (pap ? dot(pap) + " " : "") + (sk ? dot(sk) : ""));
  t.push("");
  if (five) t.push(dot(five) + " This position is the step that makes that possible, and I would arrive ready to work.");
  const txt = t.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  out("sp-out", txt + "\n\n— — —\nThis is a skeleton, not your statement. Rewrite every sentence in your own voice, cut anything that is not true, and read it out loud before you send it.");
});
on("data-spcheck", () => {
  const t = V("sp-txt"); if (!t) return out("sp-check", "Paste your statement above first.");
  const w = words(t), ss = SENT(t), lng = ss.filter(s => words(s) > 30);
  const low_t = t.toLowerCase(), found = EMPTY.filter(p => low_t.includes(p));
  const heavy = Object.keys(HEAVY).filter(k => hasWord(t, k));
  const L = [];
  L.push(w + " words, " + ss.length + " sentences, average " + rnd(w / Math.max(ss.length, 1), 1) + " words a sentence.");
  L.push(w > 1100 ? "That is long for a statement of purpose. Most ask for 500 to 1000 words." : w < 350 ? "That is short. Most programmes expect 500 to 1000 words." : "That length is normal for a statement of purpose.");
  L.push(lng.length ? "\n" + lng.length + " sentence(s) over 30 words. Break them:\n" + lng.slice(0, 3).map(s => "  · " + s.slice(0, 90) + (s.length > 90 ? "…" : "")).join("\n") : "\nNo sentence is over 30 words. Good.");
  if (found.length) L.push("\nPhrases reviewers skip: " + found.join("; ") + ".\nDelete them and state the thing itself.");
  if (heavy.length) L.push("\nHeavy words you could make plain: " + heavy.map(k => k.replace("_", " ") + " → " + HEAVY[k]).join("; ") + ".");
  if (!/\d/.test(t)) L.push("\nThere is not a single number in this statement. Add the ones you have: months, samples, people trained, percentages.");
  L.push("\nIt cannot judge your science. Ask a person for that.");
  out("sp-check", L.join("\n"));
});

/* ---------- 4. letters of recommendation ---------- */
on("data-rq", () => {
  const n = V("rq-name"), r = V("rq-rel"), w = V("rq-what"), d = V("rq-date"), h = V("rq-how"), p = V("rq-point");
  if (!n || !w) return out("rq-out", "Fill in at least the referee's name and what you are applying for.");
  const when = d ? long(day(d)) : "[deadline]";
  out("rq-out", [
    "Subject: Request for a letter of recommendation — " + w,
    "",
    "Dear " + n + ",",
    "",
    "I hope you are well. " + (r ? "You " + low(dot(r)).replace(/\.$/, "") + ", and I am writing to ask" : "I am writing to ask") + " whether you would be willing to write a letter of recommendation for me.",
    "",
    "I am applying for " + cut(w) + ". The letter is due on " + when + ", and it is submitted " + (h || "as the programme instructs") + ".",
    "",
    "To make it easier I have attached my CV, my draft statement of purpose, and a one-page note of the work you saw me do." + (p ? " If it is useful, one thing I hope you might be able to speak about is " + low(cut(p)) + "." : ""),
    "",
    "If you do not feel able to write a strong letter, please tell me and I will ask someone else. I will send one short reminder about ten days before the deadline.",
    "",
    "Thank you for considering it.",
    "",
    "With respect,",
    "[your name]",
    "[your programme, department, institute]",
    "[your phone and email]"
  ].join("\n"));
});
on("data-bs", () => {
  const items = ["bs-1", "bs-2", "bs-3", "bs-4"].map(V).filter(Boolean);
  if (!items.length) return out("bs-out", "Write at least one specific thing your referee saw you do.");
  out("bs-out", ["Note for my referee — " + (V("bs-prog") || "[programme and deadline]"), "",
    "Things you saw me do:", ...items.map((x, i) => (i + 1) + ". " + dot(x)), "",
    "Attached: my CV, my draft statement, the programme page.",
    "Deadline and submission route: " + (V("bs-prog") || "[fill this in]"), "",
    "Thank you. I know the letter is your words, not mine; this is only to save you looking things up."
  ].join("\n"));
});

/* ---------- 7. funding calendar ---------- */
on("data-fc", () => {
  const sm = parseInt(V("fc-when"), 10), y = parseInt(V("fc-year"), 10), r = V("fc-route");
  if (!isFinite(sm) || !isFinite(y)) return out("fc-out", "Choose a starting month and type a year.");
  const base = (y * 12) + (sm - 1);
  const steps = {
    gov: [[16, "Read the official page for your category and download last year's guidelines"], [15, "List the labs or universities you would name"], [14, "Write to professors; ask whether they would accept you under this scholarship"], [13, "Book the English test if the scholarship needs one"], [12, "Order transcripts and start attestation"], [11, "Application window usually opens. Fill in the forms"], [10, "Ask referees, with four weeks of notice"], [9, "Submit, ahead of the closing date"], [8, "Written test or interview, where the scheme has one"], [6, "Results and placement"], [4, "Certificate of eligibility or equivalent, and the visa"], [2, "Flights, accommodation, money for the first month"], [0, "You start"]],
    uni: [[14, "Shortlist departments and read their vacancy or admission pages"], [13, "Write to two or three professors about fit and funding"], [12, "Book the English test if it is required"], [11, "Finish the CV and the statement"], [10, "Ask referees"], [9, "Applications usually open. Submit early in the window"], [7, "Interviews"], [6, "Offer, and the funding letter"], [4, "Visa, with the offer letter"], [2, "Housing and first-month money"], [0, "You start"]],
    prof: [[12, "Shortlist 10 to 15 labs and read three papers from each"], [11, "Write the first five emails, each one different"], [10, "Follow up once, then write to the next five"], [9, "Video call with interested professors"], [8, "Agree the topic, the dates and how it is paid for"], [7, "Apply to whichever scheme or position they name"], [5, "Formal offer or invitation letter"], [3, "Visa and entry documents"], [2, "Flights and first-month money"], [0, "You start"]]
  }[r] || [];
  out("fc-out", ["Working backwards from " + mname(sm - 1, y) + ":", "",
    ...steps.map(([m, t]) => {
      const idx = base - m; const yy = Math.floor(idx / 12), mm = idx % 12;
      return MONTHS[mm] + " " + yy + "  —  " + t;
    }),
    "", "These are the usual windows, not any one programme's dates. Open the official page, find the real deadline, and put it in your calendar with a reminder a month before."
  ].join("\n"));
});
on("data-mb", () => {
  const s = N("mb-st"), c = V("mb-cur") || "", sum = ["mb-rent", "mb-food", "mb-ins", "mb-tr"].map(N).map(x => isFinite(x) ? x : 0).reduce((a, b) => a + b, 0);
  if (!isFinite(s)) return out("mb-out", "Type the monthly amount first.");
  const left = s - sum, pc = s ? (left / s) * 100 : 0;
  out("mb-out", ["Stipend: " + s + " " + c, "Costs: " + sum + " " + c, "Left each month: " + rnd(left, 0) + " " + c + "  (" + rnd(pc, 0) + "% of the stipend)", "",
    left < 0 ? "This does not cover your costs. Ask about cheaper university housing, a fee waiver, or whether part-time work is allowed on your visa." :
      pc < 15 ? "This is tight. One unexpected cost will hurt. Check university housing and whether the insurance figure is right." :
        pc < 35 ? "Workable, with care. Keep two months of costs as a buffer before you fly." :
          "Comfortable. Keep a buffer anyway: the first month costs two to three times a normal month."].join("\n"));
});

/* ---------- 8. interview ---------- */
(() => {
  const c = $("#iv-clock"); if (!c) return;
  let left = 120, t = null;
  const show = () => c.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
  on("data-ivgo", b => {
    if (t) { clearInterval(t); t = null; flash(b, "Start 2 minutes"); b.dataset.label = "Start 2 minutes"; return; }
    b.textContent = "Stop";
    t = setInterval(() => { left--; show(); if (left <= 0) { clearInterval(t); t = null; c.textContent = "Time"; b.textContent = "Start 2 minutes"; } }, 1000);
  });
  on("data-ivreset", () => { if (t) { clearInterval(t); t = null; } left = 120; show(); });
  show();
})();
on("data-iv", () => {
  const q = V("iv-q"), d = V("iv-did"), f = V("iv-found"), l = V("iv-limit");
  if (!q) return out("iv-out", "Start with your question in one sentence.");
  out("iv-out", ["The 2-minute version, to say out loud:", "",
    "“The question I worked on was " + low(cut(q)) + ".",
    d ? "To answer it, " + low(dot(d)) : "",
    f ? "What I found was " + low(dot(f)) : "",
    l ? "The main limitation is " + low(cut(l)) + ", and that is what I would fix first if I continued.”" : "”",
    "", "Now say it with the timer running, without reading. When it fits in two minutes and sounds like speech, it is ready."].filter(Boolean).join("\n"));
});

/* ---------- 9. English ---------- */
on("data-eg", () => {
  const t = V("eg-test"), lv = V("eg-now"), tg = V("eg-target"), h = N("eg-hours");
  if (!isFinite(h) || h <= 0) return out("eg-out", "Type how many hours a week you can study.");
  const base = { low: 110, mid: 60, high: 28 }[lv] || 60;
  const wk = Math.max(2, Math.ceil(base / h));
  const name = { ielts: "IELTS Academic", toefl: "TOEFL iBT", duo: "the Duolingo English Test" }[t] || "the test";
  out("eg-out", ["Roughly " + base + " hours of focused work, which at " + h + " hours a week is about " + wk + " week" + (wk > 1 ? "s" : "") + ".", "",
    "A plan that fits " + name + ":",
    "  Week 1: one full timed practice test, then read the scoring rules for the weakest section.",
    "  Weeks 2 to " + Math.max(2, wk - 2) + ": four sessions a week. Two on the weakest section, one on writing, one on speaking out loud.",
    "  Every week: one essay under time, marked by somebody strict; two minutes of recorded speaking a day.",
    "  Last two weeks: two more full timed tests, at the same hour of day as the real one.",
    "", tg ? "Your target: " + tg + ". Check whether the programme also sets a minimum for each section, which is what most people miss." : "Find the exact score the programme needs, including any per-section minimum.",
    "", "Book the test early enough to retake it once. Scores usually expire after two years, counted from the application deadline."].join("\n"));
});
on("data-ae", () => {
  const t = V("ae-in"); if (!t) return out("ae-out", "Paste a sentence of your own first.");
  const ss = SENT(t), w = words(t), L = [];
  const heavy = Object.keys(HEAVY).filter(k => hasWord(t, k));
  const pass = (t.match(/\b(was|were|is|are|been|being)\s+\w+(ed|en)\b/gi) || []);
  L.push(w + " words in " + ss.length + " sentence(s).");
  const lng = ss.filter(s => words(s) > 25);
  if (lng.length) L.push("\n" + lng.length + " sentence(s) over 25 words. Split each one at the first “and” or “which”.");
  else L.push("\nSentence length is fine.");
  if (heavy.length) L.push("\nHeavy words: " + heavy.map(k => k.replace("_", " ") + " → " + HEAVY[k]).join("; ") + ".");
  if (pass.length) L.push("\nPassive constructions: " + pass.length + ". “We heated the sample” is shorter and clearer than “the sample was heated”. Most journals now accept “we”.");
  const emp = EMPTY.filter(p => t.toLowerCase().includes(p));
  if (emp.length) L.push("\nFiller to delete: " + emp.join("; ") + ".");
  if (!heavy.length && !pass.length && !lng.length && !emp.length) L.push("\nNothing flagged. Read it out loud as the final check.");
  out("ae-out", L.join("\n"));
});

/* ---------- 10. comparing labs ---------- */
on("data-lf", () => {
  const rows = [1, 2, 3].map(i => {
    const n = V("lf-n" + i); if (!n) return null;
    const s = ["a", "b", "c", "d", "e"].map(k => { const x = N("lf-" + k + i); return isFinite(x) ? Math.max(0, Math.min(5, x)) : 0; });
    return { n, s, t: s.reduce((a, b) => a + b, 0) };
  }).filter(Boolean);
  if (!rows.length) return out("lf-out", "Name at least one lab and score it.");
  const lab = ["Science", "Supervision", "Funding", "People", "Life"];
  rows.sort((a, b) => b.t - a.t);
  const L = rows.map(r => r.n + ": " + r.t + " of 25   (" + r.s.map((x, i) => lab[i] + " " + x).join(", ") + ")");
  const weak = rows.map(r => { const bad = r.s.map((x, i) => x <= 1 ? lab[i] : null).filter(Boolean); return bad.length ? r.n + " scores 1 or 0 on " + bad.join(" and ") + "." : null; }).filter(Boolean);
  out("lf-out", [...L, "", weak.length ? weak.join("\n") + "\nA very low score on supervision or people is the one people regret. A high total does not cancel it." : "No score is critically low.",
    "", "The totals are only as honest as the scores. Before you decide, talk to one current student in the top lab and ask them to rate the same five things."].join("\n"));
});

/* ---------- 11. moving ---------- */
on("data-mv", () => {
  const dep = N("mv-dep") || 0, rent = N("mv-rent") || 0, set = N("mv-set") || 0, live = N("mv-live") || 0, ins = N("mv-ins") || 0;
  const wait = parseInt(V("mv-pay"), 10) || 6;
  const total = dep + rent + set + live + ins;
  if (!total) return out("mv-out", "Type at least the rent and the deposit.");
  out("mv-out", ["You need about " + rnd(total, 0) + " before the first payment arrives.", "",
    "  Deposit and agency fee: " + dep,
    "  First rent: " + rent,
    "  Setting up: " + set,
    "  Living for the gap: " + live,
    "  Insurance and registration: " + ins,
    "", "Your first payment comes in about " + wait + " weeks, so this money must come with you or from family, not from the stipend.",
    wait >= 6 ? "\nA six to eight week gap is common. Ask the scholarship office for the exact payment date in writing, and ask whether an advance is possible." : "",
    "\nCarry some local cash for the first two days, and tell your Indian bank the dates you are travelling."].filter(Boolean).join("\n"));
});

/* ---------- 12. search builder ---------- */
on("data-fs", () => {
  const split = s => s.split(/[,;]/).map(x => x.trim()).filter(Boolean);
  const A = split(V("fs-a")), B = split(V("fs-b")), C = split(V("fs-c")), y = V("fs-years");
  if (!A.length || !B.length) return out("fs-out", "Give at least two concepts with their synonyms.");
  const q = t => /\s/.test(t) ? '"' + t + '"' : t;
  const grp = L => "(" + L.map(q).join(" OR ") + ")";
  const sets = [A, B].concat(C.length ? [C] : []);
  const plain = sets.map(grp).join(" AND ");
  const pub = sets.map(L => "(" + L.map(t => q(t) + "[tiab]").join(" OR ") + ")").join(" AND ") + (y ? ' AND ("' + y + '"[dp] : "3000"[dp])' : "");
  const sco = sets.map(L => "TITLE-ABS-KEY(" + L.map(q).join(" OR ") + ")").join(" AND ") + (y ? " AND PUBYEAR > " + (parseInt(y, 10) - 1) : "");
  out("fs-out", ["PubMed:", pub, "", "Scopus:", sco, "", "Web of Science or a general database:", plain, "",
    "Google Scholar (no truncation, fewer operators):", sets.map(grp).join(" "), "",
    "Run it, then write down: the database, this exact string, the date, and how many results. Without those four things nobody can repeat your search, including you.",
    "Check it finds three papers you already know. If it misses one, a synonym is missing."].join("\n"));
});

/* ---------- 14. paper plan ---------- */
on("data-ms", () => {
  const m = V("ms-msg"), figs = ["ms-f1", "ms-f2", "ms-f3", "ms-f4"].map(V).filter(Boolean), miss = V("ms-miss");
  if (!m) return out("ms-out", "Write the one sentence your paper says.");
  out("ms-out", ["THE ONE SENTENCE", dot(m), "",
    "THE FIGURES", ...(figs.length ? figs.map((f, i) => "Figure " + (i + 1) + ": " + dot(f)) : ["  (none listed yet — a paper needs three to six)"]), "",
    figs.length < 3 ? "Fewer than three figures. Most journals expect three to six for a full paper; fewer may suit a short report." : figs.length > 6 ? "More than six main figures. Some of this is supplementary, or it is two papers." : "That is a normal number of figures for a full paper.",
    "", miss ? "STILL TO DO\n" + dot(miss) + "\nDo this before you start writing the results, not after." : "",
    "", "WRITE IN THIS ORDER", "1. Figures and legends   2. Methods   3. Results   4. Discussion   5. Introduction   6. Abstract   7. Title",
    "", "Check each figure against the one sentence. If a figure does not support it, it is supplementary or it belongs to another paper."].filter(Boolean).join("\n"));
});

/* ---------- 16. reference list check ---------- */
on("data-rf", () => {
  const L = lines(V("rf-in"));
  if (!L.length) return out("rf-out", "Paste your reference list first.");
  const noYear = L.filter(r => !/(19|20)\d\d/.test(r));
  const noDoi = L.filter(r => !/10\.\d{4,9}\//.test(r) && !/arxiv|biorxiv|medrxiv|isbn|http/i.test(r));
  const seen = {}, dup = [];
  L.forEach(r => { const k = r.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 60); if (seen[k]) dup.push(r); seen[k] = 1; });
  const shrt = L.filter(r => r.length < 40);
  const out_ = [L.length + " references read.", ""];
  out_.push(noYear.length ? "No year found in " + noYear.length + ":\n" + noYear.slice(0, 5).map(r => "  · " + r.slice(0, 80)).join("\n") : "Every reference has a year.");
  out_.push("", noDoi.length ? "No DOI or link in " + noDoi.length + ". Add the DOI: it is how a reader, and a checking tool, finds the paper:\n" + noDoi.slice(0, 5).map(r => "  · " + r.slice(0, 80)).join("\n") : "Every reference carries a DOI or a link.");
  if (dup.length) out_.push("", "Possible duplicates: " + dup.length + ". Merge them in your reference manager, not by hand.");
  if (shrt.length) out_.push("", shrt.length + " entries look too short to be complete references.");
  out_.push("", "Now do the part no tool can do: open every DOI and check the title is the paper you meant, and that it says what you claim. Never cite a paper you have not opened, and never use a reference an AI tool produced without finding the DOI yourself.");
  out("rf-out", out_.join("\n"));
});

/* ---------- 19. journal check ---------- */
on("data-jq", () => {
  const ids = ["jq-1", "jq-2", "jq-3", "jq-4", "jq-5", "jq-6", "jq-7"];
  const vals = ids.map(i => parseInt(V(i), 10) || 0), score = vals.reduce((a, b) => a + b, 0);
  const flags = ["They approached you by email with flattery.", "You could not confirm the indexing on the database itself.", "They promise review or publication in days.", "You could not confirm the editorial board.", "The charge was not clear before submission.", "The scope covers unrelated fields.", "No COPE membership or DOAJ listing found."].filter((_, i) => vals[i]);
  out("jq-out", [score === 0 ? "Nothing flagged. This looks like a real journal. Still ask a senior colleague or your librarian before you submit." :
    score <= 2 ? "Two or fewer warning signs. Check these before you submit:" :
      score <= 4 ? "Several warning signs. Do not submit until a librarian or senior colleague has looked at it:" :
        "This has the pattern of a predatory journal. Do not submit. A paper published there is hard to undo and cannot be submitted elsewhere afterwards:",
  "", ...flags.map(f => "  · " + f), "",
    "The one check that settles most cases: search the journal's exact title on the Scopus source list, the Web of Science master list or PubMed itself. If it is not there, the logo on the journal's own page means nothing."].join("\n"));
});

/* ---------- 20. reply to reviewers ---------- */
on("data-rv", () => {
  const L = lines(V("rv-in"));
  if (!L.length) return out("rv-out", "Paste the reviewer comments, one per paragraph.");
  const o = ["Dear Editor,", "", "Thank you for the opportunity to revise our manuscript. We have addressed every comment below. Reviewer comments are in plain text and our responses follow each one, with the line numbers of the changes.", ""];
  L.forEach((c, i) => {
    o.push("Comment " + (i + 1) + ": " + c);
    o.push("Response: [agree, disagree with evidence, or explain what you could not do and what you did instead]");
    o.push("Change: [what you changed, and where — line numbers or figure numbers]");
    o.push("");
  });
  o.push("We believe the manuscript is stronger for these changes, and we thank the reviewers for their time.", "", "Yours sincerely,", "[corresponding author]");
  out("rv-out", o.join("\n"));
});

/* ---------- 21. peer review report ---------- */
on("data-pv", () => {
  const s = V("pv-sum"), g = V("pv-good"), maj = lines(V("pv-maj")), min = lines(V("pv-min")), rec = V("pv-rec");
  if (!s) return out("pv-out", "Start with your one-paragraph summary of the paper.");
  const o = ["Summary of the manuscript", s, ""];
  if (g) o.push("Strengths", g, "");
  o.push("Major points", ...(maj.length ? maj.map((x, i) => (i + 1) + ". " + dot(x)) : ["  (none)"]), "");
  o.push("Minor points", ...(min.length ? min.map((x, i) => (i + 1) + ". " + dot(x)) : ["  (none)"]), "");
  o.push("Recommendation: " + (rec || "—"), "");
  o.push("Before you send it, check three things: every point says what the authors should do, nothing identifies you unless you want it to, and nothing asks them to cite your own papers without a real reason.");
  if (!maj.length && rec === "Reject") o.push("\nYou recommend rejection with no major points listed. An editor cannot act on that. Give the reasons.");
  out("pv-out", o.join("\n"));
});

/* ---------- 24. animal numbers ---------- */
on("data-an", () => {
  const g = N("an-g"), n = N("an-n");
  if (!isFinite(g) || !isFinite(n) || g < 1 || n < 1) return out("an-out", "Type the number of groups and the number per group.");
  const tot = g * n, E = tot - g;
  out("an-out", ["Total animals: " + tot + "   (" + g + " groups × " + n + ")",
    "Resource equation E = total − groups = " + E, "",
    E < 10 ? "E is below 10. The study is probably too small to detect anything, and an underpowered study wastes every animal in it. Increase the number per group." :
      E > 20 ? "E is above 20. You are likely using more animals than you can justify. Reduce the number per group, or show a power calculation that requires this many." :
        "E is between 10 and 20, which is the usual range when you have no previous data for a power calculation.",
    "", "This is only a rough check for when you have no variability estimate. If you have pilot or published data, do a proper power calculation and present that to the committee instead. Either way, show the calculation in the application: “because the lab always uses ten” is refused."].join("\n"));
});

/* ---------- 25. trial readiness ---------- */
on("data-ct", () => {
  const ids = ["ct-1", "ct-2", "ct-3", "ct-4", "ct-5", "ct-6"];
  const names = ["written ethics committee approval for this protocol version", "CTRI registration with a number", "an approved consent form in the participants' language", "regulatory permission where it applies", "a written plan for adverse events", "separated identifiers and limited access"];
  const miss = ids.map((i, k) => parseInt(V(i), 10) === 1 ? null : names[k]).filter(Boolean);
  out("ct-out", miss.length ? ["Not ready to enrol. Missing:", "", ...miss.map(m => "  · " + m), "",
    "Registration is the one that cannot be fixed later: Rule 25 of the New Drugs and Clinical Trials Rules, 2019 requires registration in the CTRI before the first participant is enrolled, and a trial that has begun enrolling cannot be registered afterwards. Journals following the ICMJE policy will refuse it."].join("\n")
    : ["All six are in place. Before the first participant, also check:", "", "  · Everyone taking consent is trained and named", "  · The protocol version number on the consent form matches the approved one", "  · You know the 24-hour route for reporting a serious adverse event", "  · Source documents and a correction rule are agreed", "", "Keep the approval letter, the registration number and the protocol version together."].join("\n"));
});

/* ---------- 29. patent dates ---------- */
on("data-pt", () => {
  const d = V("pt-date"); if (!d) return out("pt-out", "Choose the filing date.");
  const f = day(d), m = (n) => { const x = new Date(f.getFullYear(), f.getMonth() + n, f.getDate()); return long(x); };
  out("pt-out", ["Filing date: " + long(f), "",
    "Complete specification, if you filed a provisional: by " + m(12),
    "  Miss this and the application is abandoned and the date is lost.",
    "Publication, automatic: about " + m(18) + "   (earlier if you file Form 9)",
    "Request for examination, Form 18: by " + m(31),
    "  31 months from the priority or filing date, whichever is earlier, for applications filed on or after 15 March 2024. Without it the application is deemed withdrawn.",
    "First examination report: comes after that; the reply period is usually six months, extendable by three on request.",
    "Renewal fees: payable every year from the third year.",
    "", "Put every one of these in your calendar with a reminder one month before, and tell your institute's IP cell. A missed patent date cannot be undone."].join("\n"));
});

/* ---------- 33. sequencing depth ---------- */
on("data-sd", () => {
  const kind = V("sd-kind"), g = N("sd-size"), len = N("sd-len"), pe = parseInt(V("sd-pe"), 10) || 1, r = N("sd-reads");
  if (!isFinite(r) || !isFinite(len)) return out("sd-out", "Type the read length and the number of millions of reads.");
  if (kind === "gen") {
    if (!isFinite(g) || g <= 0) return out("sd-out", "Type the genome size in megabases.");
    const bases = r * 1e6 * len * pe, cov = bases / (g * 1e6);
    out("sd-out", [rnd(r, 1) + " million " + (pe === 2 ? "read pairs" : "reads") + " × " + len + " bases" + (pe === 2 ? " × 2" : "") + " = " + rnd(bases / 1e9, 2) + " gigabases.",
      "Coverage of a " + g + " Mb genome: about " + rnd(cov, 1) + "×", "",
      cov < 10 ? "Below 10× is too thin for confident variant calling." : cov < 30 ? "Usable for some purposes; 30× is the usual target for human variant calling." : cov < 60 ? "A normal target for variant calling in a diploid genome." : "Deep. Useful for somatic variants, low-frequency alleles or assembly, and expensive otherwise.",
      "", "For bacterial assembly, 50 to 100× is usual. For human whole genomes, about 30×; for exomes, 100× over the target. Confirm with your sequencing facility."].join("\n"));
  } else {
    out("sd-out", [rnd(r, 1) + " million " + (pe === 2 ? "read pairs" : "reads") + " per sample.", "",
      r < 5 ? "Too few for most expression work." : r < 15 ? "Enough for counting well-expressed genes in a simple design; thin for low-expressed ones." : r < 35 ? "A normal depth for differential expression in a well-annotated organism: 20 to 30 million reads per sample." : "Deep. That level is for isoform work, novel transcript discovery or very low-expressed genes.",
      "", "For differential expression, more biological replicates beat more depth. Three replicates is the minimum anyone will accept; five is much better. If the budget is fixed, take replicates over reads.",
      pe === 2 ? "\nPaired-end is right for isoforms, fusions and assembly." : "\nSingle-end is usually enough for simple gene counting; use paired-end for isoforms, fusions or assembly."].join("\n"));
  }
});

/* ---------- 36. file names and README ---------- */
on("data-dn", () => {
  const clean = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const d = V("dn-date"), p = clean(V("dn-proj")), w = clean(V("dn-what")), v = clean(V("dn-ver"));
  if (!p && !w) return out("dn-out", "Type at least the project and what the file is.");
  const name = [d || iso(today()), p, w, v].filter(Boolean).join("_");
  out("dn-out", [name + ".csv", "", "Why this works:",
    "  · The date is YYYY-MM-DD, so files sort by time in every file browser.",
    "  · No spaces, no brackets, no #, no &. Scripts and servers handle these badly.",
    "  · Lower case only, so Windows and Linux agree about what the file is called.",
    "  · Underscores between parts, hyphens inside a part, so you can split the name in code.",
    "  · The version is at the end, never “final” or “final2”.",
    "", "Use the same rule for every file in the project, and write the rule in your README."].join("\n"));
});
on("data-rd", () => {
  const t = V("rd-title"), who = V("rd-who"), what = V("rd-what"), how = V("rd-how"), run = V("rd-run"), lic = V("rd-lic");
  if (!t) return out("rd-out", "Start with the project title.");
  out("rd-out", ["# " + t, "",
    "Last updated: " + long(today()), "",
    "## Who", who || "[names, institute, contact email, ORCID]", "",
    "## What these data are", what || "[three sentences: what was measured, on what, when]", "",
    "## How they were collected", how || "[instrument, protocol, settings, any approval numbers]", "",
    "## Folder structure",
    "    00_admin/     approvals, permits, the plan",
    "    01_raw/       never edited",
    "    02_processed/ made by scripts, can be remade",
    "    03_scripts/   the code",
    "    04_results/   figures and tables",
    "    05_docs/      drafts and notes", "",
    "## How to reproduce the results", run || "[which script to run first, then next]", "",
    "## Data dictionary", "See data_dictionary.csv: for every column, the name, what it means, the unit, the type, allowed values, and how missing values are written.", "",
    "## Missing values", "Empty cells mean not measured. Never 0, never -999.", "",
    "## Licence and reuse", lic || "[who may use these data and how]", "",
    "## Citation", "[paper or dataset DOI]"].join("\n"));
});

/* ---------- 37. reproducibility score ---------- */
on("data-rp", () => {
  const ids = ["rp-1", "rp-2", "rp-3", "rp-4", "rp-5", "rp-6"];
  const names = ["the analysis is in a script, not clicks", "it runs from raw data to the figure without manual steps", "software and package versions are recorded", "a random seed is set", "the code is in version control", "someone else has run it on another machine"];
  const v = ids.map(i => parseInt(V(i), 10) || 0), s = v.reduce((a, b) => a + b, 0);
  const miss = names.filter((_, i) => !v[i]);
  out("rp-out", [s + " of 6.", "",
    s === 6 ? "Somebody else could almost certainly get your number. Archive the code with a DOI when you publish." :
      s >= 4 ? "Close. The gaps are:" : s >= 2 ? "This would be hard for anyone else to repeat. The gaps are:" : "Right now, nobody could repeat this, including you in a year. Start here:",
    ...(miss.length ? ["", ...miss.map(m => "  · " + m)] : []),
    "", miss.length ? "Fix them in that order. The first two are worth more than the rest together." : "",
    "\nThe real test: make a new folder, copy in the raw data and the code, and run it. Do that before you submit."].filter(Boolean).join("\n"));
});

/* ---------- 38. randomisation ---------- */
on("data-rz", () => {
  const g = V("rz-g").split(/[,;]/).map(x => x.trim()).filter(Boolean), n = N("rz-n"), seed = N("rz-seed");
  if (g.length < 2 || !isFinite(n) || n < 1) return out("rz-out", "Give at least two group names and how many per group.");
  let s = (isFinite(seed) ? seed : 42) >>> 0 || 42;
  const rand = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const list = []; g.forEach(x => { for (let i = 0; i < n; i++) list.push(x); });
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  const codes = list.map((_, i) => "S" + String(i + 1).padStart(3, "0"));
  const key = list.map((x, i) => codes[i] + "  →  " + x);
  out("rz-out", ["Allocation list, seed " + (isFinite(seed) ? seed : 42) + " (write the seed in your notebook, so this list can be made again):", "",
    "Order of processing:", ...list.map((x, i) => "  " + String(i + 1).padStart(3, " ") + ".  " + codes[i] + "   " + x), "",
    "Blinding key — give this to a colleague and do not look at it until the measurements are done:", ...key.map(k => "  " + k), "",
    "Process the samples in the order above, not group by group. Randomise plate position and day as well. Print this, tape it into the notebook, and record every deviation."].join("\n"));
});

/* ---------- 40. primers and ddCt ---------- */
const primer = seq => {
  const s = seq.toUpperCase().replace(/\s|U/g, "");
  if (!s || /[^ATGC]/.test(s)) return null;
  const gc = (s.match(/[GC]/g) || []).length, len = s.length, gcp = gc * 100 / len;
  const tmW = 2 * (len - gc) + 4 * gc;                      // Wallace rule
  const tmG = 64.9 + 41 * (gc - 16.4) / len;                // GC% formula
  const tm = len < 14 ? tmW : (tmW + tmG) / 2;
  const run = /(.)\1{3,}/.exec(s);
  const clamp = /[GC]{4,}$/.test(s);
  const end3 = s.slice(-5), gcEnd = (end3.match(/[GC]/g) || []).length;
  return { s, len, gcp, tm, tmW, tmG, run: run ? run[0] : "", clamp, gcEnd };
};
on("data-pm", () => {
  const f = primer(V("pm-f")), r = primer(V("pm-r")), plen = N("pm-len");
  if (!f || !r) return out("pm-out", "Type both primers using only A, T, G and C.");
  const L = [];
  [["Forward", f], ["Reverse", r]].forEach(([n, p]) => {
    L.push(n + ": " + p.len + " bases, GC " + rnd(p.gcp, 0) + "%, Tm about " + rnd(p.tm, 0) + " °C  (Wallace rule " + rnd(p.tmW, 0) + " °C, GC formula " + rnd(p.tmG, 0) + " °C)");
    const w = [];
    if (p.len < 18 || p.len > 25) w.push("length outside 18 to 25");
    if (p.gcp < 40 || p.gcp > 60) w.push("GC outside 40 to 60%");
    if (p.run) w.push("a run of " + p.run.length + " × " + p.run[0]);
    if (p.clamp) w.push("four or more G/C at the 3′ end, which causes non-specific binding");
    if (p.gcEnd === 0) w.push("no G or C in the last five bases, which can bind weakly");
    L.push(w.length ? "   Warnings: " + w.join("; ") + "." : "   Nothing flagged.");
  });
  const d = Math.abs(f.tm - r.tm);
  L.push("", "Difference in Tm: " + rnd(d, 1) + " °C. " + (d <= 2 ? "Good." : d <= 4 ? "Acceptable, but aim for 2 °C or less." : "Too far apart. Redesign one primer."));
  L.push("Suggested starting annealing temperature: about " + rnd(Math.min(f.tm, r.tm) - 5, 0) + " °C. Run a gradient of ±5 °C around it the first time. A nearest-neighbour calculator, such as the one in Primer-BLAST or your enzyme supplier's tool, is more accurate than either formula here.");
  if (isFinite(plen)) L.push("", "Product " + plen + " bp. " + (plen < 70 ? "Very short; check it is not primer-dimer." : plen <= 200 ? "Good for qPCR." : plen <= 1000 ? "Fine for standard PCR; allow about one minute of extension per kilobase." : "Long: use a high-fidelity enzyme and a longer extension."));
  L.push("", "These melting temperatures come from the standard formulas and ignore salt and primer concentration. Trust a gradient PCR over any calculator, and always BLAST both primers before you order.");
  out("pm-out", L.join("\n"));
});
on("data-dd", () => {
  const t1 = N("dd-t1"), t2 = N("dd-t2"), c1 = N("dd-c1"), c2 = N("dd-c2");
  if ([t1, t2, c1, c2].some(x => !isFinite(x))) return out("dd-out", "Type all four Ct values.");
  const dT = t1 - t2, dC = c1 - c2, ddct = dT - dC, fold = Math.pow(2, -ddct);
  out("dd-out", ["ΔCt treated  = " + rnd(dT, 2) + "   (target − reference)",
    "ΔCt control  = " + rnd(dC, 2),
    "ΔΔCt         = " + rnd(ddct, 2),
    "Fold change  = 2^-ΔΔCt = " + rnd(fold, 2) + "×", "",
    fold > 1 ? "The target is about " + rnd(fold, 2) + " times higher in the treated sample." : fold < 1 ? "The target is about " + rnd(1 / fold, 2) + " times lower in the treated sample." : "No change.",
    "", "This assumes both reactions are close to 100% efficient. Check it with a standard curve: efficiency 90 to 110%, R² above 0.99. If not, use the efficiency-corrected method.",
    "One pair of Ct values is not a result. Use at least three biological replicates, at least two stable reference genes, and report as MIQE asks."].join("\n"));
});

/* ---------- 41. microscopy ---------- */
on("data-nq", () => {
  const na = N("nq-na"), wl = N("nq-wl"), mag = N("nq-mag"), cam = N("nq-cam");
  if (!isFinite(na) || !isFinite(wl) || na <= 0) return out("nq-out", "Type the numerical aperture and the wavelength.");
  const res = wl / (2 * na);               // nm, Abbe lateral
  const need = res / 2;                    // Nyquist, nm at the sample
  const L = ["Resolution limit (Abbe, lateral): about " + rnd(res, 0) + " nm = " + rnd(res / 1000, 3) + " µm.",
    "To record that detail you need pixels of about " + rnd(need, 0) + " nm at the sample, or smaller (Nyquist: sample at twice the finest detail)."];
  if (isFinite(mag) && isFinite(cam) && mag > 0) {
    const px = (cam * 1000) / mag;
    L.push("", "Your camera: " + cam + " µm pixels at " + mag + "× gives " + rnd(px, 0) + " nm per pixel at the sample.");
    L.push(px <= need ? "That samples finely enough. Good." :
      px <= need * 2 ? "A little coarse. You will lose some of the resolution the objective can give. Consider a camera relay lens or a higher magnification." :
        "Too coarse: you are throwing away most of the resolution you paid for. Use a higher magnification, a different camera, or accept that fine structure will not be measurable.");
    if (px < need / 3) L.push("Much finer than needed: you are collecting mostly noise and bleaching the sample for nothing.");
  }
  L.push("", "Axial resolution is always worse than lateral, roughly two to three times. For confocal z-stacks, set the step to about half the axial resolution.", "Record the objective, NA, immersion, wavelength, camera and pixel size in your methods. Without them the image cannot be interpreted by anyone else.");
  out("nq-out", L.join("\n"));
});

/* ---------- 45. grant budget ---------- */
on("data-gb", () => {
  const y = N("gb-years"), man = N("gb-man") || 0, cons = N("gb-cons") || 0, eq = N("gb-eq") || 0, tr = N("gb-tr") || 0, con = N("gb-con") || 0, oh = N("gb-oh") || 0;
  if (!isFinite(y) || y < 1) return out("gb-out", "Type the project length in years.");
  const rec = (man + cons + tr + con) * y, direct = rec + eq, ohv = direct * oh / 100, tot = direct + ohv;
  const fmt = n => "₹" + Math.round(n).toLocaleString("en-IN");
  out("gb-out", ["Budget over " + y + " year(s)", "",
    "  Manpower            " + fmt(man * y),
    "  Consumables         " + fmt(cons * y),
    "  Equipment           " + fmt(eq) + "   (one time)",
    "  Travel              " + fmt(tr * y),
    "  Contingency         " + fmt(con * y),
    "  ─────────────────────────────",
    "  Direct cost         " + fmt(direct),
    "  Overheads (" + oh + "%)     " + fmt(ohv),
    "  TOTAL               " + fmt(tot), "",
    eq > direct * 0.5 ? "Equipment is more than half the direct cost. Reviewers question this. Justify why existing facilities cannot be used, or ask for access instead." : "",
    man === 0 ? "No manpower. Most project schemes expect at least one fellow; check what your scheme allows." : "",
    con > cons * 0.15 ? "Contingency looks high. It is usually a small percentage of consumables." : "",
    "", "Check the current fellowship rates, the equipment rules and the overhead rate for your scheme with your institute's projects office. These are revised, and a budget built on last year's rates is sent back."].filter(Boolean).join("\n"));
});

/* ---------- 46. poster ---------- */
on("data-po", () => {
  const w = N("po-w"), h = N("po-h"), ti = N("po-title"), bo = N("po-body"), wd = N("po-words");
  if (!isFinite(ti) || !isFinite(bo)) return out("po-out", "Type the title and body font sizes in points.");
  const dist = pt => rnd(pt * 0.035, 1);   // rough: 1 pt readable per ~3.5 cm of distance
  const L = ["Title at " + ti + " pt: readable from about " + dist(ti) + " m.",
    "Body at " + bo + " pt: readable from about " + dist(bo) + " m.", ""];
  L.push(ti < 72 ? "Title too small. Use 72 to 120 pt so it reads across the room." : "Title size is fine.");
  L.push(bo < 24 ? "Body text too small. Use at least 24 pt, and 28 to 32 pt is better." : bo > 48 ? "Body text very large; you will not fit much, which may be exactly right." : "Body size is fine.");
  if (isFinite(wd)) L.push("", wd > 500 ? wd + " words is a paper on a wall. Aim under 300; cut everything the figures already say." : wd > 300 ? wd + " words is slightly over the usual 300. Look for a paragraph to turn into a figure caption." : wd + " words is a good amount for a poster.");
  if (isFinite(w) && isFinite(h)) {
    L.push("", "Size " + w + " × " + h + " cm." + (Math.abs(w - 84) < 3 && Math.abs(h - 119) < 4 ? " That is A0 portrait, the commonest." : " Check the conference's allowed size before printing."));
    L.push("Three columns suit a portrait poster; two suit a landscape one. Number the panels so the reading order is obvious.");
  }
  L.push("", "The real test: print one A4 page of the poster and read it at arm's length. If you cannot, nobody at two metres can.");
  out("po-out", L.join("\n"));
});

/* ---------- 47. talk timing and jargon ---------- */
on("data-tk", () => {
  const m = N("tk-min"), q = N("tk-q") || 0, s = N("tk-slides");
  if (!isFinite(m) || !isFinite(s) || s < 1) return out("tk-out", "Type the slot length and how many slides you have.");
  const talk = m - q, per = talk / s;
  out("tk-out", ["Slot " + m + " minutes, " + q + " for questions, so you speak for " + rnd(talk, 1) + " minutes.",
    s + " slides = " + rnd(per * 60, 0) + " seconds a slide.", "",
    per < 0.5 ? "Far too many slides. Most speakers need at least a minute a slide; cut to about " + Math.max(1, Math.round(talk)) + "." :
      per < 0.8 ? "Tight. Cut a few slides, or be sure the extra ones are single images you pass over quickly." :
        per > 2.5 ? "You have time to spare, or too few slides. Either add a result, or plan to go deeper on the main figure." :
          "That is a workable pace.",
    "", "Plan: about 1 minute to say why it matters, 2 for the problem, 2 for your question and approach, half the talk for results, 1 minute for what it means, then acknowledgements.",
    "Rehearse with a timer, standing, three times. Almost everybody overruns the first run by about a third.",
    "Prepare two or three extra slides after the end for the questions you expect."].join("\n"));
});
on("data-jg", () => {
  const t = V("jg-in"); if (!t) return out("jg-out", "Paste your abstract or your opening lines.");
  const ss = SENT(t), w = words(t);
  const lng = ss.filter(s => words(s) > 25);
  const big = (t.match(/\b[\p{L}]{13,}\b/gu) || []);
  const acr = Array.from(new Set(t.match(/\b[A-Z]{2,6}\b/g) || [])).filter(a => !["DNA", "RNA", "PCR", "AI", "USA", "UK", "HIV", "WHO"].includes(a));
  const heavy = Object.keys(HEAVY).filter(k => hasWord(t, k));
  const L = [w + " words, " + ss.length + " sentences, average " + rnd(w / Math.max(ss.length, 1), 1) + " words a sentence."];
  L.push("", lng.length ? lng.length + " sentence(s) over 25 words. In speech, nobody follows those. Split each at the first “and” or “which”." : "Sentence length is good for speaking.");
  if (acr.length) L.push("", "Acronyms a listener may not know: " + acr.slice(0, 10).join(", ") + ". Say each one in full the first time, or replace it.");
  if (big.length) L.push("", "Long words: " + Array.from(new Set(big)).slice(0, 8).join(", ") + ". Keep the ones that are genuinely technical, and explain each once.");
  if (heavy.length) L.push("", "Words with plainer equivalents: " + heavy.map(k => k.replace("_", " ") + " → " + HEAVY[k]).join("; ") + ".");
  L.push("", "Read it out loud. Where you run out of breath, the sentence is too long for a talk.");
  out("jg-out", L.join("\n"));
});

/* ---------- 48. bio ---------- */
on("data-bi", () => {
  const n = V("bi-name"), r = V("bi-role"), w = V("bi-work"), d = V("bi-done"), b = V("bi-before"), x = V("bi-extra");
  if (!n || !r) return out("bi-out", "Type at least your name and your role.");
  const s1 = n + " is a " + low(cut(r)) + (w ? ", working on " + low(cut(w)) : "") + ".";
  const s2 = s1 + (d ? " " + dot(d) : "") + (b ? " Before this, " + n.split(" ")[0] + " studied at " + cut(b) + "." : "");
  const s3 = s2 + (x ? " " + dot(x) : "") + " [ORCID: 0000-0000-0000-0000]";
  out("bi-out", ["SHORT — one line, for a conference programme or a talk announcement", s1, "",
    "MEDIUM — about 50 words, for a seminar host, a grant form or a journal", s2, "",
    "LONG — about 100 words, for your own page and for award forms", s3, "",
    "Keep all three in one file with your CV. Update them together twice a year, and after every paper.",
    "Write them in the third person for other people's pages, and in the first person on your own site."].join("\n"));
});

/* ---------- 49. career fit ---------- */
on("data-cp", () => {
  const v = ["cp-1", "cp-2", "cp-3", "cp-4", "cp-5", "cp-6", "cp-7"].map(i => parseInt(V(i), 10) || 0);
  const [deep, write, code, stable, rules, teach, move] = v;
  const P = [
    ["Academia: postdoc then faculty", deep * 2 + write + move * 2 - stable],
    ["Industry R&D", stable * 2 + deep + rules],
    ["Clinical research and regulatory", rules * 2 + stable * 2 + write],
    ["Data science and bioinformatics", code * 3 + stable + deep],
    ["Science communication, publishing, editing", write * 3 + teach],
    ["Policy, funding and administration", write * 2 + rules * 2 + stable],
    ["Patents and technology transfer", rules * 2 + write + deep],
    ["Teaching", teach * 3 + stable]
  ].sort((a, b) => b[1] - a[1]);
  const max = P[0][1] || 1;
  out("cp-out", ["Closest to what you said you enjoy:", "",
    ...P.slice(0, 4).map((p, i) => "  " + (i + 1) + ". " + p[0] + "   " + "█".repeat(Math.max(1, Math.round(p[1] / max * 12)))),
    "", "Least close: " + P[P.length - 1][0] + ".", "",
    "This is a conversation starter, not a verdict. Do one thing this month: find somebody doing the first one and ask them for twenty minutes. Ask what a Tuesday looks like, and what they wish they had known.",
    move < 1 ? "\nYou said you do not want to move country. That rules out very little in India, but an academic career usually asks for at least one move; plan around it early." : "",
    code >= 2 ? "\nYou like code: build one visible thing — a repository, a dashboard, an analysis of public data. In every path on this list, a thing you can show beats a line on a CV." : ""].filter(Boolean).join("\n"));
});

/* ---------- 51 to 70: is the offer enough? ---------- */
on("data-cost", () => {
  const box = document.getElementById("cc"); if (!box) return;
  const d = box.dataset, cur = d.cur || "", typPay = +d.pay || 0, typRent = +d.rent || 0, city = d.city || "that city";
  const pay = isFinite(N("cc-pay")) ? N("cc-pay") : typPay;
  const rent = isFinite(N("cc-rent")) ? N("cc-rent") : typRent;
  const other = isFinite(N("cc-other")) ? N("cc-other") : 0;
  if (!pay) return out("cc-out", "Type what you would be paid each month.");
  const left = pay - rent - other, pc = pay ? left * 100 / pay : 0, rpc = pay ? rent * 100 / pay : 0;
  const money = n => Math.round(n).toLocaleString("en-IN") + " " + cur;
  const L = ["Each month:", "  You get       " + money(pay), "  Rent and bills " + money(rent), other ? "  Everything else " + money(other) : "", "  ─────────────", "  Left over     " + money(left) + "   (" + rnd(pc, 0) + "% of what you get)", ""];
  L.push(rent ? "Rent takes " + rnd(rpc, 0) + "% of your money. Under 30% is comfortable, 30 to 40% is normal in an expensive city, over 45% is a problem." : "");
  L.push(left < 0 ? "This does not cover your life. Look for university housing, ask whether the award has a top-up, and check what health insurance costs on top."
    : pc < 15 ? "Very tight. One unexpected cost breaks it. Ask about cheaper university housing before you accept."
      : pc < 30 ? "Workable, with care, and nothing left to send home or to save."
        : "Comfortable for a research student, if health insurance is included. Check that it is.");
  if (typPay && Math.abs(pay - typPay) / typPay > 0.25) L.push("", "For comparison, a funded research student in " + city + " is usually paid about " + money(typPay) + " a month. Yours is " + (pay > typPay ? "higher" : "lower") + " than that, so ask why.");
  if (typRent && rent && rent < typRent * 0.6) L.push("", "That rent is well below the usual " + money(typRent) + " for " + city + ". Check it is a real, whole-month figure including bills.");
  L.push("", "Remember the first month costs two to three times a normal month: deposit, bedding, transport pass and the wait for the first payment.");
  out("cc-out", L.filter(x => x !== "").join("\n"));
});
}
