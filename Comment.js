const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, 'Comment cannot be empty'],
    maxlength: [500, 'Comment cannot be more than 500 characters']
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subtitle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subtitle',
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Comment', commentSchema);