import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    conditionLabel: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['milestone', 'quiz', 'streak'],
      default: 'milestone',
    },
    threshold: {
      type: Number,
      default: 1,
    },
    icon: {
      type: String,
      default: 'Award',
    },
    color: {
      type: String,
      default: '#6941A5',
    },
  },
  { timestamps: true }
);

export const Achievement = mongoose.model('Achievement', achievementSchema);
