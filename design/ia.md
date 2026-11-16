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
- **Visibility is hidden**: every document, tag, correspondent, type, storage path, custom field and saved view has an
  owner and per-user/per-group view and edit permissions (`permissions-dialog`, `permissions-select`), defaults in
  Settings → Permissions, and workflows can assign owner and view/edit users/groups [verified in
  `src/documents/models.py`, `src-ui/src/app/data/ui-settings.ts`]. The list can filter by owner
  (`FILTER_OWNER*`, `FILTER_SHARED_BY_USER` in `src-ui/src/app/data/filter-rule-type.ts`) but not by "visible to
  group X". Nothing presents this as "who can see it" in plain words.
- **Ownerless means public**: the Settings screen states "Objects without an owner can be viewed and edited by all
  users" [verified, `src-ui/src/app/components/admin/settings/settings.component.html`]. With company and private
  documents together, every document and every tag/sender must get an owner or explicit group permissions.
- **Admin mixed with daily use**: Workflows, Mail, Share links and Trash sit next to Tags in "Manage".

## 2. Visibility model (shared by all three alternatives)

The brief's three levels are built from existing objects only [inferred: to be checked in the SPEC step]:

| Level        | Owner                | View / edit permissions | Marker used for filtering and display |
| ------------ | -------------------- | ----------------------- | ------------------------------------- |
| **Solo mio** | the person           | none                    | owner = me, no group                  |
| **Famiglia** | the person who added | group `Famiglia`        | tag `famiglia` (hidden system tag)    |
| **Società**  | the person who added | group `Società`         | tag `società` (hidden system tag)     |

- Accounts are users; "Accesso alla società" = membership of group `Società`; the shared family account is a user in
  `Famiglia` only, with no right to own private documents (UI rule).
- A workflow keeps permissions and the marker tag in sync on "added" and "updated", so filtering by space is a plain
  tag filter. The UI never shows the marker tags as tags; it shows a visibility badge.
- Tags, senders, document types and custom fields get the same treatment: company senders are visible only to
  `Società`.
- Default visibility per source: company mailbox → Società; personal mailbox or upload → Famiglia, unless the person
  picks "Solo mio".

## 3. Three alternative structures

Every current capability has one home in each alternative (table in §4).

### A. By space — "Spazi" (concept `spaces`)

A switcher at the top of the sidebar: **Tutto · Mio · Famiglia · Società** (Società only for enabled accounts).
Inside, the same task-based navigation as before: Home, Da archiviare, Archivio, Scadenze, Aggiungi; Impostazioni at
the bottom. Each space has its own categories (Società: Fisco, Banca, Immobili, Soci e atti, Contratti, Fornitori)
and its own colour. Filing asks "di chi è?" first.

- Pros: the clearest separation; maps one-to-one onto a saved filter per space and existing routes; lowest merge
  cost; Società grows by adding categories.
- Cons: a document is in exactly one space, so "everything about the flat in Via Mazzini" spans Società (deed, rent)
  and Famiglia (utility bills while the family used it) and needs the "Tutto" view or search.

### B. By what you own and do — "Patrimonio" (concept `holdings`)

The home is a map of the family's world: **people** (each member: their private folder), **Casa e famiglia**,
**La società**, and inside the company one **folder per property or activity** (Appartamento Via Mazzini, Casale di
Monteveglio, future agriturismo) plus cross-cutting folders (Fisco per anno, Banca, Soci e atti). Visibility follows
the folder by default and can be narrowed per document.

- Pros: matches how a family thinks ("it's with the Via Mazzini flat"); scales naturally when properties are added;
  per-property history (purchase, contracts, works, taxes) in one place.
- Cons: needs a convention (a property = a tag or storage path) and more new screens; the per-year fiscal view is a
  second axis to maintain.

### C. One archive, one search — "Trova" (concept `finder`)

A single search box over everything you are allowed to see. Visibility is a **lens** (chips Tutto / Mio / Famiglia /
Società) and a coloured badge on every result. The company year is a generated **fascicolo** ("Società 2026":
everything for that fiscal year, downloadable). No sidebar.

- Pros: zero places to learn; a document never has to be "in the right place"; the fascicolo covers the accountant
  task directly.
- Cons: weakest separation feeling for people who want "the company drawer"; relies on search and lenses; most
  different shell, highest merge cost.

### Recommendation

**A (Spazi) as the backbone, with B's per-property folders inside the Società space** (Immobili → one folder per
property) and **C's yearly fascicolo** as the Società home. A gives the strongest "this is private / this is the
company" feeling, which is what the user asked for, at the lowest cost.

## 4. Where every capability lives

| Capability (today)                                        | A — spaces                                   | B — holdings                               | C — finder                                  |
| --------------------------------------------------------- | -------------------------------------------- | ------------------------------------------ | ------------------------------------------- |
| Dashboard / statistics                                    | Home (per space)                             | Map of the family's world                  | Start screen (attention + recent)           |
| Document list, filters, sort, display modes               | Archivio (per space, simple filters + more)  | Folder view + "Tutti i documenti"          | Results with lenses and chips + "Filtri"    |
| Saved views                                               | Archivio → "Ricerche salvate"                | Pinned searches on the map                 | Saved searches under the box                |
| Full-text / more like this                                | Search box; "Simili" in detail               | Global search; "Simili" in detail          | The box; "Simili" in detail                 |
| Inbox / filing                                            | Da archiviare ("di chi è?" first)            | "Nuovi" tray → choose folder               | "Da sistemare" sentence cards               |
| Deadlines (custom fields: amount, due date, paid)         | Scadenze (per space)                         | On each folder + map                       | Start screen + "scadenze" search            |
| Upload, drag-and-drop, upload tray                        | Aggiungi                                     | "+ Aggiungi"                               | "+" button / drop on the box                |
| Document detail fields, notes, preview                    | Detail: preview + side panel                 | Detail: sheet with index card              | Overlay                                     |
| Content, metadata, history, duplicates                    | Detail → "Dettagli tecnici"                  | Detail → "Altro"                           | Overlay → "Dettagli tecnici"                |
| **Permissions (owner, view/edit users and groups)**       | **"Chi lo vede" selector** + advanced dialog | **Folder default** + per-document selector | **Badge + "Chi lo vede"** + advanced dialog |
| PDF editor, rotate, merge, split, versions                | Detail / selection → "Modifica PDF"          | Same                                       | Same                                        |
| Bulk edit, download, email, reprocess, run workflow       | Archivio selection bar                       | Folder selection bar                       | Results selection bar                       |
| Share links (+ bundles)                                   | Detail → "Condividi"; Impostazioni           | Detail → "Condividi"; Impostazioni         | Overlay → "Condividi"; fascicolo → download |
| Tags, correspondents, types, storage paths, custom fields | Impostazioni → Categorie (per space)         | Impostazioni → Cartelle e categorie        | Impostazioni → Categorie                    |
| Workflows, mail                                           | Impostazioni → Automazioni                   | Impostazioni → Automazioni                 | Impostazioni → Automazioni                  |
| Users & groups                                            | Impostazioni → Persone e accessi             | Same                                       | Same                                        |
| UI settings, default permissions                          | Impostazioni → Aspetto; Persone e accessi    | Same                                       | Same                                        |
| Configuration (OCR, barcode, AI)                          | Impostazioni → Avanzate                      | Same                                       | Same                                        |
| Tasks, logs, system status                                | Impostazioni → Stato                         | Same                                       | Same                                        |
| Trash                                                     | Archivio → Cestino                           | Map → Cestino                              | Menu → Cestino                              |
| AI chat                                                   | Detail → "Chiedi"                            | Detail → "Chiedi"                          | Box mode "Chiedi"                           |
| Open documents list                                       | Home → "Aperti di recente"                   | Map → "Recenti"                            | Start screen → "Recenti"                    |
| ASN lookup `/asn/:id`                                     | Kept; search by number                       | Same                                       | Same                                        |
| Documentation, profile, logout, switch account            | User menu                                    | User menu                                  | User menu                                   |
