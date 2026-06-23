// ============================================
// 📁 server.js — Entry Point (starts the server)
// ============================================
// This file ONLY connects to MongoDB and starts listening.
// The Express app itself lives in app.js.
// This separation lets Supertest import app.js without
// actually starting a server or connecting to a real DB.
// ============================================

const mongoose = require('mongoose');
const app = require('./app');

const PORT = 3000;
const DATABASE_URL = 'mongodb://localhost:27017/school-library';

mongoose
  .connect(DATABASE_URL)
  .then(() => {
    console.log('✅ Connected to MongoDB!');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.log('❌ Could not connect to MongoDB!');
    console.log('Error:', err.message);
  });
