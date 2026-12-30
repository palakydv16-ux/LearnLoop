import mongoose from 'mongoose';

const topicSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Topic title is required'],
      trim: true,
      maxlength: [120, 'Topic title must not exceed 120 characters'],
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Notes must not exceed 1000 characters'],
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

topicSchema.index({ subject: 1, order: 1 });

export const Topic = mongoose.model('Topic', topicSchema);
