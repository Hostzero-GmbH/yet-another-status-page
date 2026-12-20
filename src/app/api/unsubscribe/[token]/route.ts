import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unsubscribeByToken } from '@/delivery/unsubscribeByToken'
import { getServerUrl } from '@/lib/utils'

/**
 * One-click unsubscribe (RFC 8058)
 *
 * This is the address in the List-Unsubscribe header. A mail client that shows its own
 * "Unsubscribe" button sends a POST here, without cookies and without showing the answer
 * to anyone, so the POST has to do the whole job.
 */
type Context = { params: Promise<{ token: string }> }

export async function POST(_request: NextRequest, { params }: Context) {
  try {
    const { token } = await params
    const payload = await getPayload({ config })

    switch (await unsubscribeByToken(payload, token)) {
      case 'not-found':
        return NextResponse.json({ error: 'Invalid unsubscribe token' }, { status: 404 })
      case 'managed':
        return NextResponse.json({ error: 'This subscription is managed by an administrator' }, { status: 403 })
      default:
        return NextResponse.json({ success: true })
    }
  } catch (error) {
    console.error('Error processing one-click unsubscribe:', error)
    return NextResponse.json({ error: 'Failed to process unsubscribe request' }, { status: 500 })
  }
}

/**
 * A person who opens the header address in a browser gets the confirmation page. A GET
 * never unsubscribes, because mail scanners follow links.
 */
export async function GET(_request: NextRequest, { params }: Context) {
  const { token } = await params
  return NextResponse.redirect(`${getServerUrl()}/unsubscribe/${encodeURIComponent(token)}`, 303)
}
