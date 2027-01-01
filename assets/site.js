/* ---------- Change these three lines ---------- */
const SETTINGS = {
  formId: "YOUR_FORM_ID",   // the code at the end of your Formspree address, for example "xyzabcde"
  email: "udayarthmentors@gmail.com",
  instagram: ""             // your Instagram name without @
};
/* ---------------------------------------------- */

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
$$(".year").forEach(y => y.textContent = new Date().getFullYear());

// contact links appear only when they are filled in
const contact = $("#contact");
if (contact) {
  const add = (text, href) => { const a = document.createElement("a"); a.href = href; a.textContent = text; contact.append(a); };
  if (SETTINGS.email) add(SETTINGS.email, "mailto:" + SETTINGS.email);
  if (SETTINGS.instagram) add("Instagram @" + SETTINGS.instagram, "https://www.instagram.com/" + encodeURIComponent(SETTINGS.instagram) + "/");
}

// menu on small screens
const menu = $(".menu"), nav = $("#nav");
if (menu) {
  const set = open => { nav.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); menu.textContent = open ? "Close" : "Menu"; };
  menu.addEventListener("click", () => set(!nav.classList.contains("open")));
  nav.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { set(false); menu.focus(); } });
}

// home page: choose a country, get a new stamp
$$(".where button").forEach(b => b.addEventListener("click", () => {
  $$(".where button").forEach(x => x.setAttribute("aria-pressed", x === b));
  $$(".mail").forEach(m => { m.classList.toggle("on", m.id === b.dataset.to); m.classList.toggle("new", m.id === b.dataset.to); });
}));

// Japan page: sample email
$$(".states button").forEach(b => b.addEventListener("click", () => {
  $(".sheet").dataset.view = b.dataset.view;
  $$(".states button").forEach(x => x.setAttribute("aria-pressed", x === b));
}));

// course filters
const items = $$(".item"), pick = { goal: "all", kind: "all" };
if ($("#courses .filters")) {
  const filter = () => {
    let n = 0;
    items.forEach(i => { const ok = (pick.goal === "all" || i.dataset.goal.split(" ").includes(pick.goal)) && (pick.kind === "all" || i.dataset.kind === pick.kind); i.hidden = !ok; n += ok; });
    $(".none").hidden = n > 0;
    $("#courses .count").textContent = n === items.length ? `Showing all ${n}` : `Showing ${n} of ${items.length}`;
  };
  $$("#courses .filters fieldset").forEach(f => f.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    pick[f.dataset.group] = b.dataset.v;
    $$("button", f).forEach(x => x.setAttribute("aria-pressed", x === b));
    filter();
  }));
  filter();
}

// links from the modules can choose the topic and start the message
const ask = new URLSearchParams(location.search);
if ($("#form") && ask.has("topic")) {
  const s = $("#f-interest"), t = ask.get("topic"); if ([...s.options].some(o => o.value === t)) s.value = t;
  if (ask.has("note") && !$("#f-message").value) $("#f-message").value = ask.get("note").slice(0, 300);
}

// news: assets/news.json holds the calls. Closed calls go to the archive by themselves.
const stories = $("#stories");
if (stories) (async () => {
  const now = Date.now(), day = 864e5, el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const link = (text, href) => { const a = el("a", "", text); a.href = href; return a; };
  const long = d => { const [y, m, q] = d.slice(0, 10).split("-"); return `${+q} ${["January","February","March","April","May","June","July","August","September","October","November","December"][m - 1]} ${y}`; };
  let data;
  try { const r = await fetch("assets/news.json", { cache: "no-cache" }); if (!r.ok) throw 0; data = await r.json(); }
  catch { stories.replaceChildren(el("p", "", "The news did not load. Check your connection and open the page again.")); return; }
  const state = i => i.state || (i.closes && Date.parse(i.closes) < now) ? "old" : i.opens && Date.parse(i.opens) > now ? "soon" : "open";
  const end = i => i.closes ? Date.parse(i.closes) : Infinity;
  const all = data.items.filter(i => /^https:/.test(i.url)).map(i => ({ ...i, is: state(i) }));
  $("#checked").textContent = "Last checked " + long(data.checked);

  const left = i => { const n = Math.floor((end(i) - now) / day); return n < 1 ? "Closes in less than a day" : n === 1 ? "1 day left" : n + " days left"; };
  $("#next").replaceChildren(...all.filter(i => i.is === "open" && i.closes).sort((a, b) => end(a) - end(b)).slice(0, 5).map(i => {
    const li = el("li"), t = el("time", "", long(i.closes).replace(/ \d{4}$/, "")); t.dateTime = i.closes;
    const a = link(i.title, "#" + i.id); a.dataset.story = "";
    li.append(t, a, el("span", "", left(i))); return li;
  }));

  const show = { show: "open", field: "all" }, few = innerWidth < 700 ? 4 : 6, more = $("#more");
  let full = false;
  const draw = () => {
    const list = all.filter(i => i.is === show.show && (show.field === "all" || i.field.includes(show.field)))
      .sort((a, b) => show.show === "old" ? (b.closes ? end(b) : 0) - (a.closes ? end(a) : 0) : show.show === "soon" ? Date.parse(a.opens) - Date.parse(b.opens) : end(a) - end(b));
    $("#news-count").textContent = list.length === 1 ? "1 call" : list.length + " calls";
    more.hidden = full || list.length <= few;
    more.textContent = `Show all ${list.length} calls`;
    stories.replaceChildren(...(full ? list : list.slice(0, few)).map(i => {
      const s = el("article", "story " + i.is); s.id = i.id;
      const when = i.when ? i.when : (i.is === "old" ? "Closed on " : "Closes ") + long(i.closes) + (i.time && i.is !== "old" ? ", " + i.time : "");
      const go = el("p", "go"), ask = link("Ask us about this", "#ask");
      ask.dataset.country = i.country; ask.dataset.note = i.title;
      go.append(link("Official page", i.url), ask);
      s.append(el("h3", "", i.title), el("p", "place", `${i.kind}, ${i.place}`), el("p", "when", when), el("p", "", i.text), go);
      return s;
    }));
    if (!list.length) stories.append(el("p", "", "Nothing here at the moment. Try another field."));
  };
  const press = (group, v, all) => { full = !!all; show[group] = v; $$(`[data-news=${group}] button`).forEach(x => x.setAttribute("aria-pressed", x.dataset.v === v)); draw(); };
  $$("[data-news]").forEach(f => f.addEventListener("click", e => { const b = e.target.closest("button"); if (b) press(f.dataset.news, b.dataset.v); }));
  // a link to one call opens the right list first
  const reveal = id => { const i = all.find(x => x.id === id); if (!i) return; press("field", "all"); press("show", i.is, true); document.getElementById(id).scrollIntoView(); };
  document.addEventListener("click", e => { const a = e.target.closest("[data-story]"); if (a) press("field", "all"), press("show", "open", true); });
  more.addEventListener("click", () => { full = true; draw(); stories.children[few].querySelector("a").focus({ preventScroll: true }); });
  draw();
  if (location.hash.length > 1) reveal(decodeURIComponent(location.hash.slice(1)));
  if (location.hash === "#news") $("#news").scrollIntoView();
})();

const form = $("#form");
if (form) {
  // "Ask about" links choose the topic and the country in the form
  const choose = (select, text) => { const o = [...select.options].find(o => o.text === text); if (o) select.value = o.value; };
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-ask],[data-country]"); if (!a) return;
    if (a.dataset.ask) choose(form.elements.interest, a.dataset.ask);
    if (a.dataset.country) choose(form.elements.country, a.dataset.country);
    if (a.dataset.note && !form.elements.message.value) form.elements.message.value = "I would like to ask about: " + a.dataset.note + "\n";
    setTimeout(() => form.elements.name.focus({ preventScroll: true }), 500);
  });

  // send the form without leaving the page
  const status = $(".status");
  const say = (text, bad) => { status.textContent = text; status.classList.toggle("oops", !!bad); };
  form.action = "https://formspree.io/f/" + SETTINGS.formId;
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const data = new FormData(form);
    if (SETTINGS.formId === "YOUR_FORM_ID") {
      if (SETTINGS.email) {
        // no form service yet: the visitor sends the message from their own email
        const names = { message: "", name: "Name", email: "Email", level: "Where I am now", goal: "What I want next", country: "Where I want to go", field: "Research field", interest: "I am asking about" };
        const body = Object.entries(names).filter(([k]) => data.get(k)).map(([k, t]) => (t ? t + ": " : "") + data.get(k) + (t ? "" : "\n")).join("\n");
        const sub = encodeURIComponent("Question: " + data.get("interest")), txt = encodeURIComponent(body), to = encodeURIComponent(SETTINGS.email);
        say("One more step. Your message is ready. Send it from your own email to " + SETTINGS.email + ":");
        const row = document.createElement("span"); row.className = "ways";
        const way = (text, href, plain) => { const a = document.createElement(href ? "a" : "button"); a.className = "btn small" + (plain ? " plain" : ""); a.textContent = text; if (href) a.href = href; else a.type = "button"; row.append(a); return a; };
        const gm = way("Open in Gmail", "https://mail.google.com/mail/?view=cm&fs=1&to=" + to + "&su=" + sub + "&body=" + txt); gm.target = "_blank"; gm.rel = "noopener noreferrer";
        way("Open in my email app", "mailto:" + SETTINGS.email + "?subject=" + sub + "&body=" + txt, true);
        const cp = way("Copy the message", "", true); cp.addEventListener("click", async () => { try { await navigator.clipboard.writeText("To: " + SETTINGS.email + "\n\n" + body); cp.textContent = "Copied"; } catch { cp.textContent = "Could not copy"; } });
        status.append(row); gm.focus();
      } else say("Your question was not sent, because this form is not connected yet. Please come back soon.", true);
      return;
    }
    const button = $("button[type=submit]", form); button.disabled = true; say("Sending your question.");
    try {
      const r = await fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!r.ok) throw 0;
      form.reset(); say("Your question is sent. We will reply by email.");
    } catch { say("Your question was not sent. Check your connection and try again" + (SETTINGS.email ? ", or write to " + SETTINGS.email + "." : "."), true); }
    button.disabled = false;
  });
}
