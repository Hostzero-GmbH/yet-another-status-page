/**
 * Runs once when the server starts, before it accepts requests.
 * Stops the process when PAYLOAD_SECRET is missing or a known placeholder,
 * so a misconfigured install fails at startup instead of on the first request.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return

  const { getPayloadSecret } = await import('@/lib/secret')
  try {
    getPayloadSecret()
  } catch (error) {
    console.error(`\n[security] ${(error as Error).message}\n`)
    process.exit(1)
  }
}
