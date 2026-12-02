# Portfolio update: OpenNote and Monify

**Branch:** `claude/gifted-wright-3g0gzj`
**Date:** 2 December 2026

## Summary

Two projects, OpenNote and Monify, are now on the portfolio. Each one has its launch film and is sorted into the right sectors.

Before this change, every bit of the site's content came from Supabase. Without Supabase keys, the Work page was empty. These two projects are now built into the site, so they show up whether Supabase is connected or not.

## What was added

| | OpenNote | Monify |
|---|---|---|
| Launch film | 73-second launch film, with English subtitles | "What is money?" launch film (no sound) |
| Thumbnail | Film poster (a live page running inside the notebook) | Film poster |
| Visit link | opennote-neon-nine.vercel.app | monify.antideploy.app |
| GitHub link | github.com/Archemasachika7/opennote | None (repo is private) |
| Note on page | None | "Source code goes public soon" |
| Year / role | 2026 / Solo builder: product, design, engineering | 2026 / Solo builder: product, quant logic, engineering |
| Tags | Tech, Software, Machine Learning, Entrepreneurship | Business, Business Analytics, Data Science, Python, Software, Entrepreneurship |

Both projects appear in:
- Featured projects on the homepage
- The Work page, with a "▶ Launch film" label on each card
- Their own pages, `/work/opennote` and `/work/monify`, where the film plays in place of the main image
- The Career Map

## Sectors

| Work filter | Projects shown |
|---|---|
| Tech | OpenNote, Monify |
| Data / Analytics | OpenNote (on-device AI transcripts), Monify (quant backtesting) |
| Business | Monify |
| Miscellaneous (entrepreneurship) | OpenNote, Monify |
| Core, Core Consultancy | None (no engineering projects tagged yet) |

When Supabase is not connected, the filters and the Career Map use a built-in copy of the domain list from the Supabase setup file. This keeps the sector sorting working.

## Files changed

| File | Change |
|---|---|
| `data/projects.js` | New. The two projects plus the built-in domain list. |
| `lib/queries.js` | Adds the built-in projects to whatever Supabase returns. If Supabase has a project with the same name (`slug`), that version is used instead, so nothing shows twice. |
| `app/work/[slug]/page.jsx` and `project.module.css` | Shows the launch film (with subtitles if present) and the optional note. |
| `components/work/WorkCard.jsx` | Shows the "▶ Launch film" label and the note on Work cards. |
| `public/media/projects/` | The films, posters and OpenNote's subtitle file (about 24 MB). They are stored in the portfolio, so they work even if the other sites change. |

## Checks

- `next build` finishes without errors.
- I ran the site with no Supabase keys and opened it in a browser:
  - The Work page shows both projects.
  - Every sector filter shows the projects listed in the table above.
  - The homepage lists both projects.
  - Both project pages load, the OpenNote film loads (1920 px wide, 73.6 seconds, with subtitles) and the Monify film plays.
  - At phone width (390 px), the page does not scroll sideways.
- Not checked: the site with your real Supabase keys. I don't have them. If Supabase has its own OpenNote or Monify entries, those replace the built-in ones.

## Still to do

1. **When Monify goes public**, open `data/projects.js`. Under Monify, set `github_url: "https://github.com/Archemasachika7/monify"` and `note: null`.
2. **Connect Supabase** so your profile, education, resume and certificates show up. They still come only from Supabase. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel (see `.env.example`).
3. **Merge the branch** into `main` (or ask me to open a pull request) so the live site updates.
