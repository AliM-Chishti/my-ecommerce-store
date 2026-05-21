const OBJECT_ID_RE = /^[a-fA-F0-9]{24}$/

/** True if `id` is a 24-char hex string (MongoDB ObjectId string form). */
export function isValidMongoObjectId(id) {
  return typeof id === 'string' && OBJECT_ID_RE.test(id)
}
