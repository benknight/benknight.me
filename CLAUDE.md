# benknight.me

@AGENTS.md

Personal site: Next.js 16 (pages router, Turbopack), React 19, MDX pages in `pages/`, Tailwind 4 with the typography plugin. Vercel deploys `master`.

Ben doesn't edit the code himself; agents do all of it.

## Shipping changes

- Small edits (copy, posts, reading list, assets) go straight to `master` and push; Vercel deploys it. No branch or PR unless Ben asks for one or the change is large or risky.
- Before pushing a code change, run `npm run build`; it is the only check (no tests, no lint). Content-only edits don't need it.
- Format with `npx prettier --write <files>` (config in `.prettierrc.json`). Only format the files you touched.

## Where things live

- `pages/*.mdx`: posts and pages, one file per URL (`pages/maine.mdx` is `/maine`). Each exports `meta` (`title`, plus `postDate` or `lastUpdated` as "December 18, 2026") and ends with `export default ({ children }) => <Layout meta={meta}>{children}</Layout>;`. Copy an existing post such as `pages/bias.mdx`. Optional link preview fields: `description`, `image` (a 1200×630 file in `public/`) and `imageAlt`.
- `pages/index.tsx`: the home page. Its post list is a hand-kept array of slugs in `getStaticProps`, sorted by date. A new post only shows on the home page once its slug is added there; leave a page out to keep it unlisted (`now`, `projects`, `resume`, `stuff`, `photos` and `old` are).
- `components/`: `Layout` (title and date header for MDX pages), `Colophon` (the bio bar that used to top every page; removed from all pages in December 2026 but kept so it can be put back), and the reading list components.
- `public/`: images and static files, served from the site root. `public/brokenh/` is a self-contained static gallery served at `/brokenh` (rewrite in `next.config.js`) and listed on the home page by hand in `pages/index.tsx`. Its old news posts live in `public/brokenh/news.json` (format in `news.js`): the ones marked `hi` show in the gallery's News section, and all of them at `/brokenh/news` (`news.html`).
- `public/brokenh/board.json`: the band's own posts from the old message board, shown in the gallery's From the board section (format in `board.js`). Word for word, typos included. Ben confirmed the authors and wants only the band's posts there, not fans' or his own.
- `public/brokenh/` images: `i/` and `layouts/*.jpg` are the originals; keep them. The page shows lighter WebP copies (`t/` and `layouts/<name>-<width>.webp`), and the viewer loads the original photo. After adding a photo or changing a layout JPEG, run `npm run brokenh:images` and commit the results. Photos are cached for a year (`headers` in `next.config.js`), so give a changed photo a new filename.
- `public/aimex/`: Ben's old AIM skin site, aim-expressions.com (2002 to 2005), recovered from the Internet Archive and shown inside a Windows XP desktop. Self-contained static files (`index.html`, `aim.js`, `aim.css`) served at `/aimex` (Ben's short name for the site) by a rewrite in `next.config.js`; `/aim-expressions`, its first address, redirects there. Listed on the home page by hand in `pages/index.tsx`.
  - Data: `expressions.json` (complete ones), `incomplete.json` (a part is missing), `credits.json` (who made each), `site.json` and `site/` (the old pages, by era). The header comment in `aim.js` explains the fields. Settings are constants near the top of `aim.js`, such as the expressions the page opens on (`TOP`: one at random each visit, from the old site's top 10 lists, as Ben asked). The story Notepad shows is in `index.html` (`#note`; line breaks count): Ben's own words, so don't write or reword it for him.
  - Images in `x/`, `site/img/` and `ui/` are static files. The first two are cached for a year, so give a changed image a new filename. The recovered originals must stay unaltered; anything made again is marked `rebuilt` in the data and labeled on the page.
  - Some expressions, news posts and personal details were left out on purpose, mostly for other people's privacy. Don't add them back, not even as unused data, and keep other people's emails, screen names and last names out.
  - The scripts and raw recovered files that made all this are only on Ben's Mac, not in this repo.
- `components/MaineFoliage*.tsx`, `lib/maineFoliage.ts` and `data/maine-foliage.json`: the maps, leaf piles and peak dates on `/maine`, all drawn from the weekly foliage reports in the data file. To add a report, append it with its date, headline, and one digit per entry in `pieces`: `color` 0 (very low) to 5 (past peak), `drop` 0 (very low) to 4 (near total), `-` when the report doesn't say (the page then keeps the area's last level that year, or past peak if it was at peak, as Ben asked; an optional `assumed` string overrides that where Ben confirmed another level). A new year gets its own column by itself; bump the year count in the post's title and its `lastUpdated` too, and remake `public/maine-preview-map.png` (the link preview: a large map, the title and the grid of maps) under a new filename, since apps cache the old one.
- `data/websites.json`, `components/Websites.tsx` and `public/websites/`: the sites Ben built, shown at `/websites`, newest first. `link` is only for a site still online as Ben built it: some of the old domains now belong to other people, or to spam (`maineusgbc.org`, `preventinghate.org`), so check a site before linking it. `archive` is a page here that shows an old copy. `role` is Ben's part: "Graphic design and code" where he did the visual design too, "Design", "Code", or "UX design and code" where he built the front end from someone else's mockups and made the layout and interaction choices himself. `designs` holds one screenshot per design, oldest first; several show as small pictures to switch between, each with a `label`, and `main` marks the one shown first (otherwise the last). Screenshots are 16:10 WebP, up to 1280 wide, cropped from the top. Never crop the sides: when a picture is wider than 16:10, extend its background at the bottom instead. A changed screenshot needs a new filename, since the old one stays cached. Ben wants no site on the page whose screenshot is visibly broken.
- `data/`, `lib/books.ts`, `scripts/`: the reading list, covers and Readwise highlights (below).
- `pages/api/update-location.ts`: a live endpoint that logs Ben's location to Airtable (`AIRTABLE_KEY`, `GOOGLE_KEY`, `PREVIEW_SECRET` in Vercel). Keep it even though nothing in the site calls it.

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
- Highlights Ben favorites (hearts) in Readwise are saved with `favorite: true` and also show at `/reading/favorites` (`pages/reading/favorites.tsx`), grouped by book in reading list order. To change what's there, he changes the favorites in Readwise and the sync is rerun.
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

## Tailwind

Tailwind 4 is configured in `style.css` (no `tailwind.config.js`). `postcss-prose-layer.js` moves the typography plugin's `prose` rules below the utilities, as Tailwind 3 did, so classes like `pl-0` or `m-0` inside an article beat prose spacing. Without it the reading list and other pages get extra gaps.
