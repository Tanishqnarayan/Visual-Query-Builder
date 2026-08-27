const express = require('express');
const BuiltInSchema = require('../models/BuiltInSchema');
const MockData = require('../models/MockData');

const router = express.Router();

// Simple rate limiter compatible with Express 5
function createRateLimit({ windowMs, max }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of hits) {
      if (now - record.start > windowMs) hits.delete(key);
    }
  }, windowMs);
  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    const record = hits.get(key);
    if (!record || now - record.start > windowMs) {
      hits.set(key, { start: now, count: 1 });
      return next();
    }
    record.count++;
    if (record.count > max) {
      return res.status(429).json({ message: 'Too many requests, please try again later' });
    }
    next();
  };
}

const schemaLimiter = createRateLimit({
  windowMs: 60 * 1000,
  max: 60
});

router.use(schemaLimiter);

router.get('/', async (req, res) => {
  try {
    const schemas = await BuiltInSchema.find({});
    res.json(schemas);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const schema = await BuiltInSchema.findOne({ id: req.params.id });
    if (!schema) {
      return res.status(404).json({ message: 'Schema not found' });
    }
    res.json(schema);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id/mockdata', async (req, res) => {
  try {
    const schema = await BuiltInSchema.findOne({ id: req.params.id });
    if (!schema) {
      return res.status(404).json({ message: 'Schema not found' });
    }

    const tableIds = schema.tables.map(t => t.id);
    const mockDataList = await MockData.find({
      tableId: { $in: tableIds },
      isBuiltIn: true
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

module.exports = router;