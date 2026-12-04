# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-04

First release.

### Added

- Agent skill `bracket-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a YAML file, validates it, shows theme previews and renders the page.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `matches`, `render`, `preview`, `pdf` and `themes`. A small built-in YAML reader means no install step.
- Single elimination with standard seeding (1 plays 16, 8 plays 9), byes for any entrant count, an optional third-place game and a champion slot.
- Double elimination with a losers bracket, a grand final and a reset game that appears only when needed.
- Round robin with a cross table, points, positions and fixtures by round.
- Two-sided layout with the final in the middle, from 32 entrants.
- Results recorded by player names or game numbers. Validation checks that each result names a real game, and says how to fix it.
- Blank mode (`--blank` or `entrants: 16`) with write-in lines.
- Print-ready HTML for A4, US Letter and A3, landscape or portrait, fitted to one page.
- Five themes: `arena`, `club`, `neon`, `chalk` and `bake`.
- Right-to-left pages, and Korean, Cyrillic and accented names. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/bracket-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/bracket-md/releases/tag/v0.1.0
