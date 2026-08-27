const express = require('express');
const Schema = require('../models/Schema');
const MockData = require('../models/MockData');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(protect);

// @route   GET /api/schemas
// @desc    Get all custom schemas for current user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const schemas = await Schema.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(schemas);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/schemas
// @desc    Create a new custom schema
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { name, icon, description, tables } = req.body;

    const schema = await Schema.create({
      userId: req.user._id,
      name,
      icon,
      description,
      tables: tables || []
    });

    res.status(201).json(schema);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'A schema with this name already exists' });
    }
    res.status(400).json({ message: error.message });
  }
});

// @route   PUT /api/schemas/:id
// @desc    Update a schema
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const schema = await Schema.findOne({ _id: req.params.id, userId: req.user._id });
    if (!schema) {
      return res.status(404).json({ message: 'Schema not found' });
    }

    const { name, icon, description, tables } = req.body;
    if (name !== undefined) schema.name = name;
    if (icon !== undefined) schema.icon = icon;
    if (description !== undefined) schema.description = description;
    if (tables !== undefined) schema.tables = tables;

    await schema.save();
    res.json(schema);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'A schema with this name already exists' });
    }
    res.status(400).json({ message: error.message });
  }
});

// @route   DELETE /api/schemas/:id
// @desc    Delete a schema and its mock data
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const schema = await Schema.findOne({ _id: req.params.id, userId: req.user._id });
    if (!schema) {
      return res.status(404).json({ message: 'Schema not found' });
    }

    // Delete associated mock data
    for (const table of schema.tables) {
      await MockData.deleteOne({ userId: req.user._id, tableId: table.id });
    }

    await Schema.deleteOne({ _id: req.params.id });
    res.json({ message: 'Schema deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/schemas/:id/tables
// @desc    Add a table to a schema
// @access  Private
router.post('/:id/tables', async (req, res) => {
  try {
    const schema = await Schema.findOne({ _id: req.params.id, userId: req.user._id });
    if (!schema) {
      return res.status(404).json({ message: 'Schema not found' });
    }

    const { id, name, icon, color, columns } = req.body;
    schema.tables.push({ id, name, icon, color, columns });

    await schema.save();
    res.json(schema);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   PUT /api/schemas/:id/tables/:tableId
// @desc    Update a table in a schema
// @access  Private
router.put('/:id/tables/:tableId', async (req, res) => {
  try {
    const schema = await Schema.findOne({ _id: req.params.id, userId: req.user._id });
    if (!schema) {
      return res.status(404).json({ message: 'Schema not found' });
    }

    const table = schema.tables.find(t => t.id === req.params.tableId);
    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    const { name, icon, color, columns } = req.body;
    if (name !== undefined) table.name = name;
    if (icon !== undefined) table.icon = icon;
    if (color !== undefined) table.color = color;
    if (columns !== undefined) table.columns = columns;

    await schema.save();
    res.json(schema);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   DELETE /api/schemas/:id/tables/:tableId
// @desc    Delete a table from a schema
// @access  Private
router.delete('/:id/tables/:tableId', async (req, res) => {
  try {
    const schema = await Schema.findOne({ _id: req.params.id, userId: req.user._id });
    if (!schema) {
      return res.status(404).json({ message: 'Schema not found' });
    }

    schema.tables = schema.tables.filter(t => t.id !== req.params.tableId);
    await MockData.deleteOne({ userId: req.user._id, tableId: req.params.tableId });

    await schema.save();
    res.json(schema);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;