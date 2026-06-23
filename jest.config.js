// ============================================
// 📁 jest.config.js — Jest Configuration
// ============================================
// Tells Jest:
//   1. Run setup.js before every test file
//   2. Use a 30-second timeout (downloading the in-memory
//      MongoDB binary can take a moment the first time)
// ============================================

module.exports = {
  // Run this file before any test suite
  setupFilesAfterEnv: ['./tests/setup.js'],

  // Give tests extra time (60s) for the initial in-memory MongoDB binary download
  testTimeout: 60000,

  // Look for test files inside the "tests" folder
  testMatch: ['**/tests/**/*.test.js'],
};
