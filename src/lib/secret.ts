/**
 * PAYLOAD_SECRET handling.
 *
 * Payload signs sessions (JWTs) and encrypts API keys with this secret, so a
 * publicly known value lets anyone forge an admin session. The app therefore
 * refuses to start when the secret is missing or is one of the placeholder
 * strings that ship in this repository's compose files, examples and docs.
 */

/** Placeholder values that have shipped in this repository and must never be used. */
const PLACEHOLDER_SECRETS = new Set([
  'change-this-to-a-random-32-char-string',
  'default-secret-change-me',
  'your-super-secret-key-change-this-in-production',
  'your-super-secret-key-here-32ch',
  'your-development-secret-key',
  'build-time-secret',
])

/** Secrets used by the development setups in this repository. Rejected in production. */
const DEVELOPMENT_SECRETS = new Set(['dev-secret-key-change-in-production'])

const HOW_TO_FIX =
  'Generate one with `openssl rand -hex 32` and set it as the PAYLOAD_SECRET environment variable.'

export function getPayloadSecret(env: NodeJS.ProcessEnv = process.env): string {
  const secret = env.PAYLOAD_SECRET?.trim() ?? ''

  // `next build` evaluates the config but never serves requests, and the
  // secret is not baked into the build output. Allow a dummy value there.
  if (env.NEXT_PHASE === 'phase-production-build') {
    return secret || 'build-time-secret'
  }

  if (!secret) {
    throw new Error(`PAYLOAD_SECRET is not set. ${HOW_TO_FIX}`)
  }

  if (
    PLACEHOLDER_SECRETS.has(secret) ||
    (env.NODE_ENV === 'production' && DEVELOPMENT_SECRETS.has(secret))
  ) {
    throw new Error(
      `PAYLOAD_SECRET is set to a publicly known placeholder value. ${HOW_TO_FIX}`,
    )
  }

  if (secret.length < 32) {
    console.warn(
      '[security] PAYLOAD_SECRET is shorter than 32 characters. Use a longer random value.',
    )
  }

  return secret
}
