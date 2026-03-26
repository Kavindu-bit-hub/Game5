const mongoose = require('mongoose');

const subtitleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title'],
    trim: true,
    index: true
  },
  type: {
    type: String,
    enum: ['movie', 'tv-show'],
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  poster: {
    type: String,
    default: 'default-poster.jpg'
  },
  language: {
    type: String,
    required: [true, 'Please specify language'],
    enum: ['English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese', 'Korean', 'Other']
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number
  },
  uploader: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  downloads: {
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  ratingCount: {
    type: Number,
    default: 0
  },
  isApproved: {
    type: Boolean,
    default: true // Set to false if you want moderation
  },
  tags: [{
    type: String,
    trim: true
  }]
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for search
subtitleSchema.index({ title: 'text', description: 'text', tags: 'text' });

// Virtual for comments
subtitleSchema.virtual('comments', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'subtitle',
  justOne: false
});

module.exports = mongoose.model('Subtitle', subtitleSchema);