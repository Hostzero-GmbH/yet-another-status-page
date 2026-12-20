# Managing Incidents

Incidents represent unplanned service disruptions or issues affecting your infrastructure.

## Creating an Incident

1. Go to **Status → Incidents**
2. Click **Create New**
3. Fill in the incident details:
   - **Title** - Brief description (e.g., "API Gateway Latency Issues")
   - **Affected Services** - Select impacted services
   - **Impact on affected services** - Optional. Sets the status of those services (see [Service status](#service-status))
   - **Updates** - The first update is already there. Write its message and change its status if needed
4. Click **Save**

That is all a simple incident needs. Two more things are there when you want them:

- **Start from a template** - A row at the top of the form that fills it from saved values. It only appears once you have created a template (see [Templates](#templates)).
- **More options** - Folded at the end of the form. It holds **Notify**: all subscribers, or selected groups and subscribers (see [Choosing who is notified](notifications.md#choosing-who-is-notified)). The header shows when a chosen audience is set, also while it is folded.

The incident's status is not set directly. It is always the status of its latest update.

A notification draft is automatically created when you save.

## Incident Statuses

| Status | Description |
|--------|-------------|
| **Investigating** | Issue detected, investigating cause |
| **Identified** | Root cause identified, working on fix |
| **Monitoring** | Fix applied, monitoring for stability |
| **Resolved** | Issue fully resolved |

### Status Flow

```
Investigating → Identified → Monitoring → Resolved
```

You can skip statuses if appropriate (e.g., go directly to Resolved for quick fixes).

An incident has no severity of its own. What visitors see as the overall status comes from
the status of your services, so set the affected services to "Degraded Performance",
"Partial Outage" or "Major Outage" yourself (see [Managing Services](./services.md)).

## Adding Updates

As the incident progresses, add updates to the timeline:

1. Open the incident
2. Scroll to **Updates**
3. Click **Add Update**
4. Fill in:
   - **Status** - Current status
   - **Message** - Update details
   - **Created At** - When this update occurred
5. Click **Save**

A new notification draft is automatically created for each update.

## Resolving an Incident

1. Open the incident
2. Add an update with the status "Resolved"
3. Click **Save**. The **Resolved At** timestamp is set from that update.
4. Set the affected services back to "Operational"
5. Review and send the final notification

## Service status

An incident can set the status of its affected services for you. Choose an **Impact on
affected services** (Degraded Performance, Partial Outage or Major Outage) and save:

- While the incident is open, every affected service shows that status.
- When you post a "Resolved" update, each service goes back to Operational, unless another
  open incident still affects it. In that case it shows the worst impact that is left.
- Changing the impact or the affected services of an open incident, or deleting it, is
  applied on save in the same way.

If you leave the impact empty, the incident does not touch any service, and you set
service status by hand as before.

An incident with an impact owns the status of its services while it is open. A status you
set by hand on such a service in the meantime is replaced when the incident changes or is
resolved.

## Templates

If you write the same kind of incident again and again, save it as a template under
**Status → Incident Templates**. A template has a name and any of these: a title, affected
services, an impact, an audience under **Notify**, and updates with a status and a message. Every field except the name is optional.

To use one, start a new incident, pick the template under **Start from a template** at the top of the form and
click **Apply template**. The form is filled in and nothing is saved yet, so you can still
change every field. Fields that the template leaves empty keep what you had typed.

The updates of the new incident are dated at the moment you apply the template. The picker
only appears on a new incident. An existing incident is changed through its updates.

Templates are for editors. Visitors cannot read them, and they are not part of the public
API.

## Incident Permalinks

Each incident gets a unique short ID (e.g., `abc123`) that creates a permanent link:

```
https://status.example.com/i/abc123
```

This link is included in notifications and remains valid even if the title changes.

## Best Practices

### Titles

- Be specific but concise
- Include the affected component
- Avoid blame or technical jargon

Good: "Payment Processing Delays"
Bad: "Database server crashed due to OOM killer"

### Updates

- Post updates every 30-60 minutes during active incidents
- Be honest about what you know and don't know
- Set expectations for next update

### Resolution

- Confirm the issue is fully resolved before closing
- Include a brief summary of what happened
- Thank users for their patience

## Example Timeline

```
┌─────────────────────────────────────────────────────────────┐
│ API Gateway Latency Issues                                  │
├─────────────────────────────────────────────────────────────┤
│ 🟡 Investigating - 10:00 AM                                 │
│    We are investigating reports of slow API responses.      │
├─────────────────────────────────────────────────────────────┤
│ 🟡 Identified - 10:30 AM                                    │
│    Root cause identified as a misconfigured load balancer.  │
│    Our team is implementing a fix.                          │
├─────────────────────────────────────────────────────────────┤
│ 🟢 Monitoring - 11:00 AM                                    │
│    Fix deployed. We are monitoring for stability.           │
├─────────────────────────────────────────────────────────────┤
│ 🟢 Resolved - 11:30 AM                                      │
│    This incident has been resolved. API response times      │
│    have returned to normal.                                 │
└─────────────────────────────────────────────────────────────┘
```
