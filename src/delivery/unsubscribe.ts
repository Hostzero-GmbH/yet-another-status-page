/**
 * Unsubscribing
 *
 * A subscriber normally gets a personal unsubscribe link in every email. That is wrong when
 * the address is a distribution list, where one reader would unsubscribe everybody. The
 * link can therefore be turned off for one subscriber, or for all of them in Email Settings.
 * The same rule decides what an email contains and whether an existing link still works.
 */
type SubscriberFlags = { allowUnsubscribe?: boolean | null; unsubscribeToken?: string | null }
type EmailFlags = { unsubscribeLinks?: boolean | null }

/** Unset counts as allowed, which is how every subscriber behaved before the switches existed. */
export function canUnsubscribe(subscriber: SubscriberFlags, emailSettings: EmailFlags | null | undefined): boolean {
  return emailSettings?.unsubscribeLinks !== false && subscriber.allowUnsubscribe !== false
}

/** The link to put into an email, or undefined when the email must not carry one. */
export function unsubscribeUrlFor(
  subscriber: SubscriberFlags,
  emailSettings: EmailFlags | null | undefined,
  siteUrl: string,
): string | undefined {
  if (!subscriber.unsubscribeToken || !canUnsubscribe(subscriber, emailSettings)) return undefined
  return `${siteUrl}/unsubscribe/${subscriber.unsubscribeToken}`
}

/**
 * The address for the List-Unsubscribe header. Unlike the link in the body, which opens a
 * confirmation page, this one unsubscribes on a POST, as mail clients send it for their
 * own "Unsubscribe" button (RFC 8058).
 */
export function oneClickUnsubscribeUrlFor(
  subscriber: SubscriberFlags,
  emailSettings: EmailFlags | null | undefined,
  siteUrl: string,
): string | undefined {
  if (!subscriber.unsubscribeToken || !canUnsubscribe(subscriber, emailSettings)) return undefined
  return `${siteUrl}/api/unsubscribe/${subscriber.unsubscribeToken}`
}

/** Headers that let a mail client offer its own unsubscribe button. */
export function unsubscribeHeaders(oneClickUrl: string | undefined): Record<string, string> {
  if (!oneClickUrl) return {}
  return {
    'List-Unsubscribe': `<${oneClickUrl}>`,
    'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
  }
}
