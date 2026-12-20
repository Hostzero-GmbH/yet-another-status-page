import type { Page } from '@playwright/test'

/**
 * Logging in for tests that need an editor: the admin panel, and collections that are
 * closed even in test mode (notifications). All specs share one user, because only the
 * very first user can register without a login and specs run in parallel.
 */
const API = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000'

// A user that only exists in the throwaway test database
const editor = { email: 'e2e-editor@example.test', password: 'e2e-editor-only-1' }

async function post(path: string) {
  const response = await fetch(`${API}/api${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(editor),
  })
  return (await response.json().catch(() => ({}))) as { token?: string }
}

/** A token for the Authorization header (`JWT <token>`). The first caller registers the user. */
export async function editorToken(): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const token = (await post('/users/first-register')).token ?? (await post('/users/login')).token
    if (token) return token
    // Another spec is registering the user right now
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  throw new Error('Could not log in as the E2E editor')
}

/** Logs the browser in by cookie. */
export async function logIn(page: Page) {
  await page.context().addCookies([{ name: 'payload-token', value: await editorToken(), url: API }])
}
