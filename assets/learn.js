/* Udyarth Mentors: the working parts of the modules. Everything a visitor types stays in this browser. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem("udm:" + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("udm:" + k, JSON.stringify(v)); } catch {} }
};
const M = document.body.dataset.module || "";
const val = id => { const e = document.getElementById(id); return e ? e.value.trim() : ""; };
const words = t => (t.match(/[\p{L}\p{N}][\p{L}\p{N}'’.%-]*/gu) || []).length;
const dot = t => t && !/[.!?]$/.test(t) ? t + "." : t;
const cut = t => t.replace(/[.\s]+$/, "");
const low = t => !t || /^(I|[A-Z]\.|\w+[A-Z0-9]\w*)(?![a-z])/.test(t) ? t : t[0].toLowerCase() + t.slice(1);   // keeps I, E. coli, DNA
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const long = d => `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`, short = d => `${d.getDate()} ${MON[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
const day = s => { const [y, m, q] = s.split("-").map(Number); return new Date(y, m - 1, q); };
const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");

const flash = (b, t) => { const o = b.dataset.label || (b.dataset.label = b.textContent); b.textContent = t; clearTimeout(b.t); b.t = setTimeout(() => b.textContent = o, 1800); };
const copy = async (text, b) => {
  try { await navigator.clipboard.writeText(text); flash(b, "Copied"); }
  catch { const t = el("textarea"); t.value = text; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand("copy"); } catch {} t.remove(); flash(b, ok ? "Copied" : "Select the text and copy it"); }
};
const download = (name, text, type) => { const a = el("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const marks = (ul, list) => ul.replaceChildren(...list.map(([ok, t]) => el("li", ok ? "y" : "n", t)));
const csv = rows => "\uFEFF" + rows.map(r => r.map(c => '"' + String(c ?? "").replace(/"/g, '""').replace(/^([=+\-@])/, "'$1") + '"').join(",")).join("\r\n");
const print = node => { let p = $("#printout"); if (!p) { p = el("div"); p.id = "printout"; document.body.append(p); } const c = node.cloneNode(true); c.removeAttribute("id"); p.replaceChildren(c); document.documentElement.classList.add("printing"); window.print(); setTimeout(() => document.documentElement.classList.remove("printing"), 500); };

/* fields remember what was typed */
const fields = $$("[data-keep]");
fields.forEach(f => { const v = store.get(M + ":f:" + f.id); if (v != null) f.value = v; f.addEventListener("input", () => store.set(M + ":f:" + f.id, f.value)); });
const live = (ids, run) => { const list = ids.map(i => document.getElementById(i)).filter(Boolean); if (!list.length) return; list.forEach(f => f.addEventListener("input", run)); run(); };
document.addEventListener("click", e => {
  const c = e.target.closest("[data-copy]"); if (c) { const o = document.getElementById(c.dataset.copy); copy(o.value ?? o.textContent, c); }
  const k = e.target.closest("[data-clear]"); if (k) $$("[data-keep]", k.closest(".tool")).forEach(f => { f.value = f.tagName === "SELECT" ? f.options[0].value : ""; f.dispatchEvent(new Event("input", { bubbles: true })); });
});

/* tabs */
$$("[data-tabs]").forEach(t => {
  const bs = $$(":scope > .chips > .chip", t), ps = $$(":scope > .panel", t);
  const show = i => { bs.forEach((b, j) => b.setAttribute("aria-pressed", i === j)); ps.forEach((p, j) => p.hidden = i !== j); };
  bs.forEach((b, i) => b.addEventListener("click", () => show(i))); show(0);
});

/* questions with one good answer */
$$(".quiz").forEach(q => {
  const out = $(".say2", q);
  $$(".chip", q).forEach(b => b.addEventListener("click", () => {
    $$(".chip", q).forEach(x => x.classList.remove("y", "n")); const ok = b.dataset.ok === "1";
    b.classList.add(ok ? "y" : "n"); out.textContent = (ok ? "Yes. " : "Not this one. ") + b.dataset.say;
  }));
});

/* sorting game */
$$(".sortbox").forEach(box => {
  const out = $(".say2", box), lis = $$(".sort li", box);
  const score = () => { const n = lis.filter(l => l.classList.contains("y")).length, d = lis.filter(l => l.dataset.done).length; out.textContent = d < lis.length ? `${d} of ${lis.length} sorted` : `${n} of ${lis.length} are right` + (n === lis.length ? ". Well done." : ". Change the red ones and try again."); };
  lis.forEach(l => $$(".chip", l).forEach(b => b.addEventListener("click", () => {
    $$(".chip", l).forEach(x => x.setAttribute("aria-pressed", x === b)); const ok = b.dataset.v === l.dataset.a;
    l.classList.toggle("y", ok); l.classList.toggle("n", !ok); l.dataset.done = 1; $(".why", l).textContent = (ok ? "" : "Look again. ") + l.dataset.why; score();
  })));
  score();
});

/* letter with notes */
$$(".letter button").forEach(b => b.addEventListener("click", () => { const w = b.nextElementSibling, open = w.hidden; w.hidden = !open; b.setAttribute("aria-expanded", open); }));

/* yes or no scores (lab fit) */
$$("[data-score]").forEach(box => {
  const out = $(".out", box), lis = $$(".sort li", box), say = JSON.parse(box.dataset.score);
  const run = () => { const y = lis.filter(l => l.dataset.v === "y").length, d = lis.filter(l => l.dataset.v).length; out.textContent = d < lis.length ? `${d} of ${lis.length} answered` : `${y} of ${lis.length}. ` + say.find(s => y >= s[0])[1]; };
  lis.forEach(l => $$(".chip", l).forEach(b => b.addEventListener("click", () => { $$(".chip", l).forEach(x => x.setAttribute("aria-pressed", x === b)); l.dataset.v = b.dataset.v; run(); })));
  $("[data-again]", box).addEventListener("click", () => { lis.forEach(l => { delete l.dataset.v; $$(".chip", l).forEach(x => x.setAttribute("aria-pressed", false)); }); run(); });
  run();
});

/* ---------- final checklist ---------- */
const stampDate = s => { const t = $$("text[data-d]", s), d = store.get("done:" + (s.dataset.m || M)); if (d) { const x = day(d); t[0].textContent = `${x.getDate()} ${MON[x.getMonth()].slice(0, 3).toUpperCase()}`; t[1].textContent = x.getFullYear(); } s.toggleAttribute("hidden", !d); s.style.display = d ? "" : "none"; };
const box = $(".final2");
if (box) {
  const lis = $$(".chk li", box), res = $(".result", box), key = "check:" + M, a = store.get(key, {});
  const text = l => $(".ask1", l).textContent.trim();
  const draw = () => {
    const yes = lis.filter(l => a[l.id] === "y"), no = lis.filter(l => a[l.id] === "n"), left = lis.length - yes.length - no.length;
    lis.forEach(l => { l.classList.toggle("n", a[l.id] === "n"); $(".yes", l).setAttribute("aria-pressed", a[l.id] === "y"); $(".no", l).setAttribute("aria-pressed", a[l.id] === "n"); });
    const all = yes.length === lis.length, b = $("b", res), p = $("p", res), ul = $("ul", res);
    b.textContent = all ? "All done. Your stamp is ready." : `${yes.length} of ${lis.length} done`;
    p.textContent = all ? "You answered yes to every question. Your stamp now has a postmark with today’s date." : left && no.length ? `${plural(left, "question")} without an answer, and ${no.length} not done yet:` : left ? `Answer the other ${plural(left, "question")} to see what is left.` : "This is what is left to do:";
    ul.replaceChildren(...no.map(l => { const li = el("li"), x = el("a", "", text(l)); x.href = $(".help a", l).getAttribute("href"); li.append(x); return li; }));
    $("[data-left]", res).hidden = !no.length;
    $$(".bar2 i").forEach(i => i.style.width = yes.length / lis.length * 100 + "%"); $$("[data-count]").forEach(c => c.textContent = `Checklist: ${yes.length} of ${lis.length} done`);
    if (all) { if (!store.get("done:" + M)) store.set("done:" + M, iso(today())); } else store.set("done:" + M, null);
    $$(".done").forEach(stampDate);
  };
  lis.forEach(l => $$(".yn button", l).forEach(b => b.addEventListener("click", () => { const v = b.classList.contains("yes") ? "y" : "n"; a[l.id] = a[l.id] === v ? undefined : v; store.set(key, a); draw(); })));
  $("[data-left]", res).addEventListener("click", e => copy("Still to do:\n" + lis.filter(l => a[l.id] === "n").map(l => "- " + text(l)).join("\n"), e.target));
  $("[data-reset]", res).addEventListener("click", () => { lis.forEach(l => delete a[l.id]); store.set(key, {}); draw(); lis[0].scrollIntoView({ block: "center" }); });
  draw();
} else $$(".done").forEach(stampDate);
/* modules page and home page: how far each module is */
$$("[data-how]").forEach(h => { const m = h.dataset.how, n = Object.values(store.get("check:" + m, {})).filter(v => v === "y").length, t = +h.dataset.n; if (n) h.textContent = n === t ? "Finished" : `${n} of ${t} checks done`; });

/* steps list shows where you are */
const nav = $$(".steps a"), secs = nav.map(a => $(a.getAttribute("href"))).filter(Boolean);
if (secs.length && "IntersectionObserver" in window) {
  const where = () => { let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .38) k = i; }); nav.forEach((a, i) => { a.classList.toggle("here", i === k); i === k ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current"); }); };
  addEventListener("scroll", () => { clearTimeout(where.t); where.t = setTimeout(where, 60); }, { passive: true }); where();
}

/* ---------- module 1: CV ---------- */
live(["b-verb", "b-what", "b-how", "b-size", "b-res"], () => {
  const v = val("b-verb"), w = cut(val("b-what")), h = cut(val("b-how")), s = cut(val("b-size")), r = cut(val("b-res"));
  const t = w || h || r ? dot(`${v} ${w || "[what]"}${h ? " using " + h : ""}${s ? ` (${s})` : ""}${r ? "; " + low(r) : ""}`) : "Your line appears here while you type.";
  $("#b-out").textContent = t;
  marks($("#b-marks"), [[w.length > 5, "It says what you made, measured or tested"], [h.length > 2, "It names a method, tool or language"], [/\d/.test(w + h + s + r), "It has a real number"], [r.length > 5, "It says what came out"], [!!w && words(t) <= 34, "It is short: 34 words or fewer" + (w ? ` (now ${words(t)})` : "")]]);
});
live(["n-first", "n-last", "n-doc"], () => { const c = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9-]+/g, ""); $("#n-out").textContent = [c(val("n-last")) || "Surname", c(val("n-first")) || "Firstname", val("n-doc") || "CV", new Date().getFullYear()].join("_") + ".pdf"; });

const cv = $("#cvtool");
if (cv) {
  const LIST = { edu: ["Education", ["Degree and subject", "University and country", "Dates", "Marks with the scale, thesis title or supervisor"]], res: ["Research experience", ["Project or role", "Lab, university or company", "Dates", "One result on each line. Start with a verb."]], pub: ["Publications and presentations", ["All authors, in the real order", "Title", "Journal or meeting, and year", "Status: published, accepted, submitted or preprint"]], awd: ["Awards and scholarships", ["Award", "Given by", "Year", ""]], ref: ["Referees", ["Name and title", "Position and university", "Email", ""]] };
  const ORDER = { b: ["edu", "res", "skills", "awd", "pub", "ref"], m: ["edu", "res", "pub", "skills", "awd", "ref"], p: ["edu", "res", "pub", "awd", "skills", "ref"], d: ["res", "pub", "edu", "awd", "skills", "ref"] };
  const blank = () => ({ stage: "b", name: "", head: "", mail: "", link: "", interest: "", skills: "", edu: [["", "", "", ""]], res: [["", "", "", ""]], pub: [], awd: [], ref: [] });
  const sample = () => ({ stage: "m", name: "Asha Rao (sample person)", head: "MSc student in Materials Chemistry", mail: "asha.rao@example.com", link: "orcid.org/0000-0000-0000-0000", interest: "Stability of perovskite films in humid air, and simple coating methods that work outside a glovebox.", skills: "Can do alone: spin coating, UV-vis, Python for plotting\nHave done with help: XRD, SEM sample preparation\nLanguages: English (fluent), Hindi (first language)",
    edu: [["MSc Materials Chemistry", "Example University, India", "2025 to 2027", "CGPA 8.4 out of 10. Thesis with Dr B. Example: moisture damage in perovskite films"], ["BSc Chemistry", "Example College, India", "2022 to 2025", "81%. First class"]],
    res: [["Master’s thesis: perovskite films in humid air", "Example University", "Aug 2026 to now", "Prepared 18 films by spin coating and followed them for 30 days at three humidity levels\nFound the humidity level at which cracks start, using XRD and optical images\nWrote a Python script that measures crack area from photos"], ["Summer project: low-cost light meter", "Example Institute", "May to Jul 2025", "Built a light meter for less than 1,500 rupees and compared it with a lab instrument over 40 readings"]],
    pub: [["A. Rao, C. Example, B. Example", "Crack growth in perovskite films at room humidity", "Poster, Example Materials Meeting, 2026", "Presented"]], awd: [["State merit scholarship", "Government of Example", "2023", ""]], ref: [["Dr B. Example", "Associate Professor, Example University", "b.example@example.com", ""]] });
  let d = store.get("cv:data", null) || blank();
  const save = () => { store.set("cv:data", d); show(); };
  const field = (label, v, set, area, hint) => { const l = el("label", area ? "full" : "", label), i = el(area ? "textarea" : "input"); i.value = v; i.addEventListener("input", () => { set(i.value); save(); }); if (hint) l.append(el("span", "hint", hint)); l.append(i); return l; };
  const form = () => {
    const f = $("#cvform"); f.replaceChildren();
    const g = el("div", "grid2"), st = el("label", "full", "Where are you now?"), s = el("select"); [["b", "Bachelor’s student"], ["m", "Master’s student"], ["p", "PhD student, or applying for a postdoc"], ["d", "Postdoc or researcher"]].forEach(([v, t]) => { const o = el("option", "", t); o.value = v; s.append(o); }); s.value = d.stage; s.addEventListener("input", () => { d.stage = s.value; save(); }); st.append(s); g.append(st);
    g.append(field("Your name", d.name, v => d.name = v), field("Your position", d.head, v => d.head = v, 0, "For example: BTech student in Mechanical Engineering"), field("Email", d.mail, v => d.mail = v), field("One link", d.link, v => d.link = v, 0, "ORCID, Google Scholar, GitHub or LinkedIn"), field("Research interests", d.interest, v => d.interest = v, 1, "Two lines. Change them for each lab."), field("Skills", d.skills, v => d.skills = v, 1, "One group on each line, with your honest level")); f.append(g);
    Object.entries(LIST).forEach(([k, [title, names]]) => {
      f.append(el("h3", "", title));
      d[k].forEach((row, i) => { const e = el("div", "entry grid2"); names.forEach((n, j) => { if (n) e.append(field(n, row[j], v => row[j] = v, j === 3)); }); const x = el("button", "x", "Remove this entry"); x.type = "button"; x.style.padding = "0 .9rem"; x.style.justifySelf = "start"; x.addEventListener("click", () => { d[k].splice(i, 1); save(); form(); }); e.append(x); f.append(e); });
      const b = el("button", "btn plain small", d[k].length ? "Add another entry" : "Add an entry"); b.type = "button"; b.style.marginTop = "1rem"; b.addEventListener("click", () => { d[k].push(["", "", "", ""]); save(); form(); }); f.append(b);
    });
  };
  const lines = t => t.split("\n").map(x => x.trim()).filter(Boolean);
  const bold = (p, t) => { const last = d.name.replace(/\(.*\)/, "").trim().split(/\s+/).pop(); const i = last && last.length > 1 ? t.toLowerCase().indexOf(last.toLowerCase()) : -1; if (i < 0) return p.append(t); let a = i; while (a > 0 && t[a - 1] !== "," && !/^(and|&)\s/i.test(t.slice(a - 4, a))) a--; while (t[a] === " ") a++; let z = t.indexOf(",", i); if (z < 0) z = t.length; const b = el("strong", "", t.slice(a, z)); p.append(t.slice(0, a), b, t.slice(z)); };
  const show = () => {
    const c = $("#cvout"); c.replaceChildren(el("h4", "", d.name || "Your name"));
    if (d.head) c.append(el("p", "", d.head)); c.append(el("p", "", [d.mail, d.link].filter(Boolean).join("  |  ") || "Email  |  one link"));
    const sec = t => c.append(el("h5", "", t)); if (d.interest) { sec("Research interests"); c.append(el("p", "", d.interest)); }
    ORDER[d.stage].forEach(k => {
      if (k === "skills") { if (d.skills) { sec("Skills"); lines(d.skills).forEach(x => c.append(el("p", "", x))); } return; }
      const rows = d[k].filter(r => r.some(x => x.trim())); if (!rows.length) return; sec(LIST[k][0]);
      rows.forEach(r => { if (k === "pub") { const p = el("p"); bold(p, cut(r[0])); p.append((r[0] ? ". " : "") + [cut(r[1]), cut(r[2])].filter(Boolean).join(". ") + "." + (r[3] ? " " + dot(r[3]) : "")); c.append(p); return; }
        const h = el("p", "row2"), a = el("span"); a.append(el("strong", "", r[0]), r[1] ? ", " + r[1] : ""); h.append(a, el("span", "", r[2])); c.append(h);
        const ls = lines(r[3]); if (k === "res" && ls.length) { const ul = el("ul"); ls.forEach(x => ul.append(el("li", "", x))); c.append(ul); } else ls.forEach(x => c.append(el("p", "", x))); });
    });
    const t = c.innerText || c.textContent, n = words(t), pages = Math.max(1, Math.ceil(c.offsetHeight / c.offsetWidth / 1.38)); const res = d.res.flatMap(r => lines(r[3]));
    marks($("#cvmarks"), [[!!d.name && /@/.test(d.mail), "Name and email are at the top"], [!!d.link, "One link is at the top"], [!!d.interest && words(d.interest) <= 45, "Research interests are there and short"], [res.length >= 3, "At least three result lines"], [res.filter(x => /\d/.test(x)).length >= 2, "At least two lines have a number"], [pages <= { b: 2, m: 3, p: 4, d: 6 }[d.stage], `About ${plural(pages, "page")} (${n} words)`]]);
  };
  $("#cvsample").addEventListener("click", e => { if (d.name && !/sample person/.test(d.name) && !e.target.dataset.sure) { e.target.dataset.sure = 1; flash(e.target, "This replaces your text. Press again."); return; } delete e.target.dataset.sure; d = sample(); save(); form(); });
  $("#cvclear").addEventListener("click", e => { if (!e.target.dataset.sure) { e.target.dataset.sure = 1; flash(e.target, "Press again to clear all"); return; } delete e.target.dataset.sure; d = blank(); save(); form(); });
  $("#cvprint").addEventListener("click", () => print($("#cvout"))); $("#cvcopy").addEventListener("click", e => copy($("#cvout").innerText, e.target));
  form(); show();
}

/* ---------- module 2: letter ---------- */
const PEN = [
  [/respected (sir|madam|professor)[^,\n]*/gi, "Use “Dear Professor [family name]”."], [/dear (sir|madam)[^,\n]*/gi, "Find the person’s name and use it."], [/to whom(so)?(ever)? it may concern/gi, "Find the person’s name and use it."],
  [/\b(esteemed|prestigious|renowned|reputed|world[- ]class|eminent)\b/gi, "Praise says nothing about you. Name one thing the lab did."], [/\b(hard[- ]?working|quick learner|fast learner|team player|go[- ]getter|self[- ]motivated|dedicated)\b/gi, "Show it with one thing you did."],
  [/\b(passionate|passion)\b/gi, "Say what you did because of this interest."], [/since (my )?childhood/gi, "Start from your research, not from childhood."], [/\b(kindly (consider|do the needful|revert)|do the needful|revert back)\b/gi, "Ask one clear question."],
  [/\b(any (suitable )?(position|vacancy|opening|project))\b/gi, "Say exactly which position or project."], [/keen interest/gi, "Say what interests you, in one concrete line."], [/\b(dream (lab|university|country)|my dream)\b/gi, "Give a research reason."],
  [/\bperfect (fit|match|candidate)\b/gi, "Let the reader decide. Show the match."], [/under your (kind |able |esteemed )*guidance/gi, "Say what you want to learn, and from which method."], [/\b(very|really|extremely) (much )?(interested|excited)\b/gi, "Cut it, and give the reason."], [/\bbright future\b|\bgolden opportunity\b/gi, "Cut it."]
];
const pen = (text, out, list, lim) => {
  const hits = []; PEN.forEach(([re, why]) => { re.lastIndex = 0; let m; while ((m = re.exec(text))) hits.push([m.index, m[0].length, why]); }); hits.sort((a, b) => a[0] - b[0]);
  out.replaceChildren(); let p = 0; hits.forEach(([i, n]) => { if (i < p) return; out.append(text.slice(p, i), el("mark", "", text.slice(i, i + n))); p = i + n; }); out.append(text.slice(p));
  const n = words(text), sen = text.split(/[.!?]+\s/).filter(s => words(s) > 32).length, seen = new Set(), items = [];
  items.push([n >= lim[0] && n <= lim[1], `${n} words. Aim for ${lim[0]} to ${lim[1]}.`], [/dear (professor|prof\.?|dr\.?) (?!\[)[\p{L}]/iu.test(text), "It starts with “Dear Professor” or “Dear Dr” and a real name"], [/\b(paper|article|preprint|your (20\d\d|recent) )/i.test(text), "It names a paper or a piece of work by the lab"], [/\d/.test(text.replace(/20\d\d/g, "")), "It has a number from your own work"], [/\b(20\d\d|january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(text), "It gives dates"], [!sen, sen ? `${plural(sen, "sentence")} with more than 32 words. Cut in two.` : "No sentence is too long"], [!/\[[^\]]+\]/.test(text), "No empty [brackets] are left"]);
  hits.forEach(([i, l, why]) => { const w = text.slice(i, i + l); if (!seen.has(w.toLowerCase())) { seen.add(w.toLowerCase()); items.push([0, `“${w}”: ${why}`]); } });
  marks(list, items);
};
live(["l-prof", "l-pos", "l-me", "l-proof", "l-skill", "l-why", "l-learn", "l-from", "l-to", "l-fund", "l-name"], () => {
  const g = (id, b) => cut(val(id)) || `[${b}]`; const f = cut(val("l-fund"));
  $("#l-out").value = `Dear Professor ${g("l-prof", "family name")},\n\nI am applying for ${g("l-pos", "the position")}. I am ${g("l-me", "who you are")}.\n\nIn my best project so far, I ${g("l-proof", "what you did and what came out")}. For your work, the most useful thing I can already do is ${g("l-skill", "one skill")}.\n\nI chose your lab because ${g("l-why", "one specific reason")}. During this position I want to learn ${g("l-learn", "one method or idea")}.\n\nI am free from ${g("l-from", "start")} to ${g("l-to", "end")}.${f ? " " + f[0].toUpperCase() + f.slice(1) + "." : ""} My CV is attached, and I would be glad to answer your questions in a short call.\n\nYours sincerely,\n${g("l-name", "your name")}`;
  $("#l-out").dispatchEvent(new Event("input"));
});
if ($("#l-out")) { const c = () => { const n = words($("#l-out").value), b = ($("#l-out").value.match(/\[[^\]]+\]/g) || []).length; $("#l-count").textContent = `${n} words` + (b ? `, ${plural(b, "gap")} still to fill` : ", no gaps left") + "."; }; $("#l-out").addEventListener("input", c); c(); $("#l-send").addEventListener("click", () => { $("#r-in").value = $("#l-out").value; $("#r-in").dispatchEvent(new Event("input", { bubbles: true })); $("#r-in").closest(".tool").scrollIntoView(); }); }
live(["r-in"], () => { const t = $("#r-in").value, e = !t.trim(); $("#r-out").hidden = $("#r-marks").hidden = e; if (!e) pen(t, $("#r-out"), $("#r-marks"), [250, 400]); });
if ($("#r-bad")) $("#r-bad").addEventListener("click", () => { $("#r-in").value = "Respected Sir,\n\nI am very much interested in your esteemed lab and want to work under your kind guidance. I am a hardworking and passionate student and a quick learner. Since childhood I have had a keen interest in science, and Japan is my dream country.\n\nKindly consider me for any suitable position.\n\nYours faithfully,\nA student"; $("#r-in").dispatchEvent(new Event("input", { bubbles: true })); });

/* ---------- module 3: articles ---------- */
const TYPE = { new: ["Original research article", "You have your own data, so report it: Introduction, Methods, Results and Discussion. Write the Methods and Results first."], sys: ["Systematic review", "You have one narrow question, a team and time. Write the plan before you search, and report it with the PRISMA 2020 checklist."], sco: ["Scoping review", "You want a map of a wide field, with a written search plan and a second person. Report it with the PRISMA extension for scoping reviews."], nar: ["Narrative review", "You want to explain and connect a field. This is a good first review for a student with a supervisor. Use the six SANRA questions to check it."], min: ["Mini review", "You have little time, or the topic is young. Keep to one sharp question and the newest papers, and check the length that the journal allows."] };
if ($("#t-out")) { const a = {}; const run = () => { const k = a.data === "y" ? "new" : a.team === "y" && a.narrow === "y" ? "sys" : a.team === "y" && a.narrow === "n" ? "sco" : a.time === "n" ? "min" : a.time === "y" ? "nar" : null; const o = $("#t-out"); o.replaceChildren(); if (!k) return o.append("Answer the questions to see which article fits."); o.append(el("strong", "", TYPE[k][0] + ". "), TYPE[k][1]); };
  $$("#t-q li").forEach(l => $$(".chip", l).forEach(b => b.addEventListener("click", () => { $$(".chip", l).forEach(x => x.setAttribute("aria-pressed", x === b)); a[l.dataset.k] = b.dataset.v; run(); }))); run(); }
live(["q-topic", "q-sys", "q-angle", "q-from", "q-gap"], () => { const t = cut(val("q-topic")), s = cut(val("q-sys")), a = cut(val("q-angle")), y = val("q-from"), g = cut(val("q-gap")); $("#q-out").textContent = t || a ? `What do we know about the effect of ${low(a) || "[what changes it]"} on ${low(t) || "[topic]"}${s ? " in " + s : ""}? This review covers papers from ${y || "[year]"} to now. ${g ? `A new review is useful because ${low(g)}.` : ""}` : "Your question appears here while you type."; marks($("#q-marks"), [[!!t && !!a, "It names one topic and one thing that changes it"], [!!s, "It names the system, material, organism or group of people"], [/^\d{4}$/.test(y), "It has a start year"], [words(g) >= 5, "It says what the last reviews did not cover"]]); });
live(["s-a", "s-b", "s-c", "s-not", "s-year"], () => {
  const grp = id => val(id).split(",").map(x => x.trim().replace(/"/g, "")).filter(Boolean), gs = ["s-a", "s-b", "s-c"].map(grp).filter(g => g.length), no = grp("s-not"), y = /^\d{4}$/.test(val("s-year")) ? val("s-year") : "", q = x => /[\s-]/.test(x) ? `"${x}"` : x, now = new Date().getFullYear();
  const pm = gs.map(g => "(" + g.map(x => q(x) + "[tiab]").join(" OR ") + ")").join(" AND ") + (no.length ? " NOT (" + no.map(x => q(x) + "[tiab]").join(" OR ") + ")" : "") + (y ? ` AND ${y}:${now}[dp]` : "");
  const core = gs.map(g => "(" + g.map(q).join(" OR ") + ")").join(" AND "), nn = no.length ? " AND NOT (" + no.map(q).join(" OR ") + ")" : "";
  const sc = `TITLE-ABS-KEY(${core}${nn})` + (y ? ` AND PUBYEAR > ${y - 1}` : ""), ws = `TS=(${core}${no.length ? " NOT (" + no.map(q).join(" OR ") + ")" : ""})` + (y ? ` AND PY=(${y}-${now})` : ""), gg = gs.map(g => { const c = g.filter(x => !x.includes("*")); return c.length ? c : g.map(x => x.replace(/\*/g, "")); }).map(g => g.length > 1 ? "(" + g.slice(0, 3).map(q).join(" OR ") + ")" : q(g[0])).join(" ") + no.slice(0, 2).map(x => " -" + q(x)).join("");
  [["s-pm", pm], ["s-sc", sc], ["s-ws", ws], ["s-gs", gg]].forEach(([id, t]) => document.getElementById(id).textContent = gs.length ? t : "Type your words first."); $("#s-go").href = gs.length ? "https://pubmed.ncbi.nlm.nih.gov/?term=" + encodeURIComponent(pm) : "https://pubmed.ncbi.nlm.nih.gov/"; $("#s-go2").href = gs.length ? "https://scholar.google.com/scholar?q=" + encodeURIComponent(gg) : "https://scholar.google.com/";
});
live(["p-db", "p-other", "p-dup", "p-title", "p-nofull", "p-full"], () => { const n = id => Math.max(0, parseInt(val(id), 10) || 0), f = n("p-db") + n("p-other"), a = f - n("p-dup"), b = a - n("p-title"), c = b - n("p-nofull"), z = c - n("p-full"), o = $("#p-out"); o.textContent = !f ? "Type your numbers to see how many papers stay." : z < 0 || a < 0 || b < 0 || c < 0 ? "These numbers do not fit. You removed more papers than you had. Check them again." : `We found ${f} records. After we removed ${n("p-dup")} duplicates, we screened ${a} titles and abstracts and removed ${n("p-title")}. We looked for ${b} full texts and could not get ${n("p-nofull")}. We read ${c} full texts and removed ${n("p-full")}. The review includes ${z} papers.`; });
const grid = (id, cols, key, first) => {
  const t = document.getElementById(id); if (!t) return; let rows = store.get(key, null) || first(); const body = $("tbody", t);
  const draw = () => { body.replaceChildren(...rows.map((r, i) => { const tr = el("tr"); cols.forEach((c, j) => { const td = el("td"), n = el(c.options ? "select" : c.area ? "textarea" : "input"); if (c.area) n.rows = 2; if (c.options) c.options.forEach(o => n.append(el("option", "", o))); if (c.type) n.type = c.type; n.value = r[j] || (c.options ? c.options[0] : ""); n.setAttribute("aria-label", c.name + ", row " + (i + 1)); n.addEventListener("input", () => { r[j] = n.value; store.set(key, rows); t.dispatchEvent(new Event("rows")); }); td.append(n); tr.append(td); }); const td = el("td"), x = el("button", "x", "✗"); x.type = "button"; x.setAttribute("aria-label", "Remove row " + (i + 1)); x.addEventListener("click", () => { rows.splice(i, 1); store.set(key, rows); draw(); }); td.append(x); tr.append(td); return tr; })); t.dispatchEvent(new Event("rows")); };
  const api = { rows: () => rows, add: () => { rows.push(cols.map(() => "")); store.set(key, rows); draw(); $("tr:last-child :is(input,textarea)", body)?.focus(); }, draw, sort: f => { rows.sort(f); store.set(key, rows); draw(); } };
  $(`[data-add=${id}]`).addEventListener("click", api.add); $(`[data-csv=${id}]`).addEventListener("click", e => { download(id + ".csv", csv([cols.map(c => c.name), ...rows.map(r => cols.map((c, j) => r[j] || (c.options ? c.options[0] : "")))]), "text/csv"); flash(e.target, "Saved"); }); draw(); return api;
};
grid("papers", ["Paper", "Question", "Method", "Main finding", "Agrees or disagrees with"].map(name => ({ name, area: 1 })), "review:papers", () => [["", "", "", "", ""], ["", "", "", "", ""], ["", "", "", "", ""]]);
const PLAN = { nar: [["Abstract", 5, "Topic, question, main message"], ["Introduction", 12, "Why now, what older reviews missed, your question"], ["How we searched", 5, "Databases, words, years, what you kept"], ["Theme 1", 19, "The idea most papers agree on"], ["Theme 2", 19, "Where results differ, and why"], ["Theme 3", 17, "New methods or new evidence"], ["Open questions", 16, "What nobody knows yet, and how to test it"], ["Conclusion", 7, "The message in plain words"]], sys: [["Abstract", 6, "Use the PRISMA abstract list"], ["Introduction", 12, "Reason and exact question"], ["Methods", 27, "Plan, search, selection, data, quality of studies"], ["Results", 30, "Flow of papers, table of studies, findings"], ["Discussion", 20, "What it means, limits of the evidence"], ["Conclusion", 5, "Answer to the question"]], min: [["Abstract", 8, "Question and message"], ["Introduction", 17, "Why this question now"], ["Main idea 1", 27, "Strongest evidence"], ["Main idea 2", 25, "Evidence that does not fit"], ["Next steps", 15, "Two or three experiments"], ["Conclusion", 8, "One message"]], new: [["Abstract", 5, "Problem, method, main number, meaning"], ["Introduction", 15, "From the field to your gap to your question"], ["Methods", 25, "Enough detail to repeat it"], ["Results", 27, "One finding for each figure"], ["Discussion", 23, "Meaning, limits, compare with others"], ["Conclusion", 5, "What changes now"]] };
live(["o-type", "o-len"], () => { const n = +val("o-len"), b = $("#o-body"); $("#o-show").textContent = n.toLocaleString("en") + " words"; b.replaceChildren(...PLAN[val("o-type")].map(([t, p, w]) => { const r = el("tr"), h = el("th", "", t); h.scope = "row"; const a = el("td", "", Math.round(n * p / 1000) * 10 + " words"), c = el("td", "", w); a.dataset.l = "Length"; c.dataset.l = "What goes in"; r.append(h, a, c); return r; })); });
live(["v-com", "v-agree", "v-did", "v-where"], () => { const a = val("v-agree"), d = cut(val("v-did")), w = cut(val("v-where")); $("#v-out").textContent = `Comment: ${val("v-com") || "[copy the reviewer’s words here]"}\n\nReply: Thank you for this comment. ` + (a === "yes" ? `We agree. We ${d ? low(d) : "[what you changed]"}${w ? ` (${w})` : " ([page and line])"}.` : a === "part" ? `We see the point. We ${d ? low(d) : "[what you changed or explained]"}${w ? ` (${w})` : " ([page and line])"}, and we now say clearly what our data cannot show.` : `We kept the original text, because ${d ? low(d) : "[your reason, with a reference]"}. We now explain this in the paper${w ? ` (${w})` : " ([page and line])"}.`); });

/* the document maker (docs.js) uses these too */
window.UDM = { $, $$, el, store, words, dot, cut, low, iso, long, day, add, today, copy, download, marks, print, flash, PEN };

/* ---------- module 4: timeline ---------- */
const TASKS = {
  i: [[16, "Choose your topic and list 10 labs"], [14, "Read two papers from each of the best five labs"], [13, "Finish your CV", "Module 1"], [12, "Send the first five emails, each one different", "Module 5"], [10, "Follow up once, then write to the next five labs"], [8, "Ask two people for reference letters"], [7, "Agree on dates and a small project with the host"], [6, "Order your transcript and check that your passport is valid"], [5, "Write the cover letter or research plan", "Module 2"], [4, "Ask one researcher and one friend to read everything"], [3, "Correct the documents and fill in the form"], [2, "Check that the reference letters have arrived"], [1, "Submit. Do not wait for the last day"], [0, "Official deadline"], [-2, "Practise a 10-minute talk for the interview"]],
  p: [[40, "Choose two or three countries and see who funds PhDs there"], [36, "Check the English test rules and book a test if you need one"], [32, "List 10 to 15 labs and score them", "Module 5"], [28, "Send the first five emails to professors"], [26, "Follow up, and write to the next labs"], [24, "Talk with interested professors by video"], [20, "Write the first draft of the research proposal"], [16, "Finish the CV and the statement", "Modules 1 and 2"], [12, "Ask two or three people for reference letters"], [10, "Order transcripts, degree certificates and translations"], [8, "Ask your future supervisor to comment on the proposal"], [6, "Ask one researcher to read the whole application"], [4, "Fill in every form and check the fees"], [2, "Check that the reference letters have arrived"], [1, "Submit. Do not wait for the last day"], [0, "Official deadline"], [-3, "Prepare for the interview"]],
  d: [[36, "Write down two research ideas that are your own"], [32, "List five hosts and write to the first two", "Module 5"], [28, "Agree on one host and one idea"], [24, "Write a two-page outline with the host"], [20, "Check the rules: years since your PhD, where you lived, number of tries"], [16, "Finish the first full draft"], [12, "Get the host’s comments"], [10, "Ask for reference letters and letters of support"], [8, "Finish the budget, the ethics part and the data plan"], [6, "Ask the host institution for its own internal deadline"], [4, "Ask someone outside your field to read it"], [2, "Complete every form with the host institution"], [1, "Submit. Do not wait for the last day"], [0, "Official deadline"], [-4, "Plan what you will do if the answer is no"]]
};
if ($("#plan-list")) {
  const done = store.get("plan:done", {}); let list = [];
  const build = () => {
    const g = val("g-goal"), s = val("g-date"), name = val("g-name"), ul = $("#plan-list"), out = $("#plan-say"); ul.replaceChildren(); $("#plan-acts").hidden = true; if (!s) { out.textContent = "Choose a deadline to see your plan."; return; }
    const D = day(s), T = today(), left = Math.round((D - T) / 864e5), max = TASKS[g][0][0]; if (left < 0) { out.textContent = "This date has passed. Choose the next round."; return; }
    const tight = left < max * 7, rush = left < max * 4.2;
    if (rush) {
      const at = f => add(T, Math.floor(left * f)), mail = Math.floor(left * .12), short = [[at(0), "Ask your referees today. Write the deadline in the first line"], [at(0), "Read the list of documents. If you cannot get one of them in time, take the next round"], [at(.05), "Order transcripts, and check if you need an English test"], [at(.08), "Finish your CV", "Module 1"], [add(T, mail), "Write to the three labs that fit best, if you need a host", "Module 5"], [at(.45), g === "d" ? "Write the proposal together with your host" : "Write the letter or the plan", g === "d" ? "" : "Module 2"], [at(.65), "Let one person read everything"], [at(.78), "Correct the documents and fill in the form"], [at(.86), "Check that the reference letters have arrived"], [at(.93), "Submit. Do not wait for the last day"], [D, "Official deadline"]];
      if (left >= 35) short.push([add(T, mail + 14), "Send one short reminder, and write to the next labs", "Module 5"]);
      list = short.map(([d, t, m]) => ({ d, t, m })).sort((a, b) => a.d - b.d);
    } else list = TASKS[g].map(([w, t, m]) => ({ t, m, w, d: w <= 0 ? add(D, -w * 7) : tight ? add(T, Math.round(left * (1 - w / max))) : add(D, -w * 7) }));
    out.textContent = `${plural(left, "day")} until ${name ? name + ", " : ""}${long(D)}. ` + (tight ? (rush ? `A calm plan needs ${max} weeks, so this is a short plan with the most important steps. ` + (left < 21 ? "It is very tight. Think about the next round too." : "Start today.") : `A calm plan needs ${max} weeks, so every step here is a little shorter. Start today.`) : `You have enough time. Start on ${long(list[0].d)}, or earlier.`);
    ul.replaceChildren(...list.map(x => { const k = g + s + x.t, li = el("li", done[k] ? "ok" : ""), c = el("input"); c.type = "checkbox"; c.checked = !!done[k]; c.setAttribute("aria-label", "Done: " + x.t); c.addEventListener("change", () => { done[k] = c.checked; store.set("plan:done", done); li.classList.toggle("ok", c.checked); }); const t = el("time", "", short(x.d)); t.dateTime = iso(x.d); const sp = el("span", "", x.t); if (x.m) sp.append(el("small", "", "Help: " + x.m)); li.append(c, t, sp); return li; })); $("#plan-acts").hidden = false;
  };
  live(["g-goal", "g-date", "g-name"], build);
  $("#plan-copy").addEventListener("click", e => copy(list.map(x => long(x.d) + ": " + x.t).join("\n"), e.target));
  $("#plan-print").addEventListener("click", () => { const p = el("div", "sheetp"); p.append(el("h2", "", "My application plan" + (val("g-name") ? ": " + val("g-name") : ""))); list.forEach(x => p.append(el("p", "", "☐ " + long(x.d) + ": " + x.t))); print(p); });
  $("#plan-ics").addEventListener("click", e => { const z = d => iso(d).replace(/-/g, ""), esc = t => t.replace(/([\\;,])/g, "\\$1"), fold = l => l.replace(/(.{70})(?=.)/gu, "$1\r\n "), now = new Date().toISOString().replace(/[-:]|\.\d+/g, ""); const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Udyarth Mentors//Application plan//EN"]; list.forEach((x, i) => L.push("BEGIN:VEVENT", `UID:${z(x.d)}-${i}@udyarthmentors.github.io`, "DTSTAMP:" + now, "DTSTART;VALUE=DATE:" + z(x.d), "DTEND;VALUE=DATE:" + z(add(x.d, 1)), fold("SUMMARY:" + esc((val("g-name") ? val("g-name") + ": " : "") + x.t)), "END:VEVENT")); L.push("END:VCALENDAR"); download("application-plan.ics", L.join("\r\n") + "\r\n", "text/calendar"); flash(e.target, "Saved"); });
  (async () => { try { const r = await fetch("../assets/news.json"); if (!r.ok) return; const j = await r.json(), now = Date.now(); const c = j.items.filter(i => i.closes && !i.state && Date.parse(i.closes) > now).sort((a, b) => Date.parse(a.closes) - Date.parse(b.closes)).slice(0, 8); if (!c.length) return; const w = $("#g-calls"); w.append(...c.map(i => { const b = el("button", "chip", `${i.title}: ${short(day(i.closes.slice(0, 10)))}`); b.type = "button"; b.addEventListener("click", () => { $("#g-name").value = i.title; $("#g-date").value = i.closes.slice(0, 10); $("#g-goal").value = /postdoc/i.test(i.kind) && !/master/i.test(i.kind) ? "d" : "i"; ["g-name", "g-date", "g-goal"].forEach(k => document.getElementById(k).dispatchEvent(new Event("input", { bubbles: true }))); }); return b; })); w.parentElement.hidden = false; } catch {} })();
}
const track = grid("tracker", [{ name: "Lab or programme" }, { name: "Country" }, { name: "Deadline", type: "date" }, { name: "Status", options: ["Reading", "Email sent", "Reminder sent", "Talking", "Writing", "Submitted", "Interview", "Yes", "No"] }, { name: "Next step" }, { name: "Next date", type: "date" }], "plan:tracker", () => [["", "", "", "", "", ""], ["", "", "", "", "", ""]]);
if (track) { const say = () => { const r = track.rows().filter(x => x[0]), T = iso(today()), late = r.filter(x => x[5] && x[5] < T && !["Yes", "No"].includes(x[3])); $("#tracker-say").textContent = !r.length ? "Add your first lab or programme." : `${plural(r.length, "application")}. ` + (late.length ? "Late today: " + late.map(x => x[0]).join(", ") + "." : "Nothing is late today."); }; $("#tracker").addEventListener("rows", say); say(); $("#tracker-sort").addEventListener("click", () => track.sort((a, b) => (a[5] || "9").localeCompare(b[5] || "9"))); }

/* ---------- module 5: professors ---------- */
live(["y-paper", "y-saw", "y-add"], () => { const p = cut(val("y-paper")), s = cut(val("y-saw")), a = cut(val("y-add")); $("#y-out").textContent = p || s ? `I read your paper on ${p || "[topic]"}, and ${s ? low(s) : "[the one thing you noticed]"}. ${a ? `I would like to ${low(a)}.` : ""}` : "Your line for the email appears here while you type."; });
live(["e-prof", "e-want", "e-start", "e-topic", "e-paper", "e-saw", "e-me", "e-proof", "e-fund", "e-name", "e-link"], () => {
  const g = (id, b) => cut(val(id)) || `[${b}]`, f = cut(val("e-fund")), W = { intern: ["Research internship", "a research internship"], phd: ["PhD", "a PhD place"], postdoc: ["Postdoc", "a host for a postdoctoral fellowship"], visit: ["Short research visit", "a short research visit"] }[val("e-want") || "intern"];
  const sub = `${W[0]} from ${g("e-start", "month and year")}: ${g("e-topic", "your topic in 3 to 5 words")}`;
  const t = `Dear Professor ${g("e-prof", "family name")},\n\nI read your paper on ${g("e-paper", "topic of the paper")}, and ${low(g("e-saw", "the one thing you noticed"))}.\n\nI am ${g("e-me", "your level, subject and university")}. In my project I ${low(g("e-proof", "what you did and what came out"))}.\n\nI am looking for ${W[1]} from ${g("e-start", "month and year")}. ${f ? f[0].toUpperCase() + f.slice(1) + ". " : ""}Do you expect to have space in your group at that time?\n\nMy two-page CV is attached. Thank you for your time.\n\n${g("e-name", "Your name")}${val("e-link") ? "\n" + val("e-link") : ""}`;
  $("#e-sub").textContent = sub; $("#e-out").textContent = t; $("#e-mail").href = "mailto:?subject=" + encodeURIComponent(sub) + "&body=" + encodeURIComponent(t); const n = words(t);
  marks($("#e-marks"), [[!/\[/.test(t + sub), "No [gaps] are left"], [n >= 80 && n <= 190, `${n} words. Aim for 80 to 190.`], [words(sub) <= 14, "The subject is short"], [words(val("e-saw")) >= 6, "You say one specific thing about the paper"], [/\d/.test(val("e-proof")), "Your proof has a number"], [!PEN.some(([re]) => { re.lastIndex = 0; return re.test(t); }), "No empty praise or old phrases"]]);
});
live(["f-sent"], () => { const s = val("f-sent"), o = $("#f-out"); if (!s) { o.textContent = "Choose the day you sent the email."; return; } const work = (d, n) => { while (n > 0) { d = add(d, 1); if (d.getDay() % 6) n--; } return d; }; const a = work(day(s), 10), b = work(a, 7); o.textContent = `Send one short reminder on ${long(a)}.\nIf there is still no reply, move on after ${long(b)}.\nWrite to the next labs now. You don’t need to wait.`; });
if ($("#timer")) { const P = [["Who you are: name, university, subject", 20], ["Your best project: the question, what you did, what came out", 50], ["Why this lab: one paper, one idea", 30], ["What you want to do next, and your question", 20]]; let t = null, n = 120; const c = $("#timer"), s = $("#timer-say"), b = $("#timer-go"); const show = () => { c.textContent = `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`; let p = 120 - n, k = 0; while (k < P.length - 1 && p >= P[k][1]) p -= P[k++][1]; s.textContent = n ? "Now: " + P[k][0] : "Stop. Did you reach your question?"; }; b.addEventListener("click", () => { if (t) { clearInterval(t); t = null; b.textContent = "Start again"; n = 120; show(); return; } n = 120; show(); b.textContent = "Stop"; t = setInterval(() => { n--; show(); if (!n) { clearInterval(t); t = null; b.textContent = "Start again"; } }, 1000); }); show(); }
}
