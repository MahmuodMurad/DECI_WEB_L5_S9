// ============================================
// 📁 tests/setup.js — Test Database Setup
// ============================================
// This file runs BEFORE and AFTER our tests.
// It creates a fake MongoDB in memory (no real database needed!)
// using "mongodb-memory-server".
//
// Why? So tests:
//   ✅ Don't touch your real database
//   ✅ Run fast (everything is in RAM)
//   ✅ Start fresh every time (data is wiped after tests)
// ============================================

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

// --- BEFORE ALL TESTS: Start a fake MongoDB and connect ---
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
  console.log('⚡ Shared in-memory MongoDB started successfully!');
});

// --- AFTER EACH TEST: Clear all data so tests don't affect each other ---
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// --- AFTER ALL TESTS: Disconnect and stop the fake MongoDB ---
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
});
