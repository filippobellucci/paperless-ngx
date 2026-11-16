# Information architecture: today and three alternatives

Source: the front-end code at `cf2e2bde7` (`src-ui/src/app/app-routing.module.ts`,
`src-ui/src/app/components/app-frame/app-frame.component.html`, screen templates). The app was not run locally for
this study (no populated instance on this machine); the inventory comes from the code [verified].

## 1. Today

### Navigation shell (`app-frame`)

- Top bar: logo, global search (`app-frame/global-search`: documents + every object type), upload button, toasts
  tray, user menu (My Profile, Settings, Logout, Documentation), AI chat (`chat/`, when enabled).
- Sidebar, 4 groups, **up to 20 entries plus one per saved view and per open document**:

| Group          | Entries                                                                                                                           | Count |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----- |
| (top)          | Dashboard, Documents                                                                                                              | 2     |
| Saved views    | one per view marked "show in sidebar"                                                                                             | 0–n   |
| Open documents | one per open document + Close all                                                                                                 | 0–n   |
| Manage         | Attributes (Tags, Correspondents, Document types, Storage paths, Custom fields), Saved Views, Share links, Workflows, Mail, Trash | 11    |
| Administration | Settings, Configuration, Users & Groups, Tasks, Logs                                                                              | 5     |
| (bottom)       | Documentation, update check                                                                                                       | 2     |

### Routes (31, of which 8 redirects)

| Route                                       | Screen                                                             | Notes                                                                                                          |
| ------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `/dashboard`                                | Dashboard                                                          | widgets: welcome, statistics, upload, one per saved view                                                       |
| `/documents`                                | Document list                                                      | 3 display modes (table, small cards, large cards), filter editor, bulk editor                                  |
| `/view/:id`                                 | Document list (saved view)                                         |                                                                                                                |
| `/documents/:id`, `/documents/:id/:section` | Document detail                                                    | 8 tabs: Details, Content, Metadata, Preview, Notes, Permissions, History, Duplicates                           |
| `/asn/:id`                                  | Redirect to document by ASN                                        |                                                                                                                |
| `/attributes`, `/attributes/:section`       | Tags, Correspondents, Document types, Storage paths, Custom fields | `tags`, `correspondents`, `documenttypes`, `storagepaths`, `customfields`, `documentproperties*` redirect here |
| `/savedviews`                               | Saved views management                                             | `settings/savedviews` redirects here                                                                           |
| `/share-links`                              | Share links and bundles                                            |                                                                                                                |
| `/workflows`                                | Workflows                                                          | triggers + actions editor dialog                                                                               |
| `/mail`                                     | Mail accounts and rules                                            | `settings/mail` redirects here                                                                                 |
| `/trash`                                    | Trash                                                              |                                                                                                                |
| `/settings`, `/settings/:section`           | UI settings                                                        | General, Permissions, Notifications tabs (~55 labels)                                                          |
| `/config`                                   | App configuration                                                  | General, OCR, Barcode, AI categories (~90 options)                                                             |
| `/usersgroups`                              | Users & groups                                                     | `settings/usersgroups` redirects here                                                                          |
| `/tasks`                                    | Background tasks                                                   |                                                                                                                |
| `/logs`                                     | Logs                                                               |                                                                                                                |
| `/404`                                      | Not found                                                          |                                                                                                                |

### Main screens in detail

- **Document list**: title/content/ASN/full-text/"more like"/file type/duplicates search modes; dropdown filters for
  tags, correspondent, document type, storage path, custom fields, dates (created, added), owner/permissions; sort;
  3 display modes; save as view. Bulk editor: tags, correspondent, type, storage path, custom fields, permissions,
  delete, download (original/archive), email, merge, merge as versions, rotate, reprocess, run workflow, share link
  bundle.
- **Document detail**: the 8 tabs above; actions: save, save & close, save & next, discard, download (+original),
  print, email, share links, PDF editor, rotate/split via editor, reprocess, run workflow, remove password, delete,
  versions, suggestions (ML/AI), "more like this".
- **Dashboard**: welcome tour, statistics (counts, inbox count, file types), upload drop zone, saved-view widgets.
- **Upload**: global drag-and-drop (`file-drop`) anywhere, upload tray with progress (`upload-status-tray`).

### Findings

- **Overloaded**: the sidebar (a home user needs 3–4 entries, sees 20); document detail (8 tabs, ~20 actions); filter
  bar (8+ dropdowns); Settings + Configuration split in two screens with ~145 options together.
- **Empty or implicit**: there is no "to file" place. The "inbox tag" exists (`is_inbox_tag`) and the statistics
  widget counts it, but there is no review flow; filing means opening each document, editing fields, saving, and
  removing the tag by hand.
- **Vocabulary**: correspondent, document type, storage path, ASN, custom field, saved view, workflow, owner are
  admin concepts exposed in everyday screens.
- **Admin mixed with daily use**: Workflows, Mail, Share links and Trash sit next to Tags in "Manage".

## 2. Three alternative structures

Every current capability has one home in each alternative (table in §3).

### A. By task — "Casa" (concept `tasks`)

Sidebar with four everyday entries: **Home** (what needs attention), **Da archiviare** (to file), **Archivio**
(archive, all documents), **Aggiungi** (add). Everything else under one **Impostazioni** (settings) entry with
"Famiglia" and "Avanzate" (advanced) sections.

- Pros: closest to today's mental model and shell; maps one-to-one onto existing routes (dashboard, documents, a
  saved view for the inbox, settings) — lowest merge cost; easy to learn.
- Cons: the archive is still "a list with filters"; finding still relies on filters, only simplified.

### B. By life area — "Schedario" (concept `rooms`)

The home is a cabinet of **areas** (Casa, Auto, Salute, Banca e tasse, Lavoro, Scuola…). Each area is a binder
with documents grouped by year and by sender; tags become areas (one top-level tag per area, nested tags as
sub-sections — nested tags exist upstream). A tray on top shows "Nuovi da sistemare". Settings in a back-of-cabinet
corner.

- Pros: matches how a family thinks about paper ("it's in the car folder"); browsing works without remembering
  words; very visual.
- Cons: relies on a tag convention (one area per document) that must be set up; documents spanning areas need a
  primary area; new route structure (`/areas/:tag`) means more new code than A.

### C. Search-first — "Trova" (concept `search`)

One screen: a large search box and, under it, what needs attention (to file, deadlines) and recent documents.
Typing gives instant results with chips for sender, area, year; the document opens as a full overlay. No sidebar;
settings behind the avatar menu.

- Pros: fastest for "find X", which is the top task; almost no navigation to learn; strong on phone.
- Cons: weaker for browsing ("what do we have for the car?") unless chips are good; depends on search quality
  (Tantivy is good, but typos and vague memories happen); most different from today, highest merge cost in the
  shell (list and detail components can still be reused).

### Recommendation

**A as the backbone**, with B's area tiles as the entry to the archive and C's confirmation sentence in the
review screen. A alone is the safest for upstream merges; C is the better fit only if everyone already searches
rather than browses. Details and reasons in `design/concepts/README.md`.

## 3. Where every capability lives

| Capability (today)                                        | A — tasks                                     | B — rooms                          | C — search                             |
| --------------------------------------------------------- | --------------------------------------------- | ---------------------------------- | -------------------------------------- |
| Dashboard / statistics                                    | Home                                          | Cabinet (counts on each binder)    | Start screen (attention + recent)      |
| Document list, filters, sort, display modes               | Archivio (simple filters + "Altri filtri")    | Binder view + "Tutti i documenti"  | Results with chips + "Filtri avanzati" |
| Saved views                                               | Archivio → "Le mie ricerche"                  | Pinned searches in the cabinet     | Saved searches under the box           |
| Full-text / more like this                                | Search box in Archivio; "Simili" in detail    | Global search; "Simili" in detail  | The box; "Simili" in detail            |
| Inbox / filing                                            | Da archiviare (review flow)                   | "Nuovi da sistemare" tray          | "Da sistemare" card → review flow      |
| Upload, drag-and-drop, upload tray                        | Aggiungi                                      | "+ Aggiungi" button, drop anywhere | Drop on the box / "+" button           |
| Document detail fields, notes, preview                    | Detail: preview + side panel                  | Detail: sheet in the binder        | Overlay: preview + facts               |
| Content, metadata, history, permissions, duplicates       | Detail → "Dettagli tecnici"                   | Detail → "Altro"                   | Overlay → "Altro"                      |
| PDF editor, rotate, merge, split, versions                | Detail / selection → "Modifica PDF"           | Same                               | Same                                   |
| Bulk edit, download, email, reprocess, run workflow       | Archivio selection bar                        | Binder selection bar               | Results selection bar                  |
| Share links (+ bundles)                                   | Detail → "Condividi"; Impostazioni → Avanzate | Detail → "Condividi"; corner       | Overlay → "Condividi"; menu → Avanzate |
| Tags, correspondents, types, storage paths, custom fields | Impostazioni → Categorie e mittenti           | Cabinet → "Gestisci aree" + corner | Menu → Impostazioni → Categorie        |
| Workflows, mail                                           | Impostazioni → Automazioni                    | Corner → Automazioni               | Menu → Impostazioni → Automazioni      |
| Users & groups, default permissions                       | Impostazioni → Famiglia                       | Corner → Famiglia                  | Menu → Impostazioni → Famiglia         |
| UI settings (language, theme, dates…)                     | Impostazioni → Aspetto                        | Corner → Aspetto                   | Menu → Impostazioni → Aspetto          |
| Configuration (OCR, barcode, AI)                          | Impostazioni → Avanzate                       | Corner → Avanzate                  | Menu → Impostazioni → Avanzate         |
| Tasks, logs, system status                                | Impostazioni → Avanzate → Stato               | Corner → Stato                     | Menu → Impostazioni → Stato            |
| Trash                                                     | Archivio → Cestino                            | Cabinet → Cestino                  | Menu → Cestino                         |
| AI chat                                                   | Detail → "Chiedi"; Home                       | Detail → "Chiedi"                  | Box mode "Chiedi"                      |
| Open documents list                                       | Home → "Aperti di recente"                    | Cabinet → "Aperti di recente"      | Start screen → "Recenti"               |
| ASN lookup `/asn/:id`                                     | Kept as route; search by number               | Same                               | Same                                   |
| Documentation, profile, logout                            | User menu                                     | User menu                          | User menu                              |
