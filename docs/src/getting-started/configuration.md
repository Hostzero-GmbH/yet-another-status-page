# Configuration

Yet Another Status Page is configured through environment variables and the admin panel.

## Environment Variables

### Required

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URI` | PostgreSQL connection string | `postgres://user:pass@host:5432/db` |
| `PAYLOAD_SECRET` | Secret key for sessions and encryption (min 32 chars). Generate one with `openssl rand -hex 32`. The app refuses to start when it is unset or a placeholder value | (random string) |
| `SERVER_URL` | Public URL of your status page | `https://status.example.com` |

> **Note**: On Vercel, both `POSTGRES_URL` and `SERVER_URL` are automatically detected:
> - `POSTGRES_URL` is set when you add a Vercel Postgres database
> - `SERVER_URL` falls back to `VERCEL_PROJECT_PRODUCTION_URL` or `VERCEL_URL` if not explicitly set
>
> The app supports both `DATABASE_URI` and `POSTGRES_URL` for database connections.

### Vercel Deployment

When deploying to Vercel, you need to configure Vercel Blob storage for media uploads (since Vercel's filesystem is read-only):

| Variable | Description | How to Get |
|----------|-------------|------------|
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob storage token | [Create a Blob store](https://vercel.com/docs/storage/vercel-blob/quickstart) in your Vercel project |

**Steps to set up Vercel Blob:**

1. Go to your Vercel project dashboard
2. Navigate to **Storage** → **Create Database** → **Blob**
3. Copy the `BLOB_READ_WRITE_TOKEN` from the environment variables
4. The token is automatically added to your deployment environment

> **Note**: Media uploads will not work on Vercel without Vercel Blob storage configured.

### Optional

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment mode | `production` |

### SSO/OIDC Authentication (Optional)

Enable Single Sign-On with any OIDC-compliant identity provider (Keycloak, Okta, Auth0, Azure AD, Google).

| Variable | Description | Default |
|----------|-------------|---------|
| `OIDC_CLIENT_ID` | OAuth2 client ID | - |
| `OIDC_CLIENT_SECRET` | OAuth2 client secret | - |
| `OIDC_AUTH_URL` | Authorization endpoint | - |
| `OIDC_TOKEN_URL` | Token endpoint | - |
| `OIDC_USERINFO_URL` | User info endpoint | - |
| `OIDC_SCOPES` | OAuth scopes | `openid profile email` |
| `OIDC_AUTO_CREATE` | Create users on first login | `true` |
| `OIDC_ALLOWED_GROUPS` | Comma-separated list of allowed groups | (allow all) |
| `OIDC_GROUP_CLAIM` | Claim name containing groups | `groups` |
| `OIDC_DISABLE_LOCAL_LOGIN` | Disable password login (SSO-only) | `false` |
| `OIDC_BUTTON_LABEL` | Text of the SSO button on the admin login page | `Sign in with SSO` |

When all five required variables are set, the admin login page (`/admin/login`) shows an SSO button below the password form. With `OIDC_DISABLE_LOCAL_LOGIN=true` the button is the only way to sign in.

![Admin login page with the SSO button](../images/sso-login.jpg)

If a sign-in attempt fails, the login page shows the reason (sign-in failed, account not in an allowed group, or identity provider unreachable); details are written to the server log.

#### Provider-Specific URLs

**Keycloak:**
```env
OIDC_AUTH_URL=https://keycloak.example.com/realms/{realm}/protocol/openid-connect/auth
OIDC_TOKEN_URL=https://keycloak.example.com/realms/{realm}/protocol/openid-connect/token
OIDC_USERINFO_URL=https://keycloak.example.com/realms/{realm}/protocol/openid-connect/userinfo
```

**Okta:**
```env
OIDC_AUTH_URL=https://{domain}.okta.com/oauth2/default/v1/authorize
OIDC_TOKEN_URL=https://{domain}.okta.com/oauth2/default/v1/token
OIDC_USERINFO_URL=https://{domain}.okta.com/oauth2/default/v1/userinfo
```

**Auth0:**
```env
OIDC_AUTH_URL=https://{tenant}.auth0.com/authorize
OIDC_TOKEN_URL=https://{tenant}.auth0.com/oauth/token
OIDC_USERINFO_URL=https://{tenant}.auth0.com/userinfo
```

**Azure AD:**
```env
OIDC_AUTH_URL=https://login.microsoftonline.com/{tenant}/oauth2/v2.0/authorize
OIDC_TOKEN_URL=https://login.microsoftonline.com/{tenant}/oauth2/v2.0/token
OIDC_USERINFO_URL=https://graph.microsoft.com/oidc/userinfo
```

**Google:**
```env
OIDC_AUTH_URL=https://accounts.google.com/o/oauth2/v2/auth
OIDC_TOKEN_URL=https://oauth2.googleapis.com/token
OIDC_USERINFO_URL=https://openidconnect.googleapis.com/v1/userinfo
```

#### Callback URL

When configuring your identity provider, set the callback/redirect URL to:
```
https://your-status-page.com/api/users/oauth/callback
```

#### Group-Based Access Control

To restrict access to specific groups from your identity provider:

1. Configure your IdP to include group claims in the userinfo response
2. Set `OIDC_ALLOWED_GROUPS` to a comma-separated list of allowed groups
3. If your IdP uses a different claim name, set `OIDC_GROUP_CLAIM`

**Example Keycloak Setup:**

1. Create a client scope named "groups" with a **Group Membership** mapper:
   - Token Claim Name: `groups`
   - Add to userinfo: On
2. Add the scope to your client
3. Configure the status page:

```env
OIDC_SCOPES=openid profile email groups
OIDC_ALLOWED_GROUPS=status-page-admins,status-page-editors
```

#### SSO-Only Mode

To disable password login and require SSO for all users:

```env
OIDC_DISABLE_LOCAL_LOGIN=true
```

> **Warning**: Ensure SSO is working correctly before enabling this option, or you may lock yourself out!

## Admin Panel Settings

The admin panel has three configuration sections under **Configuration**:

### Site Settings

Access **Configuration → Site Settings** to configure:

- **Site Name**: Displayed in the header and emails
- **Site Description**: Meta description for SEO
- **Favicon**: Custom favicon for your status page
- **Logos**: Light and dark theme logos
- **SEO**: Meta titles and descriptions, and whether search engines may index the site
- **Theme**: Accent colors for light and dark mode, custom CSS
- **Status Labels**: The names of service, incident and maintenance statuses
- **Status Override**: Maintenance mode, and one banner message that replaces the text for every status
- **Maintenance**: How long finished maintenances stay on the status page
- **Localization**: Timezone, locale, and week start (see below)

Theme, status labels and search indexing are described in [Pages](../admin/pages.md). The pages themselves are edited under **Pages**, not in the settings.

#### Localization

These settings control the **admin calendar** and the **site clock** visitors see.

| Setting | Description | Default |
|---------|-------------|---------|
| Timezone | IANA timezone for timestamps, history week boundaries, and admin date pickers | `UTC` |
| Locale | BCP 47 locale for date/time formatting (e.g. `en-US`, `de-DE`, `fr-FR`) | `en-US` |
| Week starts on | First day of the week for incident history and admin date pickers | Monday |

Public pages always show the **site timezone**, not the visitor’s local time, so “maintenance at 15:00” means the same instant for everyone. A footer notice explains this (for example: “All times in Europe/Berlin. This is the status page timezone.”). Individual timestamps also include a short zone abbreviation.

Admin date pickers use the same timezone, locale, and week start, so times you enter match what visitors see.

### Email Settings

Access **Configuration → Email Settings** to configure email notifications:

| Setting | Description |
|---------|-------------|
| Enable Email Subscriptions | Allow users to subscribe via email |
| SMTP Host | Your mail server hostname |
| SMTP Port | Usually 587 (TLS) or 465 (SSL) |
| SMTP Security | None, TLS, or SSL |
| SMTP Username | Authentication username |
| SMTP Password | Authentication password |
| From Address | Sender email address |
| From Name | Sender display name |
| Reply-To | Reply-to address (optional) |

### SMS Settings

Access **Configuration → SMS Settings** to configure SMS notifications:

| Setting | Description |
|---------|-------------|
| Enable SMS Subscriptions | Allow users to subscribe via SMS |
| Account SID | Your Twilio Account SID |
| Auth Token | Your Twilio Auth Token |
| From Number | Your Twilio phone number (required if not using Messaging Service) |
| Messaging Service SID | Alternative to From Number for better deliverability |

#### SMS Templates

You can customize the SMS message templates with these placeholders:

| Placeholder | Description |
|-------------|-------------|
| `{{siteName}}` | Your site name from Site Settings |
| `{{title}}` | Incident or maintenance title |
| `{{status}}` | Current status (e.g., Investigating, Resolved) |
| `{{message}}` | Update message content |
| `{{schedule}}` | Maintenance schedule (maintenance only) |
| `{{url}}` | Link to the incident/maintenance page |

Available templates:
- **New Incident Template** - For initial incident notifications
- **Incident Update Template** - For incident status updates
- **New Maintenance Template** - For scheduled maintenance announcements
- **Maintenance Update Template** - For maintenance status updates

You can also configure **Title Max Length** and **Message Max Length** to control truncation.

## Testing Notifications

After configuring SMTP or Twilio:

1. Create a test subscriber in **Notifications → Subscribers**
2. Create a test incident in **Status → Incidents**
3. Check the **Notifications** collection for the auto-generated draft
4. Click **Send Notification Now** to test

## Security Recommendations

1. **Use strong secrets**: Generate a random 32+ character string for `PAYLOAD_SECRET`
2. **Use HTTPS**: Always deploy behind HTTPS in production
3. **Secure database**: Use strong passwords and restrict database access
4. **Regular backups**: Schedule regular database backups
