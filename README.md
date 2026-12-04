# bracket-md

[![CI](https://github.com/isatimur/bracket-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/bracket-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/bracket-md)](https://github.com/isatimur/bracket-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-0d0e0b)](https://isatimur.github.io/bracket-md/)

List the players and get a tournament bracket ready to print or fill in.

![A 32-entrant two-sided bracket in the neon theme, with Korean player tags and the final in the middle](site/shots/esports-invitational-32.jpg)

bracket-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/bracket-md/

## What it does

- Turns a list of players into one print-ready HTML page.
- Seeds the players (1 plays 16, 8 plays 9), adds byes when the count is not a power of two, draws the connector lines and leaves a slot for the champion.
- Moves winners along from the results you record. It checks that every result names a real game.
- Draws single elimination, double elimination (with the grand final and its reset game) and a round-robin table with points and fixtures.
- Draws two sides, with the final in the middle, from 32 entrants up.
- Prints a blank bracket with write-in lines for pools and fill-ins.
- Ships five themes, each with its own type and layout.
- Escapes all user text. Korean, Arabic, Hebrew and Cyrillic names work.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/bracket-md
/plugin install bracket-md@bracket-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/bracket-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/bracket-md render cup.yaml --out cup.html
```

## Ask your agent

> Make a bracket for our office ping pong cup. Twelve teams, here are the names. Print it on A4.

The skill will:

1. Ask for what is missing: the names, the format, any seeds or results.
2. Write a small YAML file.
3. Validate it and fix every problem.
4. Show your bracket in all five themes, so you can pick one.
5. Render the page and open it for you to print.

## The file

```yaml
event: Fernhill Chess Club Autumn Knockout
format: single          # single, double or roundrobin
entrants:
  - { name: Ines Marlow, seed: 1 }
  - { name: Tobias Wren, seed: 2 }
  # ...
results:
  - { players: [Ines Marlow, Rupert Vale], score: 1-0 }
```

Use `entrants: 16` for a blank bracket of 16. The full format is in [skills/bracket-md/references/schema.md](skills/bracket-md/references/schema.md).

## Themes

| | |
| --- | --- |
| ![Arena theme: midnight blue, slanted condensed type, gold score tags](site/shots/office-ping-pong-12.jpg) **arena**: sports broadcast | ![Club theme: ivory paper and a chequerboard border](site/shots/chess-club-8.jpg) **club**: chess club classic |
| ![Neon theme: near-black with cyan and magenta light](site/shots/esports-invitational-32.jpg) **neon**: esports | ![Chalk theme: a pub chalkboard in a wooden frame](site/shots/game-night-double-8.jpg) **chalk**: pub quiz chalkboard |
| ![Bake theme: sprinkles, round badges and sticker boxes](site/shots/cookie-bake-off-16.jpg) **bake**: kids' bake-off | ![A round robin table in the chalk theme](site/shots/pub-quiz-league-6.jpg) **round robin**: the cross table |

More in [skills/bracket-md/references/themes.md](skills/bracket-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/bracket-md.mjs <command>`.

```text
bracket-md validate <event.yaml>
bracket-md matches  <event.yaml>                 # list the games and their numbers
bracket-md render   <event.yaml> [--theme arena|club|neon|chalk|bake] [--paper a4|letter|a3] [--blank] [--out bracket.html]
bracket-md preview  <event.yaml> [--themes a,b] [--out previews.html]
bracket-md pdf      <bracket.html> [--out bracket.pdf]    # only when Playwright is installed
bracket-md themes
```

The input is YAML or JSON. The examples in [examples/](examples/) are fictional.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on one page (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
