// ============================================
// 📁 models/Book.js — The Book Schema
// ============================================
// Two relationship types:
//   1. Embedded Documents → reviews inside the book
//   2. ObjectId Reference → author points to a User
// ============================================

const mongoose = require('mongoose');

// --- Review Sub-Schema (Embedded) ---
const reviewSchema = new mongoose.Schema({
  comment: {
    type: String,
    required: [true, 'A review must have a comment!'],
  },
  rating: {
    type: Number,
    required: [true, 'A review must have a rating!'],
    min: [1, 'Rating cannot be less than 1!'],
    max: [5, 'Rating cannot be more than 5!'],
  },
});

// --- Book Schema ---
const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'A book must have a title!'],
    },

    price: {
      type: Number,
      required: [true, 'A book must have a price!'],
      min: [0, 'Price cannot be less than 0!'],
    },

    category: {
      type: String,
      enum: ['fiction', 'science', 'history'],
      required: [true, 'Please choose a category: fiction, science, or history.'],
    },

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'A book must have an author!'],
    },

    reviews: [reviewSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Book', bookSchema);
