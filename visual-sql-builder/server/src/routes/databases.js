const express = require('express');
const Database = require('../models/Database');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(protect);

// ---- SQL Injection Prevention ----
const BLOCKED_KEYWORDS = /\b(DROP|TRUNCATE|ALTER|GRANT|REVOKE|EXEC|EXECUTE|CREATE\s+USER|CREATE\s+ROLE|DENY|REBUILD)\b/i;
const SQL_COMMENTS = /(--|\/\*|\*\/)/;
const MULTIPLE_STATEMENTS = /;\s*(?:DROP|DELETE|TRUNCATE|ALTER|UPDATE|INSERT|GRANT|REVOKE|SELECT)/i;
const HEX_STRINGS = /0x[0-9a-f]+/i;
const MAX_SQL_LENGTH = 5000;

function sanitizeSQL(sql) {
  if (!sql || typeof sql !== 'string') {
    return { valid: false, reason: 'SQL query must be a non-empty string' };
  }

  const trimmed = sql.trim();

  if (trimmed.length === 0) {
    return { valid: false, reason: 'SQL query cannot be empty' };
  }

  if (trimmed.length > MAX_SQL_LENGTH) {
    return { valid: false, reason: 'SQL query exceeds maximum length of 5000 characters' };
  }

  if (SQL_COMMENTS.test(trimmed)) {
    return { valid: false, reason: 'SQL comments are not allowed' };
  }

  if (BLOCKED_KEYWORDS.test(trimmed)) {
    return { valid: false, reason: 'SQL query contains forbidden keywords' };
  }

  if (MULTIPLE_STATEMENTS.test(trimmed)) {
    return { valid: false, reason: 'Multiple SQL statements are not allowed' };
  }

  if (HEX_STRINGS.test(trimmed)) {
    return { valid: false, reason: 'Hex-encoded strings are not allowed' };
  }

  return { valid: true };
}

// @route   GET /api/databases
// @desc    Get all database connections for current user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const databases = await Database.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(databases);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/databases
// @desc    Add a new database connection
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { name, type, host, port, database, username, password } = req.body;

    const db = await Database.create({
      userId: req.user._id,
      name,
      type,
      host,
      port,
      database,
      username,
      password
    });

    res.status(201).json(db);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   DELETE /api/databases/:id
// @desc    Remove a database connection
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const db = await Database.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!db) {
      return res.status(404).json({ message: 'Database connection not found' });
    }

    res.json({ message: 'Database connection removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/databases/:id/test
// @desc    Test a database connection
// @access  Private
router.post('/:id/test', async (req, res) => {
  try {
    const db = await Database.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!db) {
      return res.status(404).json({ message: 'Database connection not found' });
    }

    const password = db.getDecryptedPassword();

    if (db.type === 'mysql') {
      const mysql = require('mysql2/promise');
      const connection = await mysql.createConnection({
        host: db.host,
        port: db.port,
        user: db.username,
        password: password,
        database: db.database,
        connectTimeout: 5000
      });
      await connection.ping();
      await connection.end();
      res.json({ success: true, message: 'Connection successful' });
    } else if (db.type === 'postgresql') {
      const { Client } = require('pg');
      const client = new Client({
        host: db.host,
        port: db.port,
        user: db.username,
        password: password,
        database: db.database,
        connectionTimeoutMillis: 5000
      });
      await client.connect();
      await client.end();
      res.json({ success: true, message: 'Connection successful' });
    } else {
      res.status(400).json({ message: 'Unsupported database type' });
    }
  } catch (error) {
    res.status(400).json({ message: 'Connection failed' });
  }
});

// @route   POST /api/databases/:id/execute
// @desc    Execute SQL query against a connected database
// @access  Private
router.post('/:id/execute', async (req, res) => {
  try {
    const { sql } = req.body;

    // Validate and sanitize SQL before proceeding
    const validation = sanitizeSQL(sql);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.reason });
    }

    const db = await Database.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!db) {
      return res.status(404).json({ message: 'Database connection not found' });
    }

    const password = db.getDecryptedPassword();
    const timeout = 30000;

    if (db.type === 'mysql') {
      const mysql = require('mysql2/promise');
      const connection = await mysql.createConnection({
        host: db.host,
        port: db.port,
        user: db.username,
        password: password,
        database: db.database,
        connectTimeout: 5000
      });

      const [rows, fields] = await connection.execute({ sql, timeout });
      await connection.end();

      const columns = fields ? fields.map(f => f.name) : [];
      res.json({ columns, rows: Array.isArray(rows) ? rows.slice(0, 1000) : [] });
    } else if (db.type === 'postgresql') {
      const { Client } = require('pg');
      const client = new Client({
        host: db.host,
        port: db.port,
        user: db.username,
        password: password,
        database: db.database,
        statement_timeout: timeout,
        connectionTimeoutMillis: 5000
      });

      await client.connect();
      const result = await client.query(sql);
      await client.end();

      const columns = result.fields ? result.fields.map(f => f.name) : [];
      res.json({ columns, rows: (result.rows || []).slice(0, 1000) });
    } else {
      res.status(400).json({ message: 'Unsupported database type' });
    }
  } catch (error) {
    res.status(400).json({ message: 'Query failed' });
  }
});

module.exports = router;