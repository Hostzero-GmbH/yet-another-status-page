# Architecture

Yet Another Status Page is built with modern technologies for reliability and developer experience.

## Tech Stack

| Component | Technology |
|-----------|------------|
| Framework | Next.js 16 (App Router) |
| CMS | Payload CMS 3.x |
| Database | PostgreSQL |
| Styling | Tailwind CSS |
| Rich Text | Lexical Editor |

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Clients                               │
│  (Browsers, API Consumers, Email Clients, SMS)              │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Next.js Application                       │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │  Status Pages   │  │   Admin Panel   │  │  REST API   │ │
│  │  (Frontend)     │  │  (Payload CMS)  │  │  Endpoints  │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                      Payload CMS Core                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │ Collections │  │   Globals   │  │    Jobs Queue       │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      PostgreSQL                              │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   External Services                          │
│  ┌─────────────────┐           ┌─────────────────┐         │
│  │   SMTP Server   │           │     Twilio      │         │
│  │   (Email)       │           │     (SMS)       │         │
│  └─────────────────┘           └─────────────────┘         │
└─────────────────────────────────────────────────────────────┘
```

## Three Layers

The code is split by what a part is responsible for, and the admin navigation follows the
same split.

| Layer | Folder | Responsibility |
|-------|--------|----------------|
| Status core | `src/core/`, `src/collections/` | Services, incidents and maintenances and the rules between them: overall status, incident status from its updates, schedule-driven maintenance transitions. No React. |
| Delivery | `src/delivery/` | Getting changes to people: notification drafts, email, SMS, the public API and the Atom and iCalendar feeds. |
| Presentation | `src/blocks/`, `src/app/(frontend)/` | Pages built from blocks. Replaceable without touching the other two. |

Collections hold the Payload schema. Their hooks call into `core/` and `delivery/`.

Incident impact follows the same split. `src/core/impact.ts` holds the rule (a service shows
the worst impact of the open incidents that affect it) and decides which services an
incident change concerns. `src/collections/hooks/syncServiceStatus.ts` applies it after an
incident is saved or deleted.

Templates follow the same split. `src/core/templates.ts` decides which fields a template
fills in and how (no row ids, fresh dates, never a status). The collections in
`src/collections/Templates.ts` share their field definitions with incidents and
maintenances through `src/collections/fields/`. The admin control only merges those values
into the open form.

Who gets a notification is decided in `src/delivery/recipients.ts`. It turns the audience of
a notification (all subscribers, or chosen groups and subscribers) into one subscriber query.
Sending and the recipient count on a draft both use it. The audience fields are defined once
in `src/collections/fields/audience.ts` and used by incidents, maintenances, their templates
and notifications, so a draft can take the audience of its incident unchanged.

Imports point one way. `core/` imports nothing from the other layers, `delivery/` does not
import blocks or components, and the components in `src/components/status/` take props and
do not load data. The one place a collection reaches into `blocks/` is the Pages collection,
which needs the block schemas.

Every piece of text is defined once. Status names have their defaults in
`src/core/labels.ts`, editors change them in Site Settings, and all code reads them through
`resolveLabels()`. Text that belongs to one block is a field of that block, with its default
in `src/blocks/configs.ts`. Icons and colors of statuses are in
`src/components/status/statusStyles.ts`.

### Pages and blocks

A page is a document in the `pages` collection with an ordered `layout` of blocks. Every
public route does the same three things: load the page for its type, build a context
(settings, plus the incident, maintenance or week the URL is about) and hand both to
`PageShell`, which renders header, blocks and footer.

```
src/blocks/
  configs.ts          Payload schema of every block, and which page types may use it
  defaults.ts         Default layout of the built-in pages
  seed.ts             Creates missing built-in pages on startup
  page.ts             Loads a page (published, or the draft for a logged-in preview)
  RenderBlocks.tsx    Maps block type → component
  PageShell.tsx       Header + blocks + footer
  <Block>/index.tsx   The block's component
  <Block>/load.ts     The block's data loading and formatting, where it has any
```

To add a block:

1. Add its schema to `configs.ts` and list it in `allowedBlocks`.
2. Add a component folder and one line in `RenderBlocks.tsx`. The component map is typed
   against the generated block types, so a block without a component does not compile.
3. Draw its preview in `scripts/block-previews.py` and run the script. A unit test fails if
   a block has no preview image.
4. Create a migration with `npx payload migrate:create`.

Numeric block options are clamped again when the block loads its data (`blockLimits` in
`configs.ts`), because Payload does not validate drafts and a preview renders them.

Editors see drafts through `?preview=true`, which only works with a logged-in session.
Visitors get published pages only, both on the site and through the REST API.

## Testing

| What | How | Command |
|------|-----|---------|
| Core rules, block data shaping, page loading, access rules, theme | Vitest unit tests next to the code (`*.test.ts`) | `npm test` |
| Public pages, admin, API | Playwright against a fresh Docker environment | `npm run test:e2e` |
| Upgrade from the previous release, and draft privacy without test mode | Runs the previous image, then the new one, on the same database | `./scripts/test-upgrade.sh` |

## Data Model

### Collections

```
┌─────────────────┐     ┌─────────────────┐
│  ServiceGroups  │────▶│    Services     │
│  - name         │     │  - name         │
│  - description  │     │  - status       │
│  - order        │     │  - group        │
└─────────────────┘     └─────────────────┘
                              │
                    ┌─────────┴─────────┐
                    ▼                   ▼
           ┌─────────────────┐  ┌─────────────────┐
           │   Incidents     │  │  Maintenances   │
           │  - title        │  │  - title        │
           │  - status       │  │  - status       │
           │  - updates[]    │  │  - schedule     │
           │                 │  │  - updates[]    │
           └─────────────────┘  └─────────────────┘
                    │                   │
                    └─────────┬─────────┘
                              ▼
                    ┌─────────────────┐
                    │  Notifications  │
                    │  - title        │
                    │  - channel      │
                    │  - status       │
                    │  - content      │
                    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   Subscribers   │
                    │  - type         │
                    │  - email/phone  │
                    │  - active       │
                    └─────────────────┘
```

`Pages` stand apart from this graph: they reference service groups only to filter a
Services block.

### Globals

- **Settings** - Site name, branding, theme, localization
- **Email Settings**, **SMS Settings** - SMTP and Twilio credentials and templates

## Request Flow

### Status Page Request

```
Browser → Next.js route → load Page + context → PageShell → blocks → Payload API → PostgreSQL
                                                     ↓
                                               Rendered HTML
```

### Admin Panel Request

```
Browser → Next.js → Payload Admin → Payload API → PostgreSQL
                          ↓
                    React SPA
```

### Notification Flow

```
Save Incident → afterChange Hook → Create Notification Draft
                                          ↓
                              Admin Reviews Draft
                                          ↓
                              Click "Send Notification Now"
                                          ↓
                              API Queues Job
                                          ↓
                              Jobs Queue Processes
                                          ↓
                              SMTP/Twilio Sends
                                          ↓
                              Update Notification Status
```

## Key Design Decisions

### Why Payload CMS?

- Modern, TypeScript-first CMS
- Excellent admin UI out of the box
- Flexible data modeling
- Built-in authentication
- Jobs queue for background tasks

### Why Next.js App Router?

- Server components for performance
- Streaming and suspense support
- Built-in API routes
- Excellent developer experience

### Why PostgreSQL?

- Robust and reliable
- Excellent JSON support
- Widely supported
- Easy to backup and scale

### Why Separate Notifications Collection?

- Audit trail of all notifications
- Review before sending
- Retry failed notifications
- Clear status tracking

## Scaling Considerations

### Horizontal Scaling

- Application is stateless
- Can run multiple instances behind load balancer
- Shared PostgreSQL database

### Database

- Connection pooling (PgBouncer)
- Read replicas for high traffic
- Regular backups

### Jobs Queue

- Can add dedicated worker processes
- Automatic retries on failure
- Scales with subscriber count
