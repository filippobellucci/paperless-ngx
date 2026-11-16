# Concepts: one private archive for the family and its company

Three clickable concepts for the brief in `design/brief.md` (revision 2: personal, family and company documents with
three visibility levels), one per structure in `design/ia.md`. Open `<slug>/index.html` directly in a browser (no
build, no network). UI copy is Italian, with Italian demo data (`data.js`, hand-written; the master copy is
`design/concepts/data.js`, copied into each folder): a family of three, a shared "Casa" account, a company account,
and the partnership "Saffi Patrimoni s.s." with a rented flat and a farmhouse that may become an agriturismo.

Every concept has a **demo account switch** in the user menu ("Prova come un altro account"): log in as Luca, the
shared Casa account or the company account and see what each one can and cannot see.

Tour videos and screenshots are generated, not committed:
`NODE_DIR=src-ui CHROME=/usr/bin/brave node /mnt/Data/projects/devos/skills/redesign/scripts/tour.mjs design/concepts design/.shots`.
Output: `design/.shots/<slug>/tour.mp4` (converted from `tour.webm`), `*-desktop.png`, `home-mobile.png`. Last run
(2026-11-16): all three tours pass with 0 problems; every main screen checked at 390 px without horizontal overflow.

The first round (household-only concepts `tasks`, `rooms`, `search`) is in commit `beb79b7b2`; these three replace it.

## A — `spaces` ("Spazi"): split by visibility — familiar

- **Structure**: a sidebar switcher **Tutto · Solo mio · Famiglia · Società** (only what the account may see), then
  the same task navigation in every space: Home, Da archiviare, Archivio, Scadenze, Aggiungi; Impostazioni at the
  bottom. The accent colour follows the space. The Società home shows the **fiscal year checklist** with a
  "Fascicolo 2026" download, the **properties** (Via Mazzini, Casale) and the company categories. On a phone the
  switcher becomes chips at the top and the sidebar a bottom bar.
- **Main flow**: "Da archiviare" asks **"Chi lo vede?"** first (three big choices with plain explanations), then
  title, date, sender, category and, for the company, the property. When unsure it says why (a Via Mazzini bank
  receipt that came from the home scanner).
- **Accounts**: Impostazioni → "Persone e accessi": the three levels explained, every account with two switches
  (Famiglia, Società), "Crea account" with three types (personal, shared home, company), and the "no ownerless
  documents" safety rule.
- **Look**: calm and light, system font, one colour per space (violet Mio, teal Famiglia, blue Società).

## B — `holdings` ("Patrimonio"): organised by what you own and do — middle

- **Structure**: no sidebar; the home is a **map** in three zones: **Persone** (your private folder; other people's
  are shown locked), **Casa e famiglia** (binders per area) and **La società** (one large card per property or
  activity, plus binders for Fisco, Banca, Soci e atti, Contratti, Fornitori). A property opens on its key facts
  (address, tenant, rent, next tax) and its documents by topic, year or sender.
- **Main flow**: "Sistemali ora" → **"Dove va?"**: pick a place grouped by La società / Casa e famiglia / Solo per me;
  the place decides who sees it, and a line says so in words ("In Casa lo vedrà: tutta la famiglia").
- **Accounts**: Impostazioni → "Persone e accessi" lists accounts with their levels; adding a property or a future
  activity (the agriturismo) is one button on the map.
- **Look**: warm paper, serif headings, tactile binders and property cards.

## C — `finder` ("Trova"): one archive, one search — radical

- **Structure**: one big search box over everything the account may see. **Lenses** under it (Tutto · Solo mio ·
  Famiglia · Società, with counts) and a visibility badge on every result. The company year is a generated
  **fascicolo** ("Società 2026": what is missing, everything by category, ZIP or expiring link for the accountant).
  Typing "persone", "cestino" or "fascicolo" offers those places. Settings are one searchable page.
- **Main flow**: one card per new document written as a sentence that includes visibility: "… Va in Casa, e la vede
  **tutta la famiglia**." Click any word to change it; Enter confirms. "Chiedi" answers questions using only the
  documents the account may see, and says so when it cannot answer.
- **Look**: monochrome ink, one violet accent, very large type.

## Recommendation

**A (Spazi) as the backbone, with two borrowings:**

- from B, **properties as first-class folders** inside the Società space (already on A's Società home), so the
  company can grow into rentals and the agriturismo by adding a property or activity;
- from C, the **yearly fascicolo** for the accountant and the **visibility sentence** in the filing step.

Why A: the user's core need is "this is private, this is the family's, this is the company's" for people who are
not used to such software. A makes that the first thing you see (the switcher) and the first question when filing,
in plain words. Every A screen maps onto an existing route and component (dashboard, document list with a fixed
filter per space, document detail, settings, users and groups), so it is the cheapest to build and to keep merged
with upstream. B needs more new screens and a property convention to maintain; C makes visibility feel like a filter
rather than a place, which is weaker for the separation the user asked for.

## What is fake

- All data lives in memory and resets on reload; search is a plain substring match (the product would use Tantivy).
- The account switch is a demo shortcut: in the product each person logs in with their own account.
- Visibility is enforced in the prototypes by a simple rule (`UTIL.canSee` in `data.js`); in the product it is
  owners, groups and object permissions (see `design/ia.md` §2).
- Download, print, share, email, PDF editing, per-person permissions, rule editing, account creation and logout show
  a "Demo — …" message. Upload is simulated and always adds the same sample document.
- "Chiedi" answers in C are canned for a few question types.
- The fiscal-year checklist (A) and the "missing" list of the fascicolo (C) are hand-written; in the product they
  would come from saved views or a small rule set.
