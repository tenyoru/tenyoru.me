# tenyoru.me

The source of https://tenyoru.me/, a personal engineering blog and portfolio, written in
TypeScript on Deno: a Hono app whose routes render JSX pages, written out as static HTML by
Hono's SSG helper. It is a fresh start replacing the Hugo site in `../site-codeberg`
(`github.com/tenyoru/site`): borrow working pieces from there one at a time, only what the new
design uses, never a directory wholesale.

This file is loaded into every agent session, so it holds only commands and pointers.

Always:

- Commit or push only when the owner asks.
- No copyleft (GPL, LGPL, AGPL, MPL) code or dependencies; a new dependency needs the owner's
  yes.
- Temporary files go under `.scratch/`, never `/tmp`.

While working, keep the session small: read a line range instead of a whole file, send long
output into `.scratch/` and `grep` it, and do not re-run a check whose inputs did not change.
When a check fails twice for the same reason, stop, state the cause, then change the approach
or ask the owner.

## Layout

- `src/app.tsx` holds the Hono app and its routes; `src/layout.tsx` the HTML around every page.
  The layout renders the body first and includes a feature's assets only where they are used.
- `content/` holds the pages' Markdown; `content/home.md` is the home page (the `/` route) and
  `content/blog/<slug>.md` the article at `/blog/<slug>/`. Each `##` heading in `home.md` starts a
  section; the article list goes under `## Blog`. `src/content.ts` reads the front matter,
  plain `key: value` lines: `title`, `date`, `description`, `side`, `draft`. The dev server shows
  drafts, the build leaves them out; `sample.md` is the draft the tests open.
- `static/` is served at the root as is: pictures and `.js` animations with what they
  import.
- Each part of the page with its own styles and browser code is a folder whose `mod.ts` exports a
  `Feature` (`src/feature.ts`): its CSS, its script, and the markup that marks a page as using it.
  A new feature also goes into the list in `src/layout.tsx`.
  - `src/page/`: the fixed page width, zoom (`zoom.client.ts`) and width handle (`box.client.ts`).
  - `src/selection/`: the custom text selection.
  - `src/heading_links/`: a `#` after a hovered heading.
  - `src/copy_link/`: a click on a link with `data-copied` (a heading's `#`, the feed button)
    copies its address and shows that text as a note.
  - `src/home/`: the home page's layout, a small label per section beside its content.
  - `src/blog/`: the list of articles on the home page, the article page, and the RSS feed
    (`feed.ts`), served at the old site's addresses `/index.xml` and `/blog/index.xml`. A long list scrolls
    inside itself; `list_wheel.client.ts` turns it, since `.page`'s zoom slows the native wheel.
  - `src/side/`: the right half of the window, set by a page's `side`: a picture, or a `.js` module
    whose default export is `(panel, signal) => …`. A module and its imports load only once the
    panel is seen; `signal` aborts when the reader leaves.
  - `src/navigation/`: opens the site's own pages without a reload (Navigation API; browsers without
    it load pages normally), flies an article's title between the list and the article, and fades
    the rest in.
  - `src/code_blocks/`: copy button, scrollbar, line selection with its link/copy menu, and
    keeping a text selection inside the block it began in.
- `src/theme.ts` owns tokens and plain-element styles.
- Scripts that work on a page's content start on the window's `contentready` event, which fires on
  the first load and after every page swap; `DOMContentLoaded` fires only once.
- A `*.client.ts` file is browser code. It exports one function that uses nothing from outside
  itself, because `inline` ships the function's source text in the page; a shared helper is passed
  as an argument. Only `import type` is allowed. `src/feature_test.ts` checks that rule.
- `src/markdown/mod.ts` exports `markdownToHtml`: markdown-it (`npm:markdown-it`) with the
  footnote and task-list plugins, smart punctuation, and raw HTML. Links to other sites and
  `mailto:` links open in a new tab (raw HTML `<a>` tags are left as written). The parser runs only
  at render time; `src/app_test.ts` checks that built pages hold no script `src` and no trace
  of it.
- `src/markdown/headings.ts` gives every heading an id (a slug of its text, or the `{#id}` written
  after it) and, except the h1, a link to itself. `{#id}` is its own rule there, not
  markdown-it-attrs, which deletes a trailing `{...}` from any paragraph.
- `src/markdown/highlight.ts` colors code blocks at render time with Shiki (`npm:shiki`): static
  spans. The theme in `code_theme.ts` follows tonsky.me/blog/syntax-highlighting: comments,
  strings, constants, and top-level definitions in four `--code-*` colors (a diff's added lines in
  the string green, removed ones in `--code-error`); keywords, variables, and calls plain;
  punctuation dim. A new language may need its definition scopes added to the theme. Blocks in
  programming languages get line numbers linking to per-line ids (`code-<n>-<line>`, or
  `<name>-<line>` for a fence written `` ```ts {#name} ``). Shiki reads
  `VSCODE_TEXTMATE_DEBUG`, hence `--allow-env` on every Deno command that renders pages.
- `content/styleguide.md` is the dev-only `/styleguide` page: every element the site renders, through
  the real Markdown pipeline. `disableSSG()` keeps it out of `dist/` (`src/app_test.ts` checks
  that); `deno fmt` skips it, since it would reflow the test content in its code blocks.
- `src/build.ts` writes each route of the app into `dist/` with `toSSG` from `@hono/deno`
  (not the deprecated `hono/deno`, removed in Hono v5).
- `src/dev.ts` serves the live app for `just up` and adds a reload script to its HTML pages;
  built pages never contain it. The script polls `/__reload` for the server's start-up id: a
  held-open stream would block `deno serve --watch` from restarting.

Code reads without long comments: at most 3 lines each, one where one does, and only for what a
change would otherwise break (a browser quirk, an ordering). Prefer a clear name.

## Commands

- `flake.nix` pins the toolchain through devenv (`devenv.nix`): Deno, just, and nixfmt.
- Recipes enter the pinned shell themselves; `just shell` (or `nix develop --no-pure-eval`)
  enters it. A devenv flake shell fails to evaluate without `--no-pure-eval`. Nix sees only
  files Git tracks or has staged: `git add` a new file `flake.nix` reads before a recipe can
  use it.
- `just fmt` formats TypeScript, Markdown, and Nix (`just fmt-check` checks); `just lint` runs
  `deno lint`; `just typecheck` runs `deno check`.
- `deno.json` makes the root a Deno workspace (bare `deno fmt` refuses to run without one) and
  keeps `.devenv/` and `.scratch/` out of every Deno command.
- `just test [args]` runs `deno test` (tests sit beside the code as `*_test.ts`).
- `just up` runs `devenv up`: the processes in `devenv.nix`, now the dev server on
  http://localhost:8000 (`deno serve` on `src/dev.ts`, watching `src/` and `content/`); an open
  page reloads after each change. Its process-compose TUI needs a terminal; without one it exits with `open /dev/tty`.
- `just build` writes the static site into `dist/` (ignored by Git).
- `just check` is the gate: formatting (Deno, Nix), `deno lint`, types, tests, and the flake.
- The site runs on Cloudflare as a Worker that serves `dist/` (`cloudflare.config.ts`; an unknown
  address gets `404.html`), managed with `cf`, Cloudflare's CLI, run as `npx cf` (hence Node in
  the shell). `cf` has its own login, `cf auth login`. `just deploy` builds and uploads by hand.
- Deploying needs no Cloudflare secret in GitHub. `.github/workflows/ci.yml` runs `just check` and
  `just build` on pushes to `main` and on pull requests; when a push to `main` passes, it moves
  the `deploy` branch to that commit. Cloudflare's Workers Builds watches `deploy`: build command
  `sh cloudflare-build.sh` (its image has no Deno), deploy command
  `npx --yes cf@1.1.0 deploy dist`. Those settings live in the Worker's build settings on
  Cloudflare, not in this repository. Never commit to `deploy` by hand.

## Repository

- `.gitignore` ignores everything except what it lists. A new top-level file or directory, and
  a new kind of file inside a listed tree, needs an entry. Never `!*/` or `!**`.
- Keep the working checklist in `TODO.md`, ignored and never committed.
- Keep this file short: it holds only what every session needs.
