# Udyarth Mentors website

A plain HTML site for GitHub Pages. There is nothing to install or build.

| File | What it is |
| --- | --- |
| `index.html` | International home page |
| `japan.html` | Japan page |
| `404.html` | Shown when a page is not found |
| `assets/style.css` | Colours, fonts and layout for both pages |
| `assets/site.js` | Menu, stamps, filters and the question form |
| `assets/news.json` | The calls shown in The Udyarth Post on the home page |
| `assets/img/` | Pictures. The four `villain-` pictures were made with AI |

## Connect the form, email and Instagram

Open `assets/site.js`. Change the three lines at the top:

```js
formId: "YOUR_FORM_ID",   // from formspree.io
email: "",
instagram: ""
```

Until you add a form ID or an email, the form tells visitors that their question was not sent.

## Add a call to the news

Open `assets/news.json` and copy one item. Change every line:

- `id`: short, new and without spaces
- `field`: `engineering`, `life` or both
- `closes`: date, time and time zone, for example `2027-01-21T23:59:00+01:00`. Use `null` and a `when` text if there is no closing date
- `opens`: only for a call that has not opened yet
- `url`: the official page, never another website's copy

Then change `checked` at the top to today's date. Closed calls move to the archive by themselves.

## Before you share the link

- Every person on the team list has agreed to be shown.
- The fees and dates are correct on both pages.
- The programme dates still match the official pages. They were checked on 25 December 2026.

## Put it online

On GitHub, open Settings, then Pages. Choose "Deploy from a branch", then `main` and `/ (root)`, and save.
