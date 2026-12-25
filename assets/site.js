/* ---------- Change these three lines ---------- */
const SETTINGS = {
  formId: "YOUR_FORM_ID",   // the code at the end of your Formspree address, for example "xyzabcde"
  email: "",                // for example "hello@example.com"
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
if ($(".filters")) {
  const filter = () => {
    let n = 0;
    items.forEach(i => { const ok = (pick.goal === "all" || i.dataset.goal.split(" ").includes(pick.goal)) && (pick.kind === "all" || i.dataset.kind === pick.kind); i.hidden = !ok; n += ok; });
    $(".none").hidden = n > 0;
    $(".count").textContent = n === items.length ? `Showing all ${n}` : `Showing ${n} of ${items.length}`;
  };
  $$(".filters fieldset").forEach(f => f.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    pick[f.dataset.group] = b.dataset.v;
    $$("button", f).forEach(x => x.setAttribute("aria-pressed", x === b));
    filter();
  }));
  filter();
}

const form = $("#form");
if (form) {
  // "Ask about" links choose the topic and the country in the form
  const choose = (select, text) => { const o = [...select.options].find(o => o.text === text); if (o) select.value = o.value; };
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-ask],[data-country]"); if (!a) return;
    if (a.dataset.ask) choose(form.elements.interest, a.dataset.ask);
    if (a.dataset.country) choose(form.elements.country, a.dataset.country);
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
        const body = [...data].filter(([k, v]) => v && k !== "_gotcha").map(([k, v]) => k + ": " + v).join("\n");
        location.href = "mailto:" + SETTINGS.email + "?subject=" + encodeURIComponent("Question: " + data.get("interest")) + "&body=" + encodeURIComponent(body);
        say("Your email app should open with the message ready. Press send there.");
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
