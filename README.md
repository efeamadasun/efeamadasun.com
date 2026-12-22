# efeamadasun.com

Personal blog, built with Astro and hosted on GitHub Pages.

- `npm ci` installs, `SHOW_DRAFTS=1 npm run dev` previews with drafts, `npm run build` builds and checks the site.
- `npm run post -- draft.md` turns a finished text into a numbered post in `src/content/posts`.
- This repository is public, so only finished posts belong in it. Drafts live elsewhere.
- Settings live in `src/lib/site.mjs`. The contact address comes from a repository variable named `CONTACT_EMAIL`.
- A push to `main` builds and checks the site. It also deploys, once Pages is set to "GitHub Actions" and the repository variable `PUBLISHING_ENABLED` is `true`.
