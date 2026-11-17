# Redesign brief: Paperless for a family and its holding partnership

## Decision (2026-11-17)

The user chose **scenario 1** (`design/mockups/restyle/`) and asked for one addition: in Settings, a choice of
**themes** beyond light/dark, so the interface can be personalised a little more. Mock-up: Settings → General →
Theme in `restyle/` (`restyle/themes.js`): five presets (Refined — the default, Classic — today's look, Slate,
Paper, High contrast), each with light and dark values, fonts and corner radii; mode (system / light / dark) and
the accent colour stay independent, as today's dark-mode and theme-colour settings are.

## Revision 3 (2026-11-16)

The user narrowed the goal after revision 2. This section replaces the account and visibility model below; the
rest of the file is kept for history.

- **Accounts are fully separate.** A maintenance superuser; a personal account that sees only its own documents; a
  company account that sees only its own documents. They may differ only in configuration (for example, only the
  company account has a mail account attached) and, if useful, in what their dashboard shows. No shared spaces or
  visibility levels.
- **Do not change Paperless behaviour unless necessary.** All of the above is configuration of stock Paperless
  (owners, per-user mail rules, per-user dashboard settings) [verified in the code, see the conversation notes in
  `design/mockups/README.md`].
- **Three scenarios to compare with today's interface**, all without losing any feature:
  1. keep the current structure, change the design (theme, typeface, icon set);
  2. scenario 1 plus some repositioning and redistribution of the views;
  3. a completely rethought interface, free to restructure every screen.
- **Deliverable:** a small HTML site showing Paperless as it is today and the three scenarios: `design/mockups/`.
  Features are listed in `design/mockups/shared/features.js` and checked automatically by
  `design/scripts/check-features.mjs`.

## Revision 2 (superseded)

Request (2026-11-16): completely rethink the Paperless-ngx interface — structure, navigation and look — so that one
private place holds both **personal/family documents** and **company documents** (taxes, invoices…), and stays
intuitive for family members who are not used to this kind of software.

Revision 2 (same day): the first brief covered household documents only. The user then widened the scope to company
documents; the first three concepts (commit `beb79b7b2`) were replaced. Items marked **[decided by Claude]** were left
to me.

## Who and what

- **The family**: 2–3 people, mainly on desktop, sometimes on a phone. Each member _may_ create their own account; it
  is not mandatory.
- **The company**: a partnership (_società di persone_) that manages the family's assets. In the future it may hold
  rental properties or run an agriturismo, so the company side must grow from "a few tax papers" to "properties,
  tenants, suppliers, bookings" without a redesign.
- **Volume**: unknown. **[decided by Claude]** Design for a few hundred documents a year across both sides, with
  structure that still works at a few thousand (search and year-based browsing, no long flat lists).
- **Private by design**: only family members get in. No accountant or other outside account. Sharing with outsiders,
  when needed, happens through expiring share links or downloads.

## Accounts and visibility (the core of this brief)

Every document has **one of three visibility levels**, shown in plain words everywhere:

| Level        | Who sees it                      | Example                                |
| ------------ | -------------------------------- | -------------------------------------- |
| **Solo mio** | its owner only                   | Giulia's medical report                |
| **Famiglia** | every family account             | electricity bill, car insurance        |
| **Società**  | accounts enabled for the company | partnership tax return, property deeds |

Accounts:

- **Personal account** (optional, one per family member): sees their own "Solo mio" documents plus "Famiglia"; sees
  "Società" only if enabled for the company.
- **Shared family account** **[decided by Claude]**, for members without their own account: sees "Famiglia" only and
  cannot own private documents.
- **Company account**: an account enabled for the company. Either a family member's personal account with the
  company switched on, or a separate login used only for company work (e.g. the partner who keeps the books).
  **[decided by Claude]** Both are supported; the UI calls the switch "Accesso alla società".
- New documents get a **default visibility** from where they come from (company mailbox → Società, scanner of a
  person → Famiglia) and the person confirms or changes it while filing.

## Top tasks **[decided by Claude]**

1. **Find a document quickly**, personal or company, without knowing where it was filed.
2. **File what just arrived**: confirm title, date, sender, category and **who can see it**.
3. **Keep deadlines under control**: personal bills and company tax deadlines (F24, IMU on company properties,
   partnership tax return, property contracts).
4. **Prepare what the company needs** for the year: everything for fiscal year X in one place, downloadable for the
   accountant.

## What is wrong today

- **Complexity** (from the user): the interface must be cleaner and more intuitive for non-expert family members.
- Found in the code (`design/ia.md`): about 20 sidebar entries on one level; office vocabulary (correspondent, document
  type, storage path, ASN); no "to file" step; an 8-tab document page; a filter bar with 8+ dropdowns.
- Specific to this brief: visibility exists (owner + view/edit permissions per user and group), but it is hidden in a
  "Permissions" dialog in admin vocabulary, and **documents without an owner are visible to every user** — a real risk
  when company and private documents live together.

## Freedom and constraints

- **Full freedom** on structure, navigation, screens and workflows.
- **Everything that exists today stays reachable**, even if moved to an "advanced" corner.
- **Upstream merges should stay reasonably easy**: keep Angular + Bootstrap 5 / ng-bootstrap and the REST API; build
  a new shell and new screens on top of existing services and components; **no back-end model changes**. Spaces,
  visibility and account types are expressed with existing users, groups, owners, object permissions, tags, custom
  fields, saved views and workflows **[decided by Claude]**.
- Accessibility **[decided by Claude]**: WCAG AA contrast, keyboard reachable, plain words, works at 390 px.
- **Not in scope**: accounting, legally compliant storage of electronic invoices (_conservazione a norma_), booking
  management. Paperless is the family's working archive next to those tools.

## What varies between the concepts **[decided by Claude]**

The user asked for a varied set. Three concepts, familiar → radical, differing in structure, filing flow and look:

1. **Spazi**: the archive split into spaces (Mio / Famiglia / Società) with a switcher; task-based navigation inside;
2. **Patrimonio**: organised by the things the family owns and does (people, home, company, each property…);
3. **Trova**: one archive, one search; visibility is a lens and a badge, not a place.

## References **[decided by Claude]**

Positive: Google Drive "My Drive / Shared drives" (spaces), Apple Files, Things (inbox → done), Spotlight
(search-first). Negative: dense enterprise DMS and accounting-software screens.

## Language

Concept UI copy in **Italian** with Italian demo data **[decided by Claude]**. Design files and commits in English.
