// ============================================
// 📁 utils/passwordStrength.js — Pure Logic (Unit Testable)
// ============================================
// This is a PURE FUNCTION — no database, no API, no dependencies.
// It takes a password string and returns a strength rating.
// Perfect example of something you test with a UNIT TEST.
// ============================================

/**
 * Checks how strong a password is.
 *
 * Rules:
 *   - Less than 6 characters       → "weak"
 *   - 6–11 characters, no numbers  → "medium"
 *   - 12+ characters WITH numbers  → "strong"
 *   - Everything else              → "medium"
 *
 * @param {string} password — the password to check
 * @returns {"weak" | "medium" | "strong"} — the strength rating
 */
function checkPasswordStrength(password) {
  // Guard: if it's not even a string, treat it as weak
  if (typeof password !== 'string') return 'weak';

  const length = password.length;
  const hasNumbers = /\d/.test(password);

  if (length < 6) return 'weak';
  if (length >= 12 && hasNumbers) return 'strong';

  return 'medium';
}

module.exports = checkPasswordStrength;
