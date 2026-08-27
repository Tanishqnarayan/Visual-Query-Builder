const mongoose = require('mongoose');

const columnSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true },
  isPrimary: { type: Boolean, default: false },
  isNullable: { type: Boolean, default: true }
}, { _id: false });

const tableSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  icon: { type: String, default: '📋' },
  color: { type: String, default: '#3B82F6' },
  columns: [columnSchema]
}, { _id: false });

const builtInSchemaSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: '🗄️'
  },
  description: {
    type: String,
    default: ''
  },
  tables: [tableSchema],
  isBuiltIn: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('BuiltInSchema', builtInSchemaSchema);