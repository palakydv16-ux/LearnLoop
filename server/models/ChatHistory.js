import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    planData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    savedPlanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudyPlan',
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const chatHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'New Study Chat',
      trim: true,
      maxlength: [100, 'Chat title must not exceed 100 characters'],
    },
    messages: {
      type: [messageSchema],
      default: [],
    },
  },
  { timestamps: true }
);

chatHistorySchema.index({ user: 1, updatedAt: -1 });

export const ChatHistory = mongoose.model('ChatHistory', chatHistorySchema);
