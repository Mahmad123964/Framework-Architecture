/**
 * Shared id generation. Every record in the system gets one of these ids, on
 * whichever layer creates it first (frontend store, backend service, a seed script).
 * Keeping generation here — not duplicated per layer — means a frontend-created id
 * and a backend-created id are always the same shape, and a sync layer can tell a
 * real id from a malformed one without a round trip.
 */

const ID_LENGTH = 16
const ID_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ' // no 0/O/1/I — avoids visual ambiguity

export function generateId(length = ID_LENGTH): string {
  let out = ''
  for (let i = 0; i < length; i += 1) {
    out += ID_ALPHABET[Math.floor(Math.random() * ID_ALPHABET.length)]
  }
  return out
}

/** The exact shape `generateId` produces — derived, so it can't drift from the generator. */
export const ID_SHAPE = new RegExp(`^[${ID_ALPHABET}]{${ID_LENGTH}}$`)

export function isValidId(value: string): boolean {
  return ID_SHAPE.test(value)
}
