const express = require('express');
const MockData = require('../models/MockData');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(protect);

// @route   GET /api/mockdata/:tableId
// @desc    Get mock data for a table
// @access  Private
router.get('/:tableId', async (req, res) => {
  try {
    const mockData = await MockData.findOne({
      userId: req.user._id,
      tableId: req.params.tableId
    });

    res.json(mockData ? mockData.rows : []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/mockdata/batch/:schemaId
// @desc    Get mock data for all tables in a schema (bulk fetch)
// @access  Private
router.get('/batch/:schemaId', async (req, res) => {
  try {
    const mockDataList = await MockData.find({
      userId: req.user._id,
      tableId: { $regex: `^${req.params.schemaId}_` }
    });

    const result = {};
    mockDataList.forEach(item => {
      result[item.tableId] = item.rows;
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/mockdata/:tableId
// @desc    Upsert mock data for a table
// @access  Private
router.put('/:tableId', async (req, res) => {
  try {
    const { rows } = req.body;

    const mockData = await MockData.findOneAndUpdate(
      { userId: req.user._id, tableId: req.params.tableId },
      { rows: rows || [] },
      { upsert: true, new: true }
    );

    res.json(mockData.rows);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   DELETE /api/mockdata/:tableId
// @desc    Delete mock data for a table
// @access  Private
router.delete('/:tableId', async (req, res) => {
  try {
    await MockData.deleteOne({
      userId: req.user._id,
      tableId: req.params.tableId
    });

    res.json({ message: 'Mock data deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;