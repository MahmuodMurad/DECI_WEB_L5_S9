// ============================================
// 📁 index.js — Project Overview
// ============================================
// This project demonstrates THREE types of testing:
//
//   1. UNIT TESTS        → tests/unit.test.js
//      Pure function testing (no DB, no API)
//
//   2. INTEGRATION TESTS → tests/integration.test.js
//      API + Database working together (Supertest + MongoDB)
//
//   3. E2E TESTS         → tests/e2e.test.js
//      Full user journeys (Register → Login → Dashboard)
//
// To run:
//   npm install        ← install all dependencies
//   npm test           ← run all tests with Jest
//
// To start the server (requires real MongoDB):
//   npm start          ← starts on http://localhost:3000
// ============================================

console.log('Run "npm test" to execute all tests!');
console.log('Run "npm start" to start the API server (requires MongoDB).');
