# benknight.me

@AGENTS.md

Personal site: Next.js 16 (pages router, Turbopack), React 19, MDX pages in `pages/`, Tailwind 3 with the typography plugin. Vercel deploys `master`.

## Reading list

`/reading` renders from `data/books.json`. Ben has Claude add and edit entries there directly; don't write entries into `pages/reading.mdx`.

- Entries are newest first. The page groups them by `year`, the year the book was finished or abandoned; `null` goes under "Long, long ago…". Leave `year` out while `status` is `"reading"`.
- Fields: `title`, `author`, `status` (`"reading"`, `"finished"` or `"abandoned"`), `finished` (see below), `rating` (out of 10, shown as "Recommend it: N/10"), `review` (plain text, not Markdown), `reread`, `readwiseId`, `coverUrl`.
- Ratings and reviews are Ben's own words. Never invent or reword them, and don't fill in ratings from Amazon or Goodreads.
- Whenever the list changes, set `lastUpdated` at the top of the file to today's date in the same format ("December 17, 2026"). The page and the home page show it.
- Finishing a book: move its entry to the top of that year's entries and set `status`, `year`, `finished`, and whatever rating or review Ben gives.
- `finished` is when the book was finished or abandoned: `"YYYY-MM-DD"`, or `"YYYY-MM"` when only the month is known. Use today's date unless Ben gives another. It must fall in the entry's `year` (the build fails otherwise). The list and the book's page show it as "Date read: November 2026".
- Older entries' months were estimated in December 2026 from the last Readwise highlight or the git commit that logged the book, and the rest have no date. Don't fill in more by guessing; change one only when Ben says so.
- A book's page is `/reading/<slug>`, with the slug made from its title (`lib/slugify.js`). Renaming a title changes its URL and which highlights file it reads, so rerun both syncs after renaming.

## Highlights from Readwise

`npm run sync:highlights` pulls book highlights from Readwise (`READWISE_TOKEN` in `.env`) and writes `data/highlights/<slug>.json` and `data/highlights/index.json`. Commit those files; don't edit them by hand. A book with highlights gets a "N highlights →" link on the list and a page at `/reading/<slug>`.

- Only books already on the list get highlights. The script prints Readwise books that aren't on it: mention them to Ben, but don't add them, since not every Kindle book gets finished.
- If a listed book doesn't match its Readwise book because the titles differ, add the `readwiseId` the script prints to that entry and rerun.
- Ben's own notes on highlights are private and never synced: the repo is public, so they must not reach `data/highlights/`. Don't add them back.
- Books or highlights tagged `private` in Readwise are skipped entirely. On a Kindle, a note of `.private` on a highlight adds that tag.

## Covers

`npm run sync:covers` downloads a cover for each book on the list into `public/covers/<slug>.jpg` (400px wide) and records its size in `data/covers.json`. Run it after adding or renaming a book, and commit both. It takes the Kindle cover from Readwise when there is one, otherwise searches Open Library, and only fetches covers that are missing.

- Look at each new cover before committing: Open Library sometimes picks a translation, a graphic novel or another book entirely.
- To fix a wrong or missing cover, set `coverUrl` on the entry to an image URL (for Open Library, `https://covers.openlibrary.org/b/id/<id>-L.jpg`) and rerun. A changed `coverUrl` is fetched again; `-- --all` downloads every cover again.

## Local development

`npm run dev` serves the site at http://localhost:4587. Vercel builds with Node 22.x (a project setting); Next 16 needs Node 20.9 or later.

- `next dev` keeps `AGENTS.md` up to date; commit it rather than deleting it.
- SVG imports become React components through the `@svgr/webpack` rule under `turbopack.rules` in `next.config.js`. There's no webpack config, because `next build` uses Turbopack and refuses one.
- `next/image` only serves the qualities listed in `images.qualities`; add a value there before using a new `quality` prop.
