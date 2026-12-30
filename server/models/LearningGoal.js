import mongoose from 'mongoose';

const learningGoalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
      maxlength: [140, 'Goal title must not exceed 140 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Description must not exceed 500 characters'],
    },
    type: {
      type: String,
      enum: ['daily', 'weekly', 'plan_task'],
      default: 'daily',
      index: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    studyPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudyPlan',
      default: null,
      index: true,
    },
    dayNumber: {
      type: Number,
      default: null,
    },
    durationMinutes: {
      type: Number,
      default: 30,
      min: 5,
      max: 480,
    },
    topicTag: {
      type: String,
      default: '',
      trim: true,
    },
    taskKind: {
      type: String,
      enum: ['learn', 'practice', 'revision', 'general'],
      default: 'general',
    },
  },
  { timestamps: true }
);

learningGoalSchema.index({ user: 1, isCompleted: 1, dueDate: 1 });

export const LearningGoal = mongoose.model('LearningGoal', learningGoalSchema);
