# Managing Services

Services represent the components of your infrastructure that you want to display on the status page.

## Service Groups

Service groups organize related services together.

### Creating a Service Group

1. Go to **Status → Service Groups**
2. Click **Create New**
3. Enter a name (e.g., "Core Infrastructure", "API Services")
4. Optionally add a description
5. Click **Save**

### Ordering Groups

Drag and drop service groups to reorder them on the status page.

## Services

Services are individual components within a group.

### Creating a Service

1. Go to **Status → Services**
2. Click **Create New**
3. Fill in:
   - **Name** - Display name (e.g., "API Gateway")
   - **Description** - Brief description
   - **Service Group** - Which group it belongs to
   - **Status** - Current operational status
4. Click **Save**

### Service Statuses

| Status | Color | Description |
|--------|-------|-------------|
| Operational | 🟢 Green | Service is working normally |
| Degraded Performance | 🟡 Yellow | Service is slow or partially impaired |
| Partial Outage | 🟠 Orange | Some functionality unavailable |
| Major Outage | 🔴 Red | Service is completely unavailable |
| Maintenance | 🔵 Blue | Service is undergoing planned maintenance |

### Setting the status

You can set a service's status yourself, or let an incident do it: an incident with an
**Impact on affected services** sets the status while it is open and returns the service to
Operational when it is resolved (see [Incidents](./incidents.md#service-status)). Incidents
without an impact and maintenances do not change it. The overall status in the banner is the worst status of
any service.

You can rename the statuses under **Site Settings → Status Labels**
(see [Pages](./pages.md#status-labels)).

## Best Practices

### Naming

- Use clear, user-facing names
- Avoid internal jargon
- Be consistent with naming conventions

### Grouping

- Group by function (e.g., "Core", "APIs", "Integrations")
- Keep groups manageable (5-10 services each)
- Consider your users' perspective

### Granularity

- Not too broad (users need to know what's affected)
- Not too narrow (too many services is overwhelming)
- Aim for 10-30 total services for most deployments
