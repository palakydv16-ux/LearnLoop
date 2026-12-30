import mongoose from 'mongoose';

const studyPlanDaySchema = new mongoose.Schema(
  {
    dayNumber: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    focus: { type: String, default: '', trim: true },
    tasks: [
      {
        title: { type: String, required: true, trim: true },
        topic: { type: String, default: '', trim: true },
        durationMinutes: { type: Number, default: 45 },
        type: {
          type: String,
          enum: ['learn', 'practice', 'revision'],
          default: 'learn',
        },
        priority: {
          type: String,
          enum: ['low', 'medium', 'high'],
          default: 'medium',
        },
      },
    ],
  },
  { _id: false }
);

const studyPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Plan title is required'],
      trim: true,
      maxlength: [140, 'Title must not exceed 140 characters'],
    },
    subject: {
      type: String,
      default: 'General',
      trim: true,
    },
    durationDays: {
      type: Number,
      required: true,
      min: 1,
      max: 60,
    },
    summary: {
      type: String,
      default: '',
      trim: true,
    },
    rawRequest: {
      type: String,
      default: '',
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    days: {
      type: [studyPlanDaySchema],
      default: [],
    },
  },
  { timestamps: true }
);

export const StudyPlan = mongoose.model('StudyPlan', studyPlanSchema);
