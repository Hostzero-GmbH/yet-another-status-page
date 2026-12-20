import type { Access, FieldAccess } from 'payload'

/**
 * Access control helpers
 * 
 * These functions provide consistent access control across collections.
 * In E2E test mode (PAYLOAD_PUBLIC_ALLOW_WRITES=true), write operations
 * are allowed without authentication to facilitate testing.
 */

const isTestMode = (): boolean => {
  return process.env.PAYLOAD_PUBLIC_ALLOW_WRITES === 'true'
}

/**
 * Allows read access to everyone
 */
export const publicRead: Access = () => true

/**
 * Allows write access only to authenticated users, 
 * or everyone in test mode
 */
export const authenticatedOrTestWrite: Access = ({ req: { user } }) => {
  if (isTestMode()) return true
  return !!user
}

/**
 * Allows access only to authenticated users,
 * or everyone in test mode. Use for data that must not be public.
 */
export const authenticatedOrTest: Access = authenticatedOrTestWrite

/**
 * The same for a single field: hides editor-only fields of an otherwise public document.
 */
export const authenticatedOrTestField: FieldAccess = ({ req: { user } }) => isTestMode() || !!user

/**
 * For collections with drafts: visitors get published documents only, editors (and test
 * mode) get everything, drafts and versions included.
 */
export const publishedOrAuthenticated: Access = ({ req: { user } }) => {
  if (isTestMode() || user) return true
  return { _status: { equals: 'published' } }
}

/**
 * Standard CRUD access for most collections:
 * - Read: Public
 * - Create/Update/Delete: Authenticated users or test mode
 */
export const standardAccess = {
  read: publicRead,
  create: authenticatedOrTestWrite,
  update: authenticatedOrTestWrite,
  delete: authenticatedOrTestWrite,
}
