# Writing Arena 寫作擂台

Short Chinese-writing games about media literacy. Static site, no build step.

→ **https://watrnq.github.io/writing-arena/**

Each game hands the player a mundane piece of source material and asks them to rewrite it. A rule engine then returns two separate scores: **Appeal** and **Truth**. Overblown techniques really do push Appeal up — that is how the real world works — and after submitting, a breakdown panel opens up exactly which manipulation techniques the player used and what each one does to a reader's brain.

One game is live:

- **狗血記者就是我** (Clickbait Workshop, id `clickbait`) — turn plain material into the most tempting headline possible

**八股文大師** (Officialese Factory, id `baguwen`) was pulled back to unfinished: its prompt bank was too thin and its scoring had never been calibrated against real material. Its files are still in the tree and its URL still resolves, but the entry page does not list it.

## Design

The total score is deliberately split into two unrelated numbers. Inflated wording raises Appeal and lowers Truth, and the gap between them is itself the lesson: a player who piles on clickbait vocabulary will score high, and is then shown which five techniques they just used.

**Topic recognizability** is a gate, not a bonus. A headline that doesn't reveal what it is actually about has its Appeal discounted. Real clickbait always names its subject.

All scoring runs in the browser on a rule engine. No AI, no network calls, nothing is sent anywhere. The rules are hand-built lexicons and sentence-pattern detectors, so they do misfire — but the misfires are transparent: the breakdown panel points at the exact word that triggered each verdict.

## File layout

This repository is the GitHub Pages **user site** for `watrnq.github.io`, so the repository root is the root of the whole subdomain, and the arena lives in a subfolder.

```
index.html                  Root: personal landing page
robots.txt                  Root: governs the whole subdomain, the arena included
writing-arena/              The arena itself
  index.html                Page skeleton and all CSS
  config.js                 Optional stats backend; leave blank for local mode
  js/engine.js              Shared helpers: lexicon matching, topic recognition,
                            curiosity-gap pattern detection
  js/game-clickbait.js      Clickbait Workshop: lexicon, scoring, judges, 48 prompts
  js/game-baguwen.js        Officialese Factory: lexicon, scoring, judges, 14 prompts
  js/app.js                 State, views, stats, leaderboard, event binding
  privacy.html              Privacy policy
  about.html                About page
```

Load order is fixed in `writing-arena/index.html`: `config.js` → `engine.js` → each game → `app.js`.

Root-level files (`robots.txt`, and later `sitemap.xml` and `ads.txt`) apply to the whole host, which is why this is a user site and not a project site: a project site is served under `/writing-arena/` and cannot own those paths.

## Running locally

There is no build step, but `file://` will not work (`fetch` and module loading are blocked). Any static server will do:

```
python3 -m http.server 8000
```

Then open http://localhost:8000/

With `config.js` left blank the games run in local mode: scores live only in the browser's localStorage and everything still works.

## Adding a game

1. Copy `js/game-baguwen.js` as a template and rename it to `js/game-<id>.js`
2. Register it at the end of the file with `(window.GAMES=window.GAMES||[]).push({...})`
3. Add one `<script src="./js/game-<id>.js"></script>` line in `index.html`, **before** `app.js`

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

What players write is **not uploaded** by default; it stays in their own browser's localStorage. An entry is only stored and shown publicly after the player actively ticks "show my best work on the public leaderboard". See `privacy.html` for details.
