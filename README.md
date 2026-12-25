# Writing Arena 寫作擂台

Short Chinese-writing games about media literacy. Static site built with Hugo.

→ **https://watrnq.github.io/writing-arena/**

Each game hands the player a mundane piece of source material and asks them to rewrite it. A rule engine then returns two separate scores: **Appeal** and **Truth**. Overblown techniques really do push Appeal up — that is how the real world works — and after submitting, a breakdown panel opens up exactly which manipulation techniques the player used and what each one does to a reader's brain.

Four games are live: `clickbait`, `walnut`, `maple` and `poetry`. The first one:

- **狗血記者就是我** (Clickbait Workshop, id `clickbait`) — turn plain material into the most tempting headline possible

**八股文生產器** (Officialese Factory, id `baguwen`) was pulled back to unfinished: its prompt bank was too thin and its scoring had never been calibrated against real material. Its page still builds and its URL still resolves, but `live: false` in its front matter keeps it off the entry page and stops it writing to the stats backend.

## Design

The total score is deliberately split into two unrelated numbers. Inflated wording raises Appeal and lowers Truth, and the gap between them is itself the lesson: a player who piles on clickbait vocabulary will score high, and is then shown which five techniques they just used.

**Topic recognizability** is a gate, not a bonus. A headline that doesn't reveal what it is actually about has its Appeal discounted. Real clickbait always names its subject.

All scoring runs in the browser on a rule engine. No AI, no network calls, nothing is sent anywhere. The rules are hand-built lexicons and sentence-pattern detectors, so they do misfire — but the misfires are transparent: the breakdown panel points at the exact word that triggered each verdict.

## File layout

This repository is the GitHub Pages **user site** for `watrnq.github.io`, so the repository root is the root of the whole subdomain, and the arena lives in a subfolder.

```
hugo.toml                   Site config
content/
  _index.md                 Root: personal landing page
  writing-arena/
    _index.md               Arena entry page: lists the games that are live
    clickbait.md            One file per game — front matter only, no body
    baguwen.md
    about.md  privacy.md
layouts/
  home.html                 Personal landing page (standalone, light theme)
  page.html                 Ordinary arena pages (about, privacy)
  baseof.html               Shell for every arena page
  writing-arena/section.html   Entry page: builds the game list from front matter
  writing-arena/game.html      A game page
  partials/                 head, header, game UI, script loader, ads, footer
assets/
  css/arena.css             All arena styling, served through Hugo Pipes
  css/home.css              Landing page styling
  js/engine.js              Shared helpers: lexicon matching, topic recognition,
                            curiosity-gap pattern detection, novel()
  js/tricks.js              Technique layer, locale-independent: ep / mech per technique
  js/pack-tw-headline.js    Locale × genre pack: lexicons, regexes, judge lines, prompts
  js/game-clickbait.js      Clickbait Workshop: scoring and registration
  js/game-baguwen.js        Officialese Factory: scoring and registration
  js/app.js                 State, views, stats, leaderboard, event binding
  js/config.js              Optional stats backend; leave blank for local mode
static/robots.txt           Root: governs the whole subdomain, the arena included
.github/workflows/pages.yml Build and deploy
```

`melon` (狗血記者・中國版) and `teacup` (業配心得) are first versions, also `live: false`. `melon` reuses the clickbait scoring with `pack-cn-headline.js`; its front matter sets `game_js: clickbait` so the loader picks the shared file. Five more first versions, all `live: false`: `ferry` (沒有人做錯, agentless statements), `pickle` (幫標題降火, de-sensationalising), `willow` (聽說有研究, borrowed authority), `pebble` (反向拆解, name the trick) and `lantern` (這則是真的嗎, spotting phishing). Then three more: `acorn` (小小的更正, corrections), `marble` (溫馨小套房, rental ads) and `compass` (民調設計師, leading surveys). `walnut` (我們非常重視, canned customer service) and `cactus` (我只是問問, insinuation) follow, plus `maple` (內文沒這樣說, headline versus body, a `choice` game). Batch 7 adds `raisin` (我們像一家人, job ads), `anchor` (你為什麼要偷吃, loaded questions), `button` (不轉不是好朋友, chain messages) and `kettle` (自傳灌水工程, inflated resumes); these four use `writeGame()` in `engine.js`, so a game is one spec plus one pack. `pebble` and `lantern` are also `choice` games; their URLs use the reserved `.example` domain only. Checklist-scored games (`puddle`, `teacup`, `ferry`, `willow`, `pickle`) share `checklist()` in `engine.js`.

Load order is emitted per page by `partials/game-scripts.html`, driven by the page's front matter: `config` → `engine` → `tricks` → `pack-<pack>` → `pack-<nick>-nick` → `game-<game_js or game_id>` → `kind-<game_kind>` (skipped for `write`) → `app`. One page loads exactly one game.

`game_kind: choice` games use `partials/game-ui-choice.html` and `js/kind-choice.js`: no text box and no Appeal/Truth, but accuracy plus how reliable the player's confidence was. Check them with `tool/261225_r7_choice_check.js` in the backup repo.

Root-level files (`robots.txt`, `sitemap.xml`, and later `ads.txt`) apply to the whole host, which is why this is a user site and not a project site: a project site is served under `/writing-arena/` and cannot own those paths.

Build output (`public/`) is not committed. GitHub Pages is served from the Actions workflow, so the Pages source setting must be **GitHub Actions**, not a branch.

## Classroom mode

Append `?class=1` to any game URL: no database, no local records, no leaderboard. `&q=3,12` picks prompts by number (choice games use item ids). New prompts must be appended at the end of a bank, or old links will point at the wrong one.

## Daily challenge

`/writing-arena/today/` redirects to today's game with `?day=1`. Live games rotate by date (Taiwan time) and the prompt is derived from the date, so nothing is stored server-side. The rotation logic lives in both `assets/js/app.js` and `layouts/writing-arena/today.html`; keep them in sync. Share text never contains the player's sentence or the answer.

Link preview images are in `static/og/`, one per live game.

## Challenge links

After scoring, a player can share their sentence as a link (`#d=...`, see `assets/js/duel.js`). The text lives only in the URL fragment and is never written to the database. Everything after `#` is untrusted: it is length-limited, checked for URLs, contact details and profanity, rendered as text, and re-scored on open.

## Running locally

Hugo extended 0.152 or newer:

```
hugo server
```

Then open http://localhost:1313/

With `assets/js/config.js` left blank the games run in local mode: scores live only in the browser's localStorage and everything still works.

## Adding a game

1. Copy `assets/js/game-baguwen.js` as a template and rename it to `assets/js/game-<id>.js`.
   Wrap the file in its own IIFE — two `<script>` elements share one top-level lexical
   scope, so a `const` that collides with one in the pack is a SyntaxError.
2. Register it at the end of the file with `(window.GAMES=window.GAMES||[]).push({...})`
3. Add `content/writing-arena/<id>.md` with front matter only:

```yaml
---
title: 遊戲名稱
layout: game
weight: 3
game_id: <id>          # stats key — once chosen, never change it
game_kind: write       # write / choice / config. NOT `kind`: Hugo reserves that
pack: tw-headline      # loads assets/js/pack-tw-headline.js
live: true             # false = builds and resolves, but unlisted and no stats
icon: 🔥
tagline: One-line description
---
```

A game object needs:

| Field | Description |
|---|---|
| `id` | Alphanumeric slug. Stats are keyed on it — once chosen, never change it |
| `name` / `tag` / `icon` | Display name, one-line description, emoji |
| `goal` | The opening blurb explaining what this game is a contest in |
| `ask` | Placeholder text for the input box |
| `aura` | Two CSS colours driving the background glow |
| `quads` | Quadrant titles: `both` / `appeal` / `truth` / `none` |
| `parLabel` / `altLabel` | Labels for the two reference examples |
| `topics` | Prompt bank; each entry needs `c` (category), `b` (material), `f` (prompt type), `d` (difficulty 1–3), `h` (hint), `p` (honest example), `k` (contrast example) |
| `score(text, topic)` | Returns `{appeal, truth, parts, tparts, tricks, judges, tips, good, bad, foot}` |

Each prompt bank ends with a `WEEKLY-INSERT-<id>` comment marker; new prompts go above the marker.

After changing any scoring logic, run the calibration pass: score every prompt's `p` (honest version) and `k` (contrast version) across the whole bank, and confirm the two distributions have not overlapped so far that the teaching point is lost.

## Privacy

What players write is **not uploaded** by default; it stays in their own browser's localStorage. An entry is only stored and shown publicly after the player actively ticks "show my best work on the public leaderboard". See the privacy page for details.
