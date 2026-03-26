const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getSubtitles,
  getTrending,
  getSubtitle,
  uploadSubtitle,
  downloadSubtitle,
  deleteSubtitle
} = require('../controllers/subtitleController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getSubtitles);
router.get('/trending', getTrending);
router.get('/:id', getSubtitle);
router.get('/:id/download', downloadSubtitle);
router.post('/', protect, upload.single('subtitle'), [
  body('title').trim().notEmpty(),
  body('type').isIn(['movie', 'tv-show']),
  body('year').isInt({ min: 1900, max: new Date().getFullYear() + 1 }),
  body('language').notEmpty()
], uploadSubtitle);
router.delete('/:id', protect, adminOnly, deleteSubtitle);

module.exports = router;