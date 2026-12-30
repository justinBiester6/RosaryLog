# Rosary log

A quiet journal for the rosary. Log each rosary you pray (the mysteries, when and where, how focused and how stressed you were, and the day's Mass), then see your days as a string of coloured beads, where and when you pray best, and a map of the towns and churches you've prayed in.

It runs as a [Claude artifact](https://claude.ai): a static page whose entries are saved in the artifact's private database, readable and writable only by its owner.

## Features

The page has six tabs (Calendar, Discernment, Reading, Patterns, Map, Entries), each with its own link (`#calendar`, `#discern`, `#reading`, `#patterns`, `#map`, `#entries`). Almost everything can be tapped: the header figures, the legend (to pick out one set of mysteries on the calendar), every hour, arc and Mass tick on the prayer clock, every cell of the focus-by-stress grid, every insight bar and week, each place on the map, novena dots and kept days. Each opens the day it stands for or lists the matching entries, with a chip to clear the filter.

- **Pray the rosary**: a drawn rosary you move through bead by bead (tap, or the space and arrow keys), with each mystery's Scripture passage and fruit, the traditional prayers, an optional intention, and a timer. When you finish, the log form opens already filled in. Also opens at `#pray`.
- **Bead calendar**: one bead per day, coloured by the mysteries prayed. Tap a bead for the day card: what you prayed, the day's feast, any novena, with Edit and Add, and the arrow keys to step through days.
- **Today**: the liturgical season, the day's solemnity, feast or Marian memorial (General Roman Calendar, US dates for Epiphany and Corpus Christi), and the traditional mysteries for the day (Sundays follow the season).
- **Novenas and devotions**: start one with a name, first day and length (nine days by default); the log form offers to tag each day, and a row of dots shows the days kept.
- **Log form**: mysteries, start and finish, place, adoration, group, which mysteries you led, focus and stress, Mass, confession, notes. A rosary prayed after midnight counts for the day before.
- **When you pray**: a 24-hour clock with an arc for every rosary (oldest at the centre), hours shaded by how often you start in them, and Mass times around the rim; plus a focus-by-stress grid.
- **Insights**: average focus by time of day, setting and place, and week by week.
- **Map**: towns sized by how often you prayed there, travel routes, and the churches where you went to Mass. Towns are added by tapping the map.
- **Places and churches**: rename or merge places across every entry; keep a list of churches; set a usual Mass church that changes over time (say, a campus parish in term and a home parish in summer) without rewriting past entries.
- **Discernment**: a notebook for spiritual direction (things to bring up, gathered by hand or from a rosary you flag in the log form; a plain summary of prayer since the last meeting; meetings with a line to remember and the next date), days to keep (patrons, sacrament anniversaries, dates ahead, with a countdown in the header), and an optional calendar of the Order of Preachers. It gathers material for a director; it does not score a vocation.
- **Dominican opening**: guided prayer can begin the Dominican way (℣. O Lord, open my lips…) in place of the Creed.
- **Scripture with the Church**: Lauds and Vespers (with links to the Hours), the day's Mass readings (linked by date), and a guided Dominican lectio divina in four steps (read, reflect, respond, rest, with a silence timer) ending in *contemplata aliis tradere*: how would I hand this on? What comes of it goes into a searchable **Preacher's Notebook**, from which any entry can go to the direction list.
- **Reading**: a Thomistic study track on Tuesdays and Thursdays (John, Romans and Matthew with St. Thomas's commentaries and the Catena Aurea), alongside a daily plan for a devotional book, a main book, Dante on Sundays and Wednesdays, the Summa on Saturdays), drawn from a catalogue of classics in `js/books.js`. Reading the whole Bible straight through (Gospels, Letters, all 46 Old Testament books) is an optional setting. Each day's portion is worked out from where you are, so missed days never pile up; a light day halves the main book and rests the slow tracks; a finish-by date can raise a pace but never lower it. A timeline projects every book with milestones, each book has a short guide (why, how, what to watch for, a question to pray with that can go to the direction notebook), page counts can be corrected for your edition, and saved lines collect in one place.
- **Theme**: Auto (follows the system), Light or Dark, chosen at the foot of the page and kept on that device.
- **Copy as text**: the whole log back in a compact one-line-per-day format.
- **Back up and import**: download a JSON backup or a CSV for spreadsheets; import a backup, or paste lines written in the one-line format (`9/1: sorrowful, 11:30-45 pm, chapel (adoration), focus 4/5, stress 1/5, mass 5:15 pm`) and check a preview before anything is added. Imports can be undone.

## Privacy

This repository holds only code. Entries, places, towns and churches are stored per user in the artifact database (`entries/*`, `meta/places`, `meta/settings`, `meta/devotions`, `meta/direction`, `meta/days`, `meta/prefs`, `meta/reading`, `meta/reading-log`, `meta/reading-notes`), with rules that let only the owner read or write them. Never commit an export of your log here.

## Layout

```
index.html        markup
app.css           styles (light and dark)
js/util.js        dates, times, liturgical season, toast
js/state.js       database state, place and church lookups
js/app.js         header, calendar, insights, entry list, log form, loading
js/map.js         map, place and church editors, usual Mass church
js/charts.js      prayer clock, focus-by-stress grid
js/io.js          backup, restore, and the one-line parser
js/pray.js        guided prayer
js/prayers.js     prayer texts, mysteries, Scripture, fruits
data/states.json  projected U.S. state outlines for the map
tests/            parser tests (node --test tests/*.test.mjs)
tools/            script that builds data/states.json
```

No build step: plain ES modules. Tests: `npm test` (Node 18+).

## Running locally

```
python3 -m http.server
```

then open http://localhost:8000. Outside claude.ai there is no database, so the page shows an empty log and saving is off.

## Data model

`entries/<id>`:

| field | example |
| --- | --- |
| `date` | `"2026-09-01"`, the day it counts for |
| `mysteries` | `["sorrowful"]`; also `joyful`, `luminous`, `glorious`, `seven sorrows` |
| `rounds` | `1` |
| `start`, `end` | `"23:30"`, `"23:45"` |
| `afterMidnight` | `true` when prayed after midnight for the day before |
| `place` | free text |
| `adoration`, `group` | booleans |
| `led` | `[1, 3]`, mysteries led in a group |
| `focus`, `stress` | 1 to 5 |
| `mass`, `massPlace` | `"17:15"` or `null`; free text, blank for the usual church |
| `confession` | `{ "date": "...", "priest": "..." }` or `null` |
| `note` | free text |

## Credits

State outlines from [us-atlas](https://github.com/topojson/us-atlas) (U.S. Census Bureau cartographic boundary files).
