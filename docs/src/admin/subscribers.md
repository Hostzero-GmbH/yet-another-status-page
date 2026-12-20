# Managing Subscribers

Subscribers receive notifications about incidents and maintenance windows.

## Subscription Types

| Type | Description |
|------|-------------|
| **Email** | Receives notifications via email |
| **SMS** | Receives notifications via text message |

Each subscriber has one type. Users who want both should create two subscriptions.

## Adding Subscribers

### Manual Addition

1. Go to **Notifications → Subscribers**
2. Click **Create New**
3. Fill in:
   - **Type** - Email or SMS
   - **Email** - Email address (for email type)
   - **Phone** - Phone number with country code (for SMS type)
   - **Verified** - Whether the subscription is verified
   - **Active** - Whether to send notifications
4. Click **Save**

### Public Subscription

Users can subscribe via the public status page:

1. Click the "Subscribe" button on the status page
2. Enter their email or phone number
3. They appear in the Subscribers list

## Subscriber Fields

| Field | Description |
|-------|-------------|
| Type | Email or SMS |
| Email | Email address (for email subscribers) |
| Phone | Phone number with country code (for SMS) |
| Verified | Whether the subscription is verified |
| Active | Whether to receive notifications |
| Verification Token | Auto-generated token for verification |
| Unsubscribe Token | Auto-generated token for unsubscribe links |
| Groups | Subscriber groups this subscriber belongs to (see [Subscriber Groups](#subscriber-groups)) |
| Can unsubscribe | Whether emails to this subscriber carry an unsubscribe link (email only, on by default) |

## Active vs Inactive

- **Active** - Subscriber will receive notifications
- **Inactive** - Subscriber will NOT receive notifications

Subscribers become inactive when:

- They click the unsubscribe link in an email
- An admin manually deactivates them

## Unsubscribe Flow

Each email includes an unsubscribe link:

```
https://status.example.com/unsubscribe/{token}
```

When clicked:

1. User sees a confirmation message
2. Subscription is set to inactive
3. They no longer receive notifications

The unsubscribe link is unique per subscriber and doesn't expire.

Mail clients such as Gmail can show their own unsubscribe button. It uses a second address
from the email headers, `/api/unsubscribe/{token}`, which ends the subscription on a POST
without the confirmation step. Opening that address in a browser leads to the confirmation
page.

### Turning the unsubscribe link off

If a subscriber is a distribution list, anyone on that list could unsubscribe the whole
list with one click. For such a subscriber, turn off **Can unsubscribe**. Emails to that
address then have no unsubscribe link and no `List-Unsubscribe` header. Links from earlier
emails stop working as well: the unsubscribe page says that the subscription is managed by
an administrator. To stop the emails, deactivate or delete the subscriber in the admin.

To do the same for every subscriber, turn off **Include unsubscribe links** under
**Configuration → Email Settings**. Only do this when you manage all recipients yourself,
for example on an internal status page. Mail providers and anti-spam rules expect a way to
opt out of mail sent to the public.

People who subscribe through the status page always get an unsubscribe link, unless the
global switch is off.

## Subscriber Groups

By default a notification goes to every active subscriber. With groups you can send one to
some of them, for example only to developers.

1. Go to **Notifications → Subscriber Groups** and create a group. It has a name and an
   optional description. The group page lists its members.
2. Open a subscriber and choose the groups under **Groups**. A subscriber can be in several
   groups.
3. On an incident, a maintenance or a notification, set **Notify** to **Selected groups and
   subscribers** and pick the groups. See [Choosing who is notified](notifications.md#choosing-who-is-notified).

Groups are assigned in the admin only. People who subscribe on the status page are in no
group, so they get the notifications that go to all subscribers and no others.

If you delete a group, it is removed from its subscribers and from every incident,
maintenance and notification that named it.

## Phone Number Format

SMS phone numbers must include the country code:

- ✅ `+14155551234` (US)
- ✅ `+442071234567` (UK)
- ✅ `+33123456789` (France)
- ❌ `415-555-1234` (missing country code)
- ❌ `(415) 555-1234` (missing country code)

## Verification

The **Verified** field indicates whether the email/phone has been confirmed. 

For manually added subscribers, you can set this to true if you've verified the contact information.

## Bulk Operations

To deactivate multiple subscribers:

1. Select subscribers in the list view
2. Use bulk actions to update

## Privacy Considerations

- Store only necessary contact information
- Provide easy unsubscribe options
- Respect unsubscribe requests immediately
- Consider data retention policies
