# Paperless: today and three scenarios

Open `index.html` in a browser (no build, no network: fonts are in `shared/fonts/`). It links to four clickable
mock-ups that share the same demo data (`shared/data.js`) and three accounts: Marco (personal), Saffi Patrimoni
(company, with the mail account) and Manutenzione (superuser). Each mock-up has "Prova come" in the account menu.

| Folder     | What it is                                                                                                               |
| ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| `current/` | Today's interface rebuilt from `src-ui/` (same screens, Bootstrap look, Bootstrap Icons)                                 |
| `restyle/` | Scenario 1: identical markup to `current/` (`shared/classic.js`), new CSS, Inter, line icons; theme picker (`themes.js`) |
| `layout/`  | Scenario 2: icon rail + contextual panel, master-detail list, merged hubs, command palette                               |
| `radical/` | Scenario 3: five sections, one search/ask box, timeline archive, document reader, one settings page                      |

## No feature lost

`shared/features.js` lists the 72 user-facing features of Paperless (from `docs/` and the code). Every control that
stands for one carries `data-f="<id>"`. The check visits every route of every mock-up as the superuser, collects the
ids, and also reports JS errors and horizontal overflow at 390 px:

    NODE_DIR=src-ui CHROME=/usr/bin/brave node design/scripts/check-features.mjs design/mockups design/.shots/site

It writes `shared/coverage.js`, which `index.html` shows as a matrix. Last run (2026-11-16): 72/72 in all four, no
errors, no overflow. Command-line tools (export/import, index rebuild, sanity checker, renamer, retagger) have no UI
and are unchanged.

## Why no behaviour change is needed for the accounts

- Upload sets the uploader as owner (`PostDocumentView` in `src/documents/views.py`).
- Mail sets the rule's owner only if "assign owner from rule" is on (`src/paperless_mail/mail.py`).
- The consumption folder sets no owner; ownerless documents are visible to every user, so a workflow must assign the
  owner (for example by sub-folder).
- Dashboard and UI settings are per user (`UiSettings` in `src/documents/models.py`).
- A superuser sees everything (`src/documents/filters.py`).

## What is fake

Data is in memory and resets on reload; search is a substring match; upload is simulated; actions such as download,
share or email show a "Demo" message. `current/` is a reconstruction, not the real app.
