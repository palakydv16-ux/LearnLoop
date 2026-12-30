import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      maxlength: [80, 'Subject name must not exceed 80 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [300, 'Description must not exceed 300 characters'],
    },
    color: {
      type: String,
      default: '#6941A5',
    },
    icon: {
      type: String,
      default: 'BookOpen',
    },
    lastStudiedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

subjectSchema.index({ user: 1, name: 1 });

export const Subject = mongoose.model('Subject', subjectSchema);
