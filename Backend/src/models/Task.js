const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high'],
        message: 'Priority must be low, medium, or high'
      },
      default: 'medium'
    },
    dueDate: {
      type: Date,
      default: null
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'completed'],
        message: 'Status must be pending or completed'
      },
      default: 'pending'
    },
    completedAt: {
      type: Date,
      default: null
    },
    tags: [{
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [20, 'Tag cannot exceed 20 characters']
    }]
  },
  {
    timestamps: true
  }
);

// Compound index for efficient queries
taskSchema.index({ owner: 1, status: 1, dueDate: 1 });
taskSchema.index({ owner: 1, tags: 1 });
taskSchema.index({ owner: 1, priority: 1 });

// Validate tags array - max 5 tags and no duplicates
taskSchema.pre('save', function() {
  if (this.isModified('tags') || this.isNew) {
    if (this.tags && this.tags.length > 5) {
      throw new Error('Cannot have more than 5 tags');
    }
    this.tags = [...new Set((this.tags || []).map(tag => String(tag).trim().toLowerCase()).filter(Boolean))];
  }
});

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;