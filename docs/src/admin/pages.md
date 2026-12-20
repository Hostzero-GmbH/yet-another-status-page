# Pages

A page is an ordered list of blocks. You choose which blocks a page shows and in which order.
The header, the footer and the theme come from Site Settings and are the same on every page.

Pages only decide what visitors see. Services, incidents, maintenances, subscribers and
notifications work the same whatever your pages look like.

## Built-in and custom pages

Go to **Pages** in the admin panel.

| Page type | Address | What it is |
|-----------|---------|------------|
| Home page | `/` | The status page itself |
| Incident page | `/i/<id>` | The permalink of one incident |
| Maintenance page | `/m/<id>` | The permalink of one maintenance |
| History page | `/history/<week>` | One week of past incidents. `/history` redirects to the current week. |
| Custom page | `/<slug>` | Anything else, for example `/sla` |

There is one page of each built-in type. They are created on first start with the default
layout. If one is deleted or unpublished, the site falls back to that default.

You can add any number of custom pages. A custom page has a slug, which is its address, and
an optional meta description for search results. The slug takes lowercase letters, numbers
and hyphens. These addresses are taken and cannot be used as a slug: `home`, `incident`,
`maintenance`, `history`, `i`, `m`, `admin`, `api`, `unsubscribe`, `media` and
`block-previews`.

A page holds up to 30 blocks.

## Blocks

The block picker shows a small drawing of each block.

| Block | Shows | Options |
|-------|-------|---------|
| Status Banner | The overall status across all services | For each status: whether the banner appears, and its text |
| Services | Service groups with the status of each service | Limit to selected groups; which groups start expanded |
| Status Legend | What the status icons mean | None |
| Scheduled Maintenance | Scheduled, running and recently finished maintenances | Heading, limit (1 to 50) |
| Recent Incidents | Incidents of the last days, by day | Heading, number of days (1 to 30), link to the history |
| Text | Free text | Rich text |
| Subscribe | A call to subscribe to notifications | Heading, text |
| Back Link | A link back to the home page | Label, optional "Copy link" button |
| Incident Summary | Title, state, dates and affected services of an incident | None |
| Incident Updates | The timeline of an incident | Heading |
| Maintenance Summary | Title, state, schedule and affected services of a maintenance | None |
| Maintenance Updates | The timeline of a maintenance | Heading |
| Week of Incidents | The week a history page is about | Heading |

The last five blocks need to know which incident, maintenance or week they belong to, so the
editor only offers them on the matching page type. All other blocks work on any page, and
more than once. Two Services blocks with different groups give you two separate sections.

To show the banner only during outages, untick the statuses you do not want it for, for
example Operational and Maintenance. The banner texts are stored on the block. A Custom
Status Message under Site Settings → Status Override replaces them while it is set. It applies
to every status and does not depend on the Enable Maintenance Mode checkbox above it, so use
the block's texts when the wording should differ per status.

## Drafts and live preview

The editor saves your changes as a draft while you work. They go live when you click
**Publish changes**. Live Preview shows the draft next to the editor and refreshes as you
type. Visitors never see drafts. The preview of the incident or maintenance page uses your
most recent incident or maintenance, so one has to exist.

## Status labels

The names of statuses, such as "Operational", "Investigating" or "Scheduled", are set once
under **Site Settings → Status Labels**. Every block uses them, and so do notifications and
the Atom feed. If you rename one there, it changes everywhere. The values in the API stay
the same.

Text that belongs to one block is set on that block: the banner sentences, headings and
link labels.

## Search engines

**Site Settings → SEO → Allow search engines to index this site** is on by default. When it
is off, every page carries a `noindex` tag, `/robots.txt` disallows everything, and the Atom
and calendar feeds send an `X-Robots-Tag: noindex, nofollow` header. The site stays
reachable for anyone who has the address.

## Theme

Under **Site Settings → Theme** you set two accent colors, one for light mode and one for
dark mode. They color links and buttons. Pick them with the color picker or type a hex
value. Both start at the built-in colors, and both are required.

Custom CSS is added to every public page after the built-in styles. Colors are CSS variables
that hold HSL values:

```css
:root { --status-operational: 160 84% 39%; }
.dark { --background: 222 47% 7%; }
```

In [demo mode](../getting-started/demo-mode.md) custom CSS is not applied, because anyone
can log in there.

## Upgrading from 0.7

You do not need to do anything. The database migration runs on start, and the built-in pages
are created with a layout that matches the fixed pages of earlier versions.

Each status now has one name, which changes three words:

- A degraded service is labelled "Degraded Performance" on the page. It used to say
  "Degraded" in the service list and "Degraded Performance" in the legend.
- The badge of a maintenance that has not started says "Scheduled", as its timeline,
  notifications and the feed always did. It used to say "Upcoming".
- In the admin panel, the service status "Under Maintenance" is now "Maintenance", and the
  maintenance status "Upcoming" is now "Scheduled".

You can change any of these under Status Labels.
