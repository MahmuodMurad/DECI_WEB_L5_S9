// ============================================
// 📁 tests/e2e.test.js — END-TO-END (E2E) TESTS
// ============================================
// E2E Tests = full user journey simulation
//
// From the instructor's table:
// ┌──────────────────────────────────────────────┬──────────┐
// │ Scenario                                     │ Test Type│
// ├──────────────────────────────────────────────┼──────────┤
// │ Login flow (UI → API → Dashboard redirect)  │ E2E Test │
// │ User sees error message on invalid login     │ E2E/Int. │
// └──────────────────────────────────────────────┴──────────┘
//
// An E2E test:
//   ✅ Simulates a REAL user journey from start to finish
//   ✅ Chains multiple API calls together (like a user would)
//   ✅ Tests the ENTIRE flow, not just one endpoint
//   ✅ Catches bugs that unit/integration tests might miss
//
// Note: In a frontend app, E2E tests use tools like Cypress or
// Playwright to click buttons in a real browser. Here we simulate
// the same multi-step journey using Supertest against our API.
// ============================================

const request = require('supertest');
const app = require('../app');
const mongoose = require('mongoose');

// Require the shared in-memory database setup
require('./setup');

// ──────────────────────────────────────────────
// E2E Flow 1: Complete Registration → Login → Get Dashboard
// ──────────────────────────────────────────────
// This simulates what a real user would do:
//   Step 1: Register a new account (POST /api/users)
//   Step 2: Login with their email (POST /api/login)
//   Step 3: Use the returned ID to see their profile (GET /api/users/:id)
// ──────────────────────────────────────────────
describe('🌐 E2E TEST: User Registration → Login → Dashboard', () => {
  test('complete user journey from signup to viewing profile', async () => {
    // ──── STEP 1: Register ────
    // The user fills out a registration form and clicks "Sign Up"
    const signupResponse = await request(app)
      .post('/api/users')
      .send({
        name: 'Sara Ahmad',
        email: 'sara@school.com',
        role: 'admin',
      })
      .expect(201);

    expect(signupResponse.body.status).toBe('success');
    const userId = signupResponse.body.data._id;
    console.log('  ✅ Step 1: User registered with ID', userId);

    // ──── STEP 2: Login ────
    // The user goes to the login page and enters their email
    const loginResponse = await request(app)
      .post('/api/login')
      .send({ email: 'sara@school.com' })
      .expect(200);

    expect(loginResponse.body.status).toBe('success');
    expect(loginResponse.body.message).toBe('Login successful');
    expect(loginResponse.body.data.name).toBe('Sara Ahmad');
    expect(loginResponse.body.data.role).toBe('admin');
    console.log('  ✅ Step 2: Login successful');

    // ──── STEP 3: View Dashboard / Profile ────
    // After login, the app redirects to the dashboard which fetches user data
    const profileResponse = await request(app)
      .get(`/api/users/${userId}`)
      .expect(200);

    expect(profileResponse.body.data.name).toBe('Sara Ahmad');
    expect(profileResponse.body.data.email).toBe('sara@school.com');
    expect(profileResponse.body.data.role).toBe('admin');
    console.log('  ✅ Step 3: Dashboard loaded with user profile');
  });
});

// ──────────────────────────────────────────────
// E2E Flow 2: Invalid Login → Error Message
// ──────────────────────────────────────────────
// This simulates a user trying to login with wrong credentials.
// The instructor noted this can be E2E or Integration depending on design.
// ──────────────────────────────────────────────
describe('🌐 E2E TEST: Invalid Login → Error Handling', () => {
  test('should show error when logging in with unregistered email', async () => {
    // User tries to login without having registered
    const loginResponse = await request(app)
      .post('/api/login')
      .send({ email: 'nobody@school.com' })
      .expect(401);

    expect(loginResponse.body.status).toBe('fail');
    expect(loginResponse.body.message).toBe('Invalid credentials');
  });

  test('should show error when email is not provided', async () => {
    const loginResponse = await request(app)
      .post('/api/login')
      .send({}) // No email at all
      .expect(400);

    expect(loginResponse.body.status).toBe('fail');
    expect(loginResponse.body.message).toBe('Email is required');
  });
});

// ──────────────────────────────────────────────
// E2E Flow 3: Author creates a Book → Fetch with populated author
// ──────────────────────────────────────────────
// Full journey:
//   Step 1: Register as an author
//   Step 2: Create a book with reviews
//   Step 3: Fetch the book and verify author is populated
// ──────────────────────────────────────────────
describe('🌐 E2E TEST: Author Registration → Book Creation → Fetch', () => {
  test('complete author journey: register → create book → view book', async () => {
    // ──── STEP 1: Register the author ────
    const authorResponse = await request(app)
      .post('/api/users')
      .send({
        name: 'Sara Ahmad',
        email: 'sara@author.com',
        role: 'admin',
      })
      .expect(201);

    const authorId = authorResponse.body.data._id;
    console.log('  ✅ Step 1: Author registered');

    // ──── STEP 2: Create a book ────
    const bookResponse = await request(app)
      .post('/api/books')
      .send({
        title: 'The Wonders of Science',
        price: 12.99,
        category: 'science',
        author: authorId,
        reviews: [
          { comment: 'Loved it!', rating: 5 },
          { comment: 'Very informative.', rating: 4 },
        ],
      })
      .expect(201);

    const bookId = bookResponse.body.data._id;
    console.log('  ✅ Step 2: Book created with', bookResponse.body.data.reviews.length, 'reviews');

    // ──── STEP 3: Fetch the book (should have full author, not just ID) ────
    const fetchResponse = await request(app)
      .get(`/api/books/${bookId}`)
      .expect(200);

    // Verify the FULL journey result
    const book = fetchResponse.body.data;
    expect(book.title).toBe('The Wonders of Science');
    expect(book.price).toBe(12.99);
    expect(book.category).toBe('science');

    // Author should be populated (full object, not just an ID string)
    expect(book.author.name).toBe('Sara Ahmad');
    expect(book.author.email).toBe('sara@author.com');

    // Reviews should be embedded
    expect(book.reviews).toHaveLength(2);
    expect(book.reviews[0].comment).toBe('Loved it!');
    expect(book.reviews[1].rating).toBe(4);

    console.log('  ✅ Step 3: Book fetched with populated author and reviews');
  });
});
