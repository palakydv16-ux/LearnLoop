import mongoose from 'mongoose';

const learningActivitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['topic_completed', 'quiz_submitted', 'goal_completed'],
      required: true,
    },
    dateKey: {
      type: String, // YYYY-MM-DD in user's timezone
      required: true,
      index: true,
    },
    label: {
      type: String,
      default: '',
      trim: true,
    },
    refId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

learningActivitySchema.index({ user: 1, dateKey: -1 });
learningActivitySchema.index({ user: 1, createdAt: -1 });

export const LearningActivity = mongoose.model('LearningActivity', learningActivitySchema);
