# sunithapatna.github.io

Source for **[sunithapatna.github.io](https://sunithapatna.github.io)**, the professional portfolio website of Sunitha Patna (Power Platform & Power BI Developer · Data & Analytics Consultant).

## Technology

Plain HTML, CSS and JavaScript. No framework, no build step, no backend. Hosted free on GitHub Pages.

| Path | Purpose |
|---|---|
| `index.html` | Single-page site: home, about, expertise, architecture explorer, projects, services, resume, contact |
| `assets/css/styles.css` | All styles; light/dark themes via CSS custom properties |
| `assets/js/data.js` | **Content data**: architecture layers and the project list |
| `assets/js/main.js` | Theme toggle, mobile nav, architecture explorer, project cards and filters, scroll reveal |
| `projects/_template/` | Case study page template (copy per project) |
| `assets/img/` | Favicon and social preview image |
| `404.html`, `robots.txt`, `sitemap.xml` | GitHub Pages and SEO support |

## Checks

| Command | What it does |
|---|---|
| `node tools/prerender.mjs` | Writes the project cards from `assets/js/data.js` into `index.html`, so they are visible without JavaScript. Run after editing `data.js`. |
| `node tools/check_site.mjs` | Broken internal links and anchors, page metadata, sitemap, Verify wording, privacy (no email or phone numbers) and pre-rendered cards |
| `node tools/check_site.mjs --external --manifest <url>` | Also requests every external link and compares the figures quoted for the Data Quality Framework with its published showcase manifest |

Both run in GitHub Actions on every push and weekly ([workflow](.github/workflows/site-checks.yml)).

## Adding a project

1. Add an entry to `projects` in `assets/js/data.js` with `status` set to `working`, `demo` or `prototype`, plus `problem`, `solution`, `results`, `limitations`, `tech`, `repo` and optionally `demo` and `image`.
2. Copy `projects/_template/` to `projects/<repository-name>/`, fill it in, remove its `noindex` line and set `caseStudy: "projects/<repository-name>/"` in the data entry.
3. Add the case study URL to `sitemap.xml`.

After editing `data.js`, run `node tools/prerender.mjs`.

Filters are generated automatically from each project's category and technologies. Projects with `status: "building"` are listed by name only under "Currently in development".

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Content rules

- Only verified results, real screenshots and working links.
- All portfolio projects use synthetic data; no employer code, client information or confidential material.
- No email address is published; LinkedIn is the contact channel.

## Credits

Icons: [Lucide](https://lucide.dev) (ISC). Fonts: Inter and Plus Jakarta Sans via Google Fonts (SIL Open Font License).
