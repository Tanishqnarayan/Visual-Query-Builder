const mongoose = require('mongoose');

const savedQuerySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Query name is required'],
    trim: true,
    maxlength: 100
  },
  sql: {
    type: String,
    required: true
  },
  state: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  schemaId: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('SavedQuery', savedQuerySchema);