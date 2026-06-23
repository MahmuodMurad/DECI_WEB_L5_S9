// ============================================
// 📁 tests/integration.test.js — INTEGRATION TESTS
// ============================================
// Integration Tests = API + Database working together
//
// From the instructor's table:
// ┌────────────────────────────────────────────┬──────────────────┐
// │ Scenario                                   │ Test Type        │
// ├────────────────────────────────────────────┼──────────────────┤
// │ API returns user data after login          │ Integration Test │
// │ Save task to database via API              │ Integration Test │
// │ Fetch tasks from database via endpoint     │ Integration Test │
// └────────────────────────────────────────────┴──────────────────┘
//
// An integration test:
//   ✅ Tests MULTIPLE parts working together (API + DB)
//   ✅ Sends real HTTP requests using Supertest
//   ✅ Reads/writes to a real (in-memory) database
//   ✅ Verifies the data actually gets saved and returned
// ============================================

const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const mongoose = require('mongoose');

// Require the shared in-memory database setup
require('./setup');

// ──────────────────────────────────────────────
// Test Suite: User API (Create + Read)
// ──────────────────────────────────────────────
describe('🔗 INTEGRATION TEST: User API + Database', () => {
  // ------------------------------------------
  // Scenario: "Save task to database via API"
  // We POST a user → check it actually saved in the DB
  // ------------------------------------------
  describe('POST /api/users', () => {
    test('should create a user and save it to the database', async () => {
      const newUser = {
        name: 'Sara Ahmad',
        email: 'sara@school.com',
        role: 'admin',
      };

      // 1. Send POST request via Supertest
      const response = await request(app)
        .post('/api/users')
        .send(newUser)
        .expect(201); // Expect "201 Created"

      // 2. Check the API response
      expect(response.body.status).toBe('success');
      expect(response.body.data.name).toBe('Sara Ahmad');
      expect(response.body.data.email).toBe('sara@school.com');
      expect(response.body.data.role).toBe('admin');

      // 3. Verify it actually EXISTS in the database
      const userInDb = await User.findOne({ email: 'sara@school.com' });
      expect(userInDb).not.toBeNull();
      expect(userInDb.name).toBe('Sara Ahmad');
    });

    test('should return 400 if required fields are missing', async () => {
      const badUser = { name: 'No Email' }; // Missing email!

      const response = await request(app)
        .post('/api/users')
        .send(badUser)
        .expect(400);

      expect(response.body.status).toBe('fail');
      expect(response.body.message).toContain('Email is required');
    });

    test('should default role to "user" when not provided', async () => {
      const newUser = {
        name: 'Ahmad',
        email: 'ahmad@school.com',
        // No role specified → should default to 'user'
      };

      const response = await request(app)
        .post('/api/users')
        .send(newUser)
        .expect(201);

      expect(response.body.data.role).toBe('user');
    });
  });

  // ------------------------------------------
  // Scenario: "Fetch tasks from database via endpoint"
  // We save data first → then GET it through the API
  // ------------------------------------------
  describe('GET /api/users', () => {
    test('should return all users from the database', async () => {
      // 1. Create users directly in the database
      await User.create({ name: 'Sara', email: 'sara@test.com' });
      await User.create({ name: 'Ahmad', email: 'ahmad@test.com' });

      // 2. GET all users via the API
      const response = await request(app)
        .get('/api/users')
        .expect(200);

      // 3. Verify the response
      expect(response.body.status).toBe('success');
      expect(response.body.results).toBe(2);
      expect(response.body.data).toHaveLength(2);
    });

    test('should return empty array when no users exist', async () => {
      const response = await request(app)
        .get('/api/users')
        .expect(200);

      expect(response.body.results).toBe(0);
      expect(response.body.data).toHaveLength(0);
    });
  });

  // ------------------------------------------
  // Scenario: "Get a single user by ID"
  // ------------------------------------------
  describe('GET /api/users/:id', () => {
    test('should return a user by their ID', async () => {
      const user = await User.create({
        name: 'Sara',
        email: 'sara@test.com',
      });

      const response = await request(app)
        .get(`/api/users/${user._id}`)
        .expect(200);

      expect(response.body.data.name).toBe('Sara');
      expect(response.body.data.email).toBe('sara@test.com');
    });

    test('should return 404 for a non-existent user', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/api/users/${fakeId}`)
        .expect(404);

      expect(response.body.message).toBe('User not found');
    });
  });
});

// ──────────────────────────────────────────────
// Test Suite: Book API (Create + Fetch with populate)
// ──────────────────────────────────────────────
describe('🔗 INTEGRATION TEST: Book API + Database', () => {
  let testAuthor;

  // Create an author before each test in this block
  beforeEach(async () => {
    testAuthor = await User.create({
      name: 'Sara Ahmad',
      email: 'sara@school.com',
      role: 'admin',
    });
  });

  describe('POST /api/books', () => {
    test('should create a book with embedded reviews and save to DB', async () => {
      const newBook = {
        title: 'The Wonders of Science',
        price: 12.99,
        category: 'science',
        author: testAuthor._id,
        reviews: [
          { comment: 'Great book!', rating: 5 },
          { comment: 'A bit long.', rating: 3 },
        ],
      };

      const response = await request(app)
        .post('/api/books')
        .send(newBook)
        .expect(201);

      expect(response.body.data.title).toBe('The Wonders of Science');
      expect(response.body.data.reviews).toHaveLength(2);
      expect(response.body.data.reviews[0].comment).toBe('Great book!');
      expect(response.body.data.reviews[0].rating).toBe(5);
    });

    test('should return 400 if book title is missing', async () => {
      const badBook = {
        price: 10,
        category: 'fiction',
        author: testAuthor._id,
      };

      const response = await request(app)
        .post('/api/books')
        .send(badBook)
        .expect(400);

      expect(response.body.status).toBe('fail');
    });
  });

  describe('GET /api/books', () => {
    test('should return books with author populated (not just an ID)', async () => {
      // Create a book first
      await request(app)
        .post('/api/books')
        .send({
          title: 'History 101',
          price: 9.99,
          category: 'history',
          author: testAuthor._id,
        });

      // Fetch all books
      const response = await request(app)
        .get('/api/books')
        .expect(200);

      // The author should be a FULL object (populated), not just an ID
      expect(response.body.data[0].author.name).toBe('Sara Ahmad');
      expect(response.body.data[0].author.email).toBe('sara@school.com');
    });
  });
});
