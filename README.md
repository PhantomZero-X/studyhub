# StudyHub

Free, on-demand study hub: **law** (general / international concepts), **accounting (IFRS)**, **programming**, **IT** and **networking**.
No accounts, no schedules. Live at https://phantomzero-x.github.io/studyhub/

- 330 hand-written questions (MCQ + reveal/self-graded), each with an explanation, levels beginner → college/exam
- Weak-spot tracking with a Leitner system (localStorage only), per-subject/topic stats, export/import progress as JSON
- Live questions per subject from the keyless Stack Exchange API (cached 15 min per browser; 300 req/day/IP limit)
- Curated free textbooks/courses per subject
- Static topic pages with answers (SEO), sitemap.xml, robots.txt, OG image generated at build (`/og.png`), keyboard shortcuts

## Develop

```bash
npm ci
npm run validate   # checks every question bank
npm run dev        # http://localhost:3000/studyhub/
npm run build      # static export to out/
```

## Add questions or a subject

- Questions: append to `data/questions/<subject>.json` (format in `data/validate.mjs`), then `npm run validate`.
- New subject: add it to `lib/subjects.ts`, create `data/questions/<slug>.json`, import it in `lib/questions.ts`, and add its topics to `data/validate.mjs`.

## Deploy

GitHub Pages via `.github/workflows/deploy.yml` (Settings → Pages → Source: GitHub Actions). Builds on every push to `main`.
