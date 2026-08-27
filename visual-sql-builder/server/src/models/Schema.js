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

const schemaSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Schema name is required'],
    trim: true,
    maxlength: 100
  },
  icon: {
    type: String,
    default: '🗄️'
  },
  description: {
    type: String,
    default: '',
    maxlength: 500
  },
  tables: [tableSchema]
}, {
  timestamps: true
});

schemaSchema.index({ userId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Schema', schemaSchema);