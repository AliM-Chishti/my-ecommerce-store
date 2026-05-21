/**
 * Escape a user-supplied string for safe use inside a MongoDB `$regex` pattern
 * (reduces ReDoS / regex injection risk vs passing raw input).
 */
function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { escapeRegex };
