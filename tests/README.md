# Testing Guide

This directory contains the end-to-end tests. The project has three kinds of tests:

| What | Where | Command |
|------|-------|---------|
| Unit tests (Vitest) | `src/**/*.test.ts`, next to the code | `npm test` |
| End-to-end tests (Playwright) | `tests/e2e/` | `npm run test:e2e` |
| Upgrade test | `scripts/test-upgrade.sh` | `./scripts/test-upgrade.sh` |

The upgrade test starts the previous release on an empty database, adds data, then starts
the current build on the same database. It checks that the production migrations run and
that the public pages still show the data. It then restarts the build without test mode and
checks that page drafts stay private. The E2E environment runs in development mode and does
not use the migrations.

## E2E Tests (Playwright)

End-to-end tests using Playwright to test the full application.

### Test Environment Architecture

Tests run in an **isolated Docker environment** to ensure:
- ✅ Clean database for each test run
- ✅ No interference with development data
- ✅ Consistent, reproducible results

```
┌─────────────────────────────────────────────────────────────┐
│                    Test Environment                          │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐      │
│  │   App       │───▶│  Postgres   │    │  Playwright │      │
│  │  :3001      │    │   (fresh)   │    │   Tests     │      │
│  └─────────────┘    └─────────────┘    └─────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### Prerequisites

1. **Docker** - Required for the isolated test environment
2. **Node.js 26+** - For running Playwright

### Setup

Install Playwright browsers (first time only):

```bash
npm install
npx playwright install chromium
```

### Running Tests

```bash
# Run all E2E tests in isolated Docker environment (recommended)
npm run test:e2e

# Run with browser visible
npm run test:e2e:headed

# Run in debug mode (step through tests)
npm run test:e2e:debug

# Run with Playwright UI (interactive mode)
npm run test:e2e:ui

# View last test report
npm run test:e2e:report
```

### How the Test Runner Works

When you run `npm run test:e2e`:

1. **Docker Compose** starts:
   - Fresh PostgreSQL database (no persistent data)
   - Application in development mode (auto-creates schema)
   - Environment variable `PAYLOAD_PUBLIC_ALLOW_WRITES=true` for test access

2. **Seed Script** runs to create test data:
   - Service groups and services
   - Sample incidents and maintenances
   
3. **Playwright** executes tests against `http://localhost:3001`

4. **Cleanup** - All Docker containers and volumes are removed

### Fast Mode (Development)

For quick iteration during test development, you can run tests against an existing dev server:

```bash
# Start your dev server first, with PAYLOAD_PUBLIC_ALLOW_WRITES=true set for the app
docker compose -f docker-compose.dev.yml up -d

# Run tests without Docker isolation
npm run test:e2e:fast
```

⚠️ **Warning**: Fast mode uses your dev database and may leave test data behind.

### Writing Tests

Tests are located in `tests/e2e/`. Each test file covers a specific feature:

```
tests/
├── e2e/
│   ├── global-setup.ts          # Waits for the app before the run
│   ├── status-page.spec.ts      # Main status page
│   ├── incident-page.spec.ts    # Incident detail pages
│   ├── maintenance-page.spec.ts # Maintenance pages
│   ├── maintenance-status-fix.spec.ts # Schedule-driven maintenance status
│   ├── history-page.spec.ts     # Incident history
│   ├── pages.spec.ts            # Composable pages, theme, status labels, search indexing
│   ├── impact.spec.ts           # Incident impact sets and restores service status
│   ├── templates.spec.ts        # Incident and maintenance templates, through the admin form
│   ├── audiences.spec.ts        # Subscriber groups and who a notification reaches
│   ├── graphql.spec.ts          # GraphQL schema builds and answers
│   ├── subscribe.spec.ts        # Subscription flows
│   ├── unsubscribe.spec.ts      # Unsubscribe link, also when it is turned off
│   ├── theme-toggle.spec.ts     # Dark/light mode
│   ├── admin.spec.ts            # Admin panel (skipped - slow to compile)
│   ├── api.spec.ts              # Payload REST endpoints
│   └── api-v1.spec.ts           # Public API (/api/v1)
├── seed/
│   └── seed-test-data.mjs       # Test data seeding
└── utils/
    └── payload-helpers.ts       # API helpers for tests
```

### Creating Test Data

Use the Payload REST API helpers in your tests:

```typescript
import { 
  createServiceGroup, 
  createService,
  createIncident 
} from '../utils/payload-helpers'

test('my test', async ({ page }) => {
  // Create test data
  const group = await createServiceGroup({ name: 'Test Group' })
  const service = await createService({ 
    name: 'Test Service', 
    group: group.id 
  })
  
  // Use the data in your test
  await page.goto('/')
  await expect(page.getByText('Test Service')).toBeVisible()
})
```

### CI/CD Integration

The GitHub Actions workflow (`.github/workflows/e2e-tests.yml`) runs on pushes and pull
requests to `main`. It runs lint, typecheck, the unit tests and the E2E tests, and the
upgrade test as a second job.

Test artifacts (reports, screenshots) are uploaded on failure for debugging.

### Debugging Failed Tests

1. **View the test report**:
   ```bash
   npm run test:e2e:report
   ```

2. **Run in debug mode**:
   ```bash
   npm run test:e2e:debug
   ```

3. **Check test artifacts**:
   - Screenshots are saved in `test-results/`
   - HTML report in `playwright-report/`

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PLAYWRIGHT_BASE_URL` | Application URL | `http://localhost:3000` (the test runner sets `http://localhost:3001`) |
| `PAYLOAD_PUBLIC_ALLOW_WRITES` | Allow unauthenticated writes | `false` |
| `CI` | Forbids `test.only`, enables retries and limits workers | (unset) |
