const express = require('express');
const SavedQuery = require('../models/SavedQuery');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(protect);

// @route   GET /api/queries
// @desc    Get all saved queries for current user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const queries = await SavedQuery.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('-state');
    res.json(queries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/queries/:id
// @desc    Get a single saved query with full state
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const query = await SavedQuery.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!query) {
      return res.status(404).json({ message: 'Query not found' });
    }

    res.json(query);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/queries
// @desc    Save a query
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { name, sql, state, schemaId } = req.body;

    const query = await SavedQuery.create({
      userId: req.user._id,
      name,
      sql,
      state,
      schemaId
    });

    res.status(201).json(query);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   PUT /api/queries/:id
// @desc    Update a saved query
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const query = await SavedQuery.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!query) {
      return res.status(404).json({ message: 'Query not found' });
    }

    const { name, sql, state, schemaId } = req.body;
    if (name !== undefined) query.name = name;
    if (sql !== undefined) query.sql = sql;
    if (state !== undefined) query.state = state;
    if (schemaId !== undefined) query.schemaId = schemaId;

    await query.save();
    res.json(query);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   DELETE /api/queries/:id
// @desc    Delete a saved query
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const query = await SavedQuery.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!query) {
      return res.status(404).json({ message: 'Query not found' });
    }

    res.json({ message: 'Query deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;