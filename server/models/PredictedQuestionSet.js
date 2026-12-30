import mongoose from 'mongoose';

const predictedQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    marks: {
      type: Number,
      required: true,
      enum: [1, 2, 3, 5, 7, 10],
    },
    questionType: {
      type: String,
      enum: [
        'definition',
        'conceptual',
        'comparison',
        'short_descriptive',
        'long_descriptive',
        'technical',
        'algorithm',
        'numerical',
      ],
      default: 'conceptual',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    importance: {
      type: String,
      enum: ['High', 'Moderate', 'Low'],
      default: 'Moderate',
    },
    evidenceStrength: {
      type: String,
      enum: ['Strong', 'Moderate', 'Limited'],
      default: 'Limited',
    },
    reason: { type: String, default: '', trim: true },
    supportingTopic: { type: String, default: '', trim: true },
    sourceDocument: { type: String, default: '', trim: true },
    sourcePage: { type: Number, default: null },
    appearedInPyq: { type: Boolean, default: false },
    // Strictly null when PYQ repetition cannot be verified from uploaded PYQ documents
    pyqRepetitionCount: { type: Number, default: null },
    pyqEvidenceNote: { type: String, default: '', trim: true },
    suggestedAnswer: { type: String, default: '', trim: true },
    missingInfoNote: { type: String, default: '', trim: true },
    bookmarked: { type: Boolean, default: false },
    isCompleted: { type: Boolean, default: false },
    editedAt: { type: Date, default: null },
  },
  { _id: true }
);

const predictedQuestionSetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    subject: { type: String, required: true, trim: true },
    topic: { type: String, default: 'All Available Topics', trim: true },
    config: {
      marks: { type: Number, required: true },
      questionCount: { type: Number, required: true },
      difficulty: { type: String, default: 'Mixed' },
      importanceFilter: { type: String, default: 'All' },
    },
    sourceDocuments: [
      {
        documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'PredictorDocument' },
        name: String,
        docType: String,
        pageCount: Number,
      },
    ],
    hasPyqDocs: { type: Boolean, default: false },
    hasSyllabusDocs: { type: Boolean, default: false },
    analysisNotes: { type: [String], default: [] },
    disclaimer: {
      type: String,
      default:
        'Importance estimates are evidence-based assessments derived solely from the uploaded documents. They do not guarantee which questions will appear in an actual examination.',
    },
    questions: { type: [predictedQuestionSchema], default: [] },
  },
  { timestamps: true }
);

predictedQuestionSetSchema.index({ user: 1, createdAt: -1 });

export const PredictedQuestionSet = mongoose.model(
  'PredictedQuestionSet',
  predictedQuestionSetSchema
);
