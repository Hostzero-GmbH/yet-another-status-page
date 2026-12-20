import type { BasePayload } from 'payload'
import { canUnsubscribe } from './unsubscribe'

export type UnsubscribeResult = 'unsubscribed' | 'already-unsubscribed' | 'not-found' | 'managed'

/** Ends the subscription a token belongs to. Shared by the confirmation page's API and the one-click address. */
export async function unsubscribeByToken(payload: BasePayload, token: string): Promise<UnsubscribeResult> {
  const result = await payload.find({
    collection: 'subscribers',
    where: { unsubscribeToken: { equals: token } },
    limit: 1,
  })
  const subscriber = result.docs[0]
  if (!subscriber) return 'not-found'

  const emailSettings = await payload.findGlobal({ slug: 'email-settings' })
  if (!canUnsubscribe(subscriber, emailSettings)) return 'managed'
  if (!subscriber.active) return 'already-unsubscribed'

  await payload.update({ collection: 'subscribers', id: subscriber.id, data: { active: false } })
  return 'unsubscribed'
}
