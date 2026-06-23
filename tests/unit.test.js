// ============================================
// 📁 tests/unit.test.js — UNIT TESTS
// ============================================
// Unit Tests = smallest logic, functions, UI components
//
// From the instructor's table:
// ┌─────────────────────────────────────────┬───────────┐
// │ Scenario                                │ Test Type │
// ├─────────────────────────────────────────┼───────────┤
// │ Validate password strength function     │ Unit Test │
// │ Login button click triggers action      │ Unit Test │
// │ Render task list component              │ Unit Test │
// └─────────────────────────────────────────┴───────────┘
//
// A unit test:
//   ✅ Tests ONE function in isolation
//   ✅ Has NO dependencies (no database, no API, no network)
//   ✅ Runs super fast
//   ✅ If it fails, you know EXACTLY what broke
// ============================================

const checkPasswordStrength = require('../utils/passwordStrength');

// ──────────────────────────────────────────
// Test Suite: checkPasswordStrength()
// ──────────────────────────────────────────
describe('🧪 UNIT TEST: checkPasswordStrength()', () => {
  // --- "weak" passwords ---
  describe('should return "weak"', () => {
    test('when password is shorter than 6 characters', () => {
      // "hi" is only 2 characters → weak
      expect(checkPasswordStrength('hi')).toBe('weak');
    });

    test('when password is empty string', () => {
      expect(checkPasswordStrength('')).toBe('weak');
    });

    test('when password is exactly 5 characters', () => {
      expect(checkPasswordStrength('abcde')).toBe('weak');
    });

    test('when password is not a string (number)', () => {
      expect(checkPasswordStrength(12345)).toBe('weak');
    });

    test('when password is undefined', () => {
      expect(checkPasswordStrength(undefined)).toBe('weak');
    });
  });

  // --- "medium" passwords ---
  describe('should return "medium"', () => {
    test('when password is 6+ characters but has no numbers', () => {
      // "abcdef" is 6 chars, no digits → medium
      expect(checkPasswordStrength('abcdef')).toBe('medium');
    });

    test('when password is 11 characters with numbers', () => {
      // 11 chars, has number, but < 12 → still medium
      expect(checkPasswordStrength('helloworld1')).toBe('medium');
    });

    test('when password is 6 characters exactly', () => {
      expect(checkPasswordStrength('helloo')).toBe('medium');
    });
  });

  // --- "strong" passwords ---
  describe('should return "strong"', () => {
    test('when password is 12+ characters AND has numbers', () => {
      // 14 chars + has numbers → strong
      expect(checkPasswordStrength('MyPassword1234')).toBe('strong');
    });

    test('when password is exactly 12 characters with a number', () => {
      // Exactly 12 + has a digit
      expect(checkPasswordStrength('abcdefghij1k')).toBe('strong');
    });

    test('when password is very long with numbers', () => {
      expect(checkPasswordStrength('thisIsASuperSecure1Password')).toBe('strong');
    });
  });
});
