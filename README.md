# Udyarth Mentors website

A plain HTML site for GitHub Pages. There is nothing to install or build.

| File | What it is |
| --- | --- |
| `index.html` | International home page |
| `japan.html` | Japan page |
| `404.html` | Shown when a page is not found |
| `assets/style.css` | Colours, fonts and layout for both pages |
| `assets/site.js` | Menu, stamps, filters and the question form |
| `assets/img/` | Pictures. The four `villain-` pictures were made with AI |

## Connect the form, email and Instagram

Open `assets/site.js`. Change the three lines at the top:

```js
formId: "YOUR_FORM_ID",   // from formspree.io
email: "",
instagram: ""
```

Until you add a form ID or an email, the form tells visitors that their question was not sent.

## Before you share the link

- Every person on the team list has agreed to be shown.
- The fees and dates are correct on both pages.
- The programme dates still match the official pages. They were checked on 25 December 2026.

## Put it online

On GitHub, open Settings, then Pages. Choose "Deploy from a branch", then `main` and `/ (root)`, and save.
