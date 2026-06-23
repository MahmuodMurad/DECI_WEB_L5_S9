// ============================================
// 📁 app.js — Express Application (no .listen())
// ============================================
// We separate the Express app from server.js so that
// Supertest can import the app WITHOUT starting the server.
// This is a BEST PRACTICE for testing Express apps.
// ============================================

const express = require('express');
const User = require('./models/User');
const Book = require('./models/Book');
const checkPasswordStrength = require('./utils/passwordStrength');

const app = express();

// --- Middleware ---
app.use(express.json()); // Parse JSON request bodies

// ──────────────────────────────────────────────
// ROUTE: POST /api/users — Create a new user
// ──────────────────────────────────────────────
app.post('/api/users', async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json({ status: 'success', data: user });
  } catch (error) {
    res.status(400).json({ status: 'fail', message: error.message });
  }
});

// ──────────────────────────────────────────────
// ROUTE: GET /api/users — Get all users
// ──────────────────────────────────────────────
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json({ status: 'success', results: users.length, data: users });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// ──────────────────────────────────────────────
// ROUTE: GET /api/users/:id — Get one user by ID
// ──────────────────────────────────────────────
app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// ──────────────────────────────────────────────
// ROUTE: POST /api/books — Create a new book
// ──────────────────────────────────────────────
app.post('/api/books', async (req, res) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json({ status: 'success', data: book });
  } catch (error) {
    res.status(400).json({ status: 'fail', message: error.message });
  }
});

// ──────────────────────────────────────────────
// ROUTE: GET /api/books — Get all books (with author populated)
// ──────────────────────────────────────────────
app.get('/api/books', async (req, res) => {
  try {
    const books = await Book.find().populate('author');
    res.status(200).json({ status: 'success', results: books.length, data: books });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// ──────────────────────────────────────────────
// ROUTE: GET /api/books/:id — Get one book (with author populated)
// ──────────────────────────────────────────────
app.get('/api/books/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('author');
    if (!book) {
      return res.status(404).json({ status: 'fail', message: 'Book not found' });
    }
    res.status(200).json({ status: 'success', data: book });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// ──────────────────────────────────────────────
// ROUTE: POST /api/check-password — Check password strength
// ──────────────────────────────────────────────
app.post('/api/check-password', (req, res) => {
  const { password } = req.body;
  const strength = checkPasswordStrength(password);
  res.status(200).json({ status: 'success', strength });
});

// ──────────────────────────────────────────────
// ROUTE: POST /api/login — Simple login (for E2E test demo)
// ──────────────────────────────────────────────
app.post('/api/login', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ status: 'fail', message: 'Email is required' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ status: 'fail', message: 'Invalid credentials' });
    }

    // In a real app you'd check a password hash and return a JWT.
    // For this demo we just return the user data as if they logged in.
    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      data: user,
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

const Task = require('./models/Task');
const { protect } = require('./utils/auth');

// ──────────────────────────────────────────────
// ROUTE: POST /api/tasks — Create a new task (Protected)
// ──────────────────────────────────────────────
app.post('/api/tasks', protect, async (req, res) => {
  try {
    const task = await Task.create(req.body);
    res.status(201).json(task); // Return the raw task object directly
  } catch (error) {
    res.status(400).json({ status: 'fail', message: error.message });
  }
});

// ──────────────────────────────────────────────
// ROUTE: GET /api/tasks — Get all tasks (Protected)
// ──────────────────────────────────────────────
app.get('/api/tasks', protect, async (req, res) => {
  try {
    const tasks = await Task.find();
    res.status(200).json(tasks); // Return the array directly
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// ──────────────────────────────────────────────
// 404 catch-all
// ──────────────────────────────────────────────
app.all('*', (req, res) => {
  res.status(404).json({ status: 'fail', message: `Cannot find ${req.originalUrl}` });
});

module.exports = app;
