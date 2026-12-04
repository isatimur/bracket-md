# Event file

One tournament is one YAML file (JSON also works). The JSON Schema is in [../schema.json](../schema.json). Any other field is an error.

| Field | Required | What it holds |
| --- | --- | --- |
| `event` | yes | The tournament name. 90 characters. |
| `entrants` | yes | A list of names, or a whole number for a blank bracket. |
| `format` | no | `single` (default), `double` or `roundrobin`. |
| `kicker`, `subtitle` | no | A short label above the name (40), and a line under it (140). |
| `date`, `venue` | no | Text shown at the top right. |
| `footer` | no | One line at the foot. |
| `rounds` | no | Names and dates for the rounds, first round first. |
| `results` | no | Results so far. |
| `points` | no | Round robin points: `{ win: 3, draw: 1, loss: 0 }`. These are the defaults. |
| `thirdPlace` | no | `true` adds a third-place game. Single elimination only. |
| `layout` | no | `auto` (default), `one-sided` or `two-sided`. Auto draws two sides from 32 slots up. |
| `blank` | no | `true` prints the empty bracket. The `--blank` flag does the same. |
| `theme` | no | `arena` (default), `club`, `neon`, `chalk` or `bake`. See [themes.md](themes.md). |
| `paper` | no | `a4` (default), `letter` or `a3`. Use `a3` for 32 entrants or more: on A4 or Letter the names print below 6 pt. |
| `orientation` | no | `landscape` (default) or `portrait`. |
| `lang` | no | Language tag, default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |

## Entrants

Single elimination takes 2 to 64 entrants, double 3 to 32, round robin 2 to 20.

```yaml
entrants:
  - Ines Marlow                       # a plain name
  - { name: Tobias Wren, seed: 2 }    # a name with a seed
```

- Seed 1 is the strongest. Seeds are whole numbers, each used once, none above the entrant count.
- Unseeded entrants take the free seeds in list order.
- Names are unique (ignoring case) and up to 40 characters. Over 26 may be cut in the box.
- A name with a colon, a `#` or a leading `&`, `*` or `-` needs quotes.
- When the count is not a power of two, the top seeds get byes. Twelve entrants fill a 16 bracket: seeds 1 to 4 skip round one.

## Rounds

```yaml
rounds:
  - { name: First round, date: Week 1 }
  - { date: Sat 10:00 }
```

Leave out a name to keep the default (Round of 16, Quarterfinals, Semifinals, Final). In double elimination the list names the winners bracket. In a round robin it names each round.

## Results

Name the game in one of two ways.

```yaml
results:
  - { players: [Ines Marlow, Rupert Vale], score: 1-0 }   # score is in the order of players
  - { match: 5, winner: Ines Marlow, score: 1-0 }         # score is written winner first
```

- `players` finds the game by its two players. With a numeric `score`, the winner is the higher score; `winner` is then optional.
- `match` is the game number. Run `matches` to list the numbers. Byes have no number.
- Scores look like `3-1`, `1-0` or `½-½`. In elimination, any text up to 24 characters works as a score label.
- A game can be recorded only after the games that feed it. The error says which ones.
- If two players meet twice (double elimination), list the earlier game first, or use `match`.
- Double elimination: game numbers run through the winners bracket, then the losers bracket, then the grand final. The reset game is played only when the losers-bracket finalist wins the grand final.
- Round robin: a result needs a score such as `48-52`, or a `winner`, or `draw: true`. Each pair meets once. Positions sort by points, then score difference, then wins.

## Blank mode

`entrants: 16` with `blank: true`, or `render --blank`, prints no names and no results. Seed numbers, byes and the game numbers stay, with a write-in line in every slot.

## Example

```yaml
event: Fernhill Chess Club Autumn Knockout
kicker: Fernhill Chess Club
date: Saturdays in October
format: single
theme: club
entrants:
  - { name: Ines Marlow, seed: 1 }
  - { name: Tobias Wren, seed: 2 }
  - { name: Priya Ashworth, seed: 3 }
  - { name: Callum Frost, seed: 4 }
results:
  - { players: [Ines Marlow, Callum Frost], score: 1-0 }
```
