/**
 * Recipients
 *
 * Who gets a notification. A notification goes to all active subscribers, or to a chosen
 * audience: the members of some subscriber groups plus individually chosen subscribers.
 * Sending and the recipient count shown on a draft both use this rule, so the number an
 * editor sees before sending is the number of messages that go out.
 */
import type { BasePayload, Where } from 'payload'

type Id = number | string
type Ref = Id | { id: Id } | null | undefined

export const audienceOptions = [
  { label: 'All subscribers', value: 'all' },
  { label: 'Selected groups and subscribers', value: 'selected' },
] as const

export type AudienceMode = (typeof audienceOptions)[number]['value']

/** The audience fields as they appear on incidents, maintenances, templates and notifications. */
export interface Audience {
  audience?: AudienceMode | null
  audienceGroups?: Ref[] | null
  audienceSubscribers?: Ref[] | null
}

export interface ResolvedAudience {
  audience: AudienceMode
  audienceGroups: Id[]
  audienceSubscribers: Id[]
}

const ids = (refs: Ref[] | null | undefined): Id[] => [
  ...new Set(
    (refs ?? [])
      .map((ref) => (ref && typeof ref === 'object' ? ref.id : ref))
      .filter((id): id is Id => id !== null && id !== undefined && id !== ''),
  ),
]

/** Plain ids and a definite mode. Unset means all subscribers, as before audiences existed. */
export function resolveAudience(source: Audience | null | undefined): ResolvedAudience {
  if (source?.audience !== 'selected') return { audience: 'all', audienceGroups: [], audienceSubscribers: [] }
  return {
    audience: 'selected',
    audienceGroups: ids(source.audienceGroups),
    audienceSubscribers: ids(source.audienceSubscribers),
  }
}

/** A chosen audience with nothing in it reaches nobody. It never falls back to everyone. */
export function audienceIsEmpty(source: Audience | null | undefined): boolean {
  const { audience, audienceGroups, audienceSubscribers } = resolveAudience(source)
  return audience === 'selected' && audienceGroups.length === 0 && audienceSubscribers.length === 0
}

export const emptyAudienceMessage =
  'Choose at least one group or subscriber, or notify all subscribers.'

/**
 * The query for the subscribers of one type that a notification reaches, or null when it
 * reaches nobody. One query per type, so a subscriber who is in two chosen groups, or
 * chosen both through a group and individually, is found once.
 */
export function recipientsWhere(source: Audience | null | undefined, type: 'email' | 'sms'): Where | null {
  const base: Where[] = [{ active: { equals: true } }, { type: { equals: type } }]
  const { audience, audienceGroups, audienceSubscribers } = resolveAudience(source)
  if (audience === 'all') return { and: base }

  const chosen: Where[] = []
  if (audienceGroups.length > 0) chosen.push({ groups: { in: audienceGroups } })
  if (audienceSubscribers.length > 0) chosen.push({ id: { in: audienceSubscribers } })
  if (chosen.length === 0) return null

  return { and: [...base, { or: chosen }] }
}

const typesFor = (channel: string | null | undefined): Array<'email' | 'sms'> =>
  channel === 'email' ? ['email'] : channel === 'sms' ? ['sms'] : ['email', 'sms']

/** How many messages a notification with this audience and channel would send right now. */
export async function countRecipients(
  payload: BasePayload,
  source: Audience | null | undefined,
  channel: string | null | undefined,
): Promise<number> {
  let count = 0
  for (const type of typesFor(channel)) {
    const where = recipientsWhere(source, type)
    if (!where) continue
    count += (await payload.count({ collection: 'subscribers', where })).totalDocs
  }
  return count
}
