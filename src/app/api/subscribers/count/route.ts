import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { countRecipients } from '@/delivery/recipients'

export async function GET(request: NextRequest) {
  try {
    const payload = await getPayload({ config })

    // Admin UI only
    const { user } = await payload.auth({ headers: request.headers })
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    const { searchParams } = new URL(request.url)
    const channel = searchParams.get('channel') || 'both'

    // The audience as it currently is in the notification form, saved or not
    const list = (name: string) =>
      (searchParams.get(name) || '')
        .split(',')
        .filter(Boolean)
        .map((id) => (/^\d+$/.test(id) ? Number(id) : id))

    const count = await countRecipients(
      payload,
      {
        audience: searchParams.get('audience') === 'selected' ? 'selected' : 'all',
        audienceGroups: list('groups'),
        audienceSubscribers: list('subscribers'),
      },
      channel,
    )

    return NextResponse.json({ count })
  } catch (error) {
    console.error('Error counting subscribers:', error)
    return NextResponse.json({ count: 0, error: 'Failed to count subscribers' }, { status: 500 })
  }
}
