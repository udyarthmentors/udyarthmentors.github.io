# Udyarth Mentors website

A plain HTML site for GitHub Pages. There is nothing to install or build.

| File | What it is |
| --- | --- |
| `index.html` | International home page |
| `japan.html` | Japan page |
| `learn/` | The modules and their start page: applications, India rules, skills and tools |
| `learn/documents.html`, `assets/docs.js` | The document maker: questions on the left, PDF and LaTeX on the right |
| `futari-nihongo/` | A full copy of the Futari Nihongo app |
| `404.html` | Shown when a page is not found |
| `assets/style.css` | Colours, fonts and layout for all pages |
| `assets/site.js` | Menu, stamps, filters and the question form |
| `assets/learn.css`, `assets/learn.js` | Style and working parts of the modules: builders, quizzes, planner, checklists |
| `assets/learn2.js` | Calculators of the training modules: sample size, kappa, PRISMA flow, diversity, grid box, scale and others |
| `assets/news.json` | The calls shown in The Udyarth Post on the home page |
| `assets/img/` | Pictures. The four `villain-` pictures were made with AI |

## Connect the form, email and Instagram

Open `assets/site.js`. Change the three lines at the top:

```js
formId: "YOUR_FORM_ID",   // from formspree.io
email: "udayarthmentors@gmail.com",
instagram: ""
```

Without a form ID, the form prepares the message and the visitor sends it from Gmail or another email app.
With a form ID from formspree.io, the form sends it directly.

## Add a call to the news

Open `assets/news.json` and copy one item. Change every line:

- `id`: short, new and without spaces
- `field`: `engineering`, `life` or both
- `closes`: date, time and time zone, for example `2027-01-21T23:59:00+01:00`. Use `null` and a `when` text if there is no closing date
- `opens`: only for a call that has not opened yet
- `url`: the official page, never another website's copy

Then change `checked` at the top to today's date. Closed calls move to the archive by themselves.

## The modules

Everything a visitor types stays in that visitor's browser. Nothing is sent to us, so nobody here can see or restore it.
The pages link to official sources. Check those links twice a year, because rules for each country change.

The document maker keeps all questions, the layout and the samples in `assets/docs.js`, in the list called `DOCS`.
Every sample person, paper and result there is invented.

To change a checklist question, open the page in `learn/` and search for `class="chk"`.

The modules are grouped on `learn/index.html`: applications, rules in India and integrity, and skills and tools.
Rules change. Check the official links in the biosafety, ethics and plagiarism modules twice a year, and update the text when a rule changes.

## Futari Nihongo

`futari-nihongo/` is a copy of the app's own public repository. When the app changes there, copy the new files here too.
Three address lines in its `index.html` point to this website. Keep them when you copy a new version.
Progress and payments are saved for each web address, so a learner should keep using the address where they started.

## Before you share the link

- Every person on the team list has agreed to be shown.
- The fees and dates are correct on both pages.
- The programme dates still match the official pages. They were checked on 25 December 2026.

## Put it online

On GitHub, open Settings, then Pages. Choose "Deploy from a branch", then `main` and `/ (root)`, and save.
