// ============================================
// 📁 tests/task.test.js — Backend Task API & JWT Tests
// ============================================

const request = require('supertest');
const app = require('../app');
const Task = require('../models/Task');
const { generateToken } = require('../utils/auth');

// Require the shared in-memory database setup
require('./setup');

describe('📋 Backend Tests (Jest + Supertest) — Tasks & Authentication', () => {
  let token;

  beforeEach(() => {
    // Generate a valid JWT token for test cases requiring authenticated access
    token = generateToken({ id: '123', role: 'user' });
  });

  // ──────────────────────────────────────────────
  // CONCEPT: DB Isolation
  // Clean collection after each test run so tests remain isolated
  // ──────────────────────────────────────────────
  afterEach(async () => {
    await Task.deleteMany({});
  });

  // ──────────────────────────────────────────────
  // 1️⃣ Create & Fetch Task API Tests
  // ──────────────────────────────────────────────
  describe('Task API Endpoints (Authenticated)', () => {
    test('should create a new task', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Test Task' });

      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe('Test Task');
    });

    test('should fetch all tasks', async () => {
      // Seed a task directly in the DB
      await Task.create({ title: 'Seed Task' });

      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].title).toBe('Seed Task');
    });
  });

  // ──────────────────────────────────────────────
  // 2️⃣ Authentication Tests (JWT)
  // ──────────────────────────────────────────────
  describe('JWT Security Middleware', () => {
    test('should allow access with valid JWT', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
    });

    test('should deny access without token', async () => {
      const res = await request(app)
        .get('/api/tasks');

      expect(res.statusCode).toBe(401);
    });

    test('should reject invalid token', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', 'Bearer invalidtoken');

      expect(res.statusCode).toBe(403);
    });
  });
});
