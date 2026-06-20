const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Loyiha nomi talab qilinadi'],
      trim: true,
      maxlength: [100, 'Nom 100 ta belgidan oshmasligi kerak'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Tavsif 500 ta belgidan oshmasligi kerak'],
      default: '',
    },
    color: {
      type: String,
      default: '#6366f1',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
