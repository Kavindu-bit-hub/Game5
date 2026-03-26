const Subtitle = require('../models/Subtitle');
const Comment = require('../models/Comment');
const path = require('path');
const fs = require('fs');

// @desc    Get all subtitles with pagination and search
// @route   GET /api/subtitles
// @access  Public
exports.getSubtitles = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const type = req.query.type || '';
    const language = req.query.language || '';

    let query = { isApproved: true };
    
    if (search) {
      query.$text = { $search: search };
    }
    
    if (type) query.type = type;
    if (language) query.language = language;

    const subtitles = await Subtitle.find(query)
      .populate('uploader', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Subtitle.countDocuments(query);

    res.json({
      success: true,
      count: subtitles.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: subtitles
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get trending subtitles
// @route   GET /api/subtitles/trending
// @access  Public
exports.getTrending = async (req, res) => {
  try {
    const subtitles = await Subtitle.find({ isApproved: true })
      .sort({ downloads: -1, rating: -1 })
      .limit(6)
      .populate('uploader', 'name');
    
    res.json({
      success: true,
      data: subtitles
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single subtitle
// @route   GET /api/subtitles/:id
// @access  Public
exports.getSubtitle = async (req, res) => {
  try {
    const subtitle = await Subtitle.findById(req.params.id)
      .populate('uploader', 'name')
      .populate({
        path: 'comments',
        populate: { path: 'user', select: 'name avatar' }
      });

    if (!subtitle) {
      return res.status(404).json({ success: false, message: 'Subtitle not found' });
    }

    res.json({
      success: true,
      data: subtitle
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Upload new subtitle
// @route   POST /api/subtitles
// @access  Private
exports.uploadSubtitle = async (req, res) => {
  try {
    const { title, type, year, description, language, tags } = req.body;
    
    const subtitle = await Subtitle.create({
      title,
      type,
      year,
      description,
      language,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      fileUrl: `/uploads/subtitles/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      uploader: req.user.id
    });

    res.status(201).json({
      success: true,
      data: subtitle
    });
  } catch (error) {
    // Delete uploaded file if error occurs
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Download subtitle
// @route   GET /api/subtitles/:id/download
// @access  Public
exports.downloadSubtitle = async (req, res) => {
  try {
    const subtitle = await Subtitle.findById(req.params.id);
    
    if (!subtitle) {
      return res.status(404).json({ success: false, message: 'Subtitle not found' });
    }

    // Increment download count
    subtitle.downloads += 1;
    await subtitle.save();

    const filePath = path.join(__dirname, '..', subtitle.fileUrl);
    res.download(filePath, subtitle.fileName);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete subtitle (Admin only)
// @route   DELETE /api/subtitles/:id
// @access  Private/Admin
exports.deleteSubtitle = async (req, res) => {
  try {
    const subtitle = await Subtitle.findById(req.params.id);
    
    if (!subtitle) {
      return res.status(404).json({ success: false, message: 'Subtitle not found' });
    }

    // Delete file from server
    const filePath = path.join(__dirname, '..', subtitle.fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await subtitle.deleteOne();
    res.json({ success: true, message: 'Subtitle deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};