import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unsubscribeByToken } from '@/delivery/unsubscribeByToken'

export async function POST(request: NextRequest) {
  try {
    const payload = await getPayload({ config })
    const body = await request.json()

    const { token } = body

    if (!token || typeof token !== 'string') {
      return NextResponse.json(
        { error: 'Missing unsubscribe token' },
        { status: 400 }
      )
    }

    switch (await unsubscribeByToken(payload, token)) {
      case 'not-found':
        return NextResponse.json({ error: 'Invalid unsubscribe token' }, { status: 404 })
      case 'managed':
        return NextResponse.json({ error: 'This subscription is managed by an administrator' }, { status: 403 })
      case 'already-unsubscribed':
        return NextResponse.json({ success: true, message: 'Already unsubscribed' })
      default:
        return NextResponse.json({ success: true, message: 'Successfully unsubscribed' })
    }
  } catch (error) {
    console.error('Error processing unsubscribe:', error)
    return NextResponse.json(
      { error: 'Failed to process unsubscribe request' },
      { status: 500 }
    )
  }
}
