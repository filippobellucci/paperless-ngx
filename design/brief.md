# Redesign brief: Paperless for household documents

Request (2026-11-16): completely rethink the Paperless-ngx interface for household documents — structure, navigation
and look. Answers come from the user; items marked **[decided by Claude]** were left to me.

## Users

- 2–3 members of one family. Mainly desktop; occasionally a phone.
- Not everyone is used to this kind of software: the interface must be understandable without knowing Paperless
  concepts.
- Top three tasks **[decided by Claude]**, from what a household archive is for:
  1. **Find a document quickly** ("the boiler warranty", "last year's 730 tax return", "Luca's vaccination record").
  2. **File what just arrived**: check the title, date, sender and category Paperless guessed, fix them, done.
  3. **Keep an eye on what matters**: upcoming deadlines and payments, and documents still to file.

## What is wrong today

- The main problem is **complexity**: the user wants a cleaner, more intuitive interface for non-expert family
  members.
- Findings from the code (see `design/ia.md`) that make it complex:
  - about 20 sidebar entries on one level (Dashboard, Documents, saved views, Attributes, Workflows, Mail, Share
    links, Tasks, Logs, Trash, Configuration, Users & Groups, Settings…), most of them admin-only concerns;
  - office vocabulary: correspondent, document type, storage path, ASN, custom field, saved view, workflow;
  - no "to file" state: new documents land in the same list as the archive;
  - the document page has 8 tabs (Details, Content, Metadata, Preview, Notes, Permissions, History, Duplicates) and a
    long action menu;
  - the filter bar has 8+ dropdowns and a search-mode selector.

## Freedom and constraints

- **Full freedom**: navigation, screens and workflows may be merged, split and renamed.
- **Everything that exists today stays reachable**, even if moved to an "advanced" corner (mail rules, workflows,
  OCR config, logs, tasks, users and permissions, share links, trash, document versions, PDF editor, AI chat).
- **Upstream merges should stay reasonably easy** in the future. Consequences:
  - keep the Angular + Bootstrap 5 / ng-bootstrap stack and the REST API unchanged;
  - prefer new shell/navigation and new screens that reuse existing services and components over rewriting existing
    components in place;
  - no back-end model changes for the redesign; household concepts (e.g. "areas", "to file") are expressed with
    existing data (tags, the inbox tag, custom fields, saved views) **[decided by Claude]**.
- Accessibility **[decided by Claude]**: WCAG AA contrast, keyboard reachable, labels in plain words, works at
  390 px.

## What varies between the concepts **[decided by Claude]**

The user asked for a varied set to get the clearest picture. The three concepts span familiar → radical and each
varies structure, main flow and look:

1. familiar: organised by **task** (home, to file, archive) — closest to today, cheapest to merge;
2. middle: organised by **place / life area** (house, car, health, money…) — a filing cabinet metaphor;
3. radical: organised around **search** — one box, no sidebar.

## References

None given by the user. **[decided by Claude]** Positive references: Apple Files / Google Drive (familiar folders),
Things (calm "inbox → done" flow), Spotlight / Raycast (search-first). Negative: dense enterprise DMS screens.

## Language

Concept UI copy is in **Italian**, the family's language, with Italian household demo data **[decided by Claude]**.
Design files and commits are in English.
