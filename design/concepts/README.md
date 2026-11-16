# Concepts: Paperless for household documents

Three clickable concepts for the brief in `design/brief.md`, one per structure in `design/ia.md`. Open
`<slug>/index.html` directly in a browser (no build, no network). UI copy is Italian, with Italian household demo
data (`data.js`, hand-written; the master copy is `design/concepts/data.js`, copied into each folder).

Tour videos and screenshots are generated, not committed:
`node /mnt/Data/projects/devos/skills/redesign/scripts/tour.mjs design/concepts design/.shots` (needs `NODE_DIR`
pointing at `src-ui/` and, on this machine, `CHROME=/usr/bin/brave`). Output: `design/.shots/<slug>/tour.mp4`,
`*-desktop.png`, `home-mobile.png`. Last run (2026-11-16): all three tours pass with 0 problems; every inner screen
checked at 390 px without horizontal overflow.

## A — `tasks` ("Casa"): organised by task — familiar

- **Structure**: sidebar with four everyday entries — Home, Da archiviare (to file, with a counter), Archivio, Aggiungi
  — plus one Impostazioni entry. Settings are grouped "Per tutti" (appearance, family), "Organizzazione" (categories
  and senders, automations) and "Tecnico" (advanced, status and logs, share links). On a phone the sidebar becomes a
  bottom tab bar.
- **Main flow**: Home shows "5 documenti nuovi da archiviare" → a review screen with queue, large preview and a
  short form whose fields are pre-filled and marked as suggested (uncertain ones in orange) → "Conferma e avanti".
  Finding happens in Archivio: one search box, three plain filters (category, sender, year) and "Altri filtri" for
  the rest; list or preview grid; a selection bar for bulk actions.
- **Look**: calm and light, a teal accent, system font, rounded cards. Its tokens map directly onto Bootstrap
  variables.

## B — `rooms` ("Schedario"): organised by life area — middle

- **Structure**: no sidebar. The home page is a cabinet of binders (Casa, Auto, Salute, Banca e tasse, Lavoro,
  Scuola, Acquisti e garanzie) with an inbox tray of new documents on top. A binder lists documents by year, by
  sender or by type. A document opens as a sheet in its binder with an "index card" (Cartellino / Note / Altro).
  Settings are "il retro dello schedario", reached from the avatar menu.
- **Main flow**: "Sistemali ora" → "In quale raccoglitore va?": choose a binder tile, with the suggested one
  preselected, check the index card, then "Metti in Casa". Finding works by browsing binders or with the global
  search, whose results are grouped by binder.
- **Look**: warm paper texture, serif headings, one colour per area, tactile cards with rotated sheets in the tray.

## C — `search` ("Trova"): search-first — radical

- **Structure**: one big box and nothing else: no sidebar, no menu of sections. Under the empty box: what needs
  attention (new documents, bills to pay), recent documents and saved searches. Results appear as you type, with
  automatic filter chips (area, year). A document opens as an overlay on top of the results. Typing "cestino",
  "impostazioni" or "aggiungi" offers those places as commands. Settings are one searchable page.
- **Main flow**: "5 nuovi da sistemare" → one card per document, written as a sentence ("È una Bolletta di Enel
  Energia del 12 novembre 2026, € 87,40 da pagare entro il 2 dicembre. La metto in Casa."). Click a word to change
  it; press Enter to confirm or → to skip. The "Chiedi" mode answers questions and cites the documents it used.
- **Look**: monochrome ink with one electric violet accent, very large type, plenty of white space.

## Recommendation

**A as the backbone, borrowing two ideas.**

- From B: the area tiles as the entry to Archivio, for family members who browse instead of typing.
- From C: the confirmation sentence in the review screen, which is the quickest to read for people who do not know
  the vocabulary.

Why A: it fixes the main complaint (complexity) by cutting the navigation from about 20 entries to 4 + 1 and adding
the missing "to file" step. Every one of its screens maps onto an existing route and component (dashboard, document
list with a fixed inbox filter, document detail, settings), so it is the cheapest to build and to keep merged with
upstream. B needs a "one main tag per area" convention and new routes. C changes the shell the most and depends on
search quality for everything, browsing included.

## What is fake

- All data lives in memory and resets on reload. Search is a plain substring match (the product would use Tantivy).
- Download, print, share, email, PDF editing, permissions, rule editing, reprocessing and logout show a "Demo — …"
  message.
- Upload is simulated: it always adds the same sample document to the inbox.
- The "Chiedi" answers in C are canned for three question types; in the product they would come from the AI chat
  (`src/paperless_ai/`) when it is enabled.
- Settings switches and selects change nothing.
- No login and no real permissions: the user is always "Marco".
