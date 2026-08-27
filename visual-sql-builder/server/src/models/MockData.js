const mongoose = require('mongoose');

const mockDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true
  },
  tableId: {
    type: String,
    required: true
  },
  rows: {
    type: [mongoose.Schema.Types.Mixed],
    default: []
  },
  isBuiltIn: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

mockDataSchema.index({ userId: 1, tableId: 1 }, { unique: true, partialFilterExpression: { userId: { $ne: null } } });
mockDataSchema.index({ tableId: 1, isBuiltIn: 1 }, { unique: true, partialFilterExpression: { isBuiltIn: true } });

module.exports = mongoose.model('MockData', mockDataSchema);