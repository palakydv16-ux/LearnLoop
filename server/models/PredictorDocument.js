import mongoose from 'mongoose';

const pageExcerptSchema = new mongoose.Schema(
  {
    pageNumber: { type: Number, required: true },
    text: { type: String, required: true },
  },
  { _id: false }
);

const predictorDocumentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    sizeBytes: {
      type: Number,
      default: 0,
    },
    subject: {
      type: String,
      default: 'General',
      trim: true,
      maxlength: 100,
    },
    docType: {
      type: String,
      enum: ['syllabus', 'notes', 'textbook', 'pyq', 'other'],
      default: 'notes',
      index: true,
    },
    pageCount: {
      type: Number,
      default: 0,
    },
    wordCount: {
      type: Number,
      default: 0,
    },
    charCount: {
      type: Number,
      default: 0,
    },
    extractedStatus: {
      type: String,
      enum: ['ready', 'unreadable'],
      default: 'ready',
    },
    unreadableReason: {
      type: String,
      default: '',
    },
    // Cached per-page text to avoid re-parsing PDFs on repeated analysis
    pages: {
      type: [pageExcerptSchema],
      default: [],
    },
    keyTerms: {
      type: [String],
      default: [],
    },
    // Extracted candidate question lines for PYQ similarity verification
    pyqCandidates: {
      type: [
        {
          pageNumber: Number,
          text: String,
        },
      ],
      default: [],
    },
    extractedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

predictorDocumentSchema.index({ user: 1, createdAt: -1 });

export const PredictorDocument = mongoose.model('PredictorDocument', predictorDocumentSchema);
