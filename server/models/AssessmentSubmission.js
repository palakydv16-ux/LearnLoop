import mongoose from 'mongoose';

const questionEvaluationSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
    questionNumber: { type: Number, required: true },
    prompt: { type: String, required: true },
    submittedAnswer: { type: String, default: '' },
    submittedLanguage: { type: String, default: null },
    marksAwarded: { type: Number, default: 0 },
    maxMarks: { type: Number, required: true },
    evaluated: { type: Boolean, default: false },
    unreadableReason: { type: String, default: '' },

    // Descriptive evaluation fields
    conceptualCorrectness: { type: String, default: '' },
    technicalAccuracy: { type: String, default: '' },
    missingPoints: { type: [String], default: [] },
    suggestions: { type: [String], default: [] },
    modelAnswer: { type: String, default: '' },

    // Coding AI review fields
    logicCorrectness: { type: String, default: '' },
    timeComplexity: { type: String, default: '' },
    spaceComplexity: { type: String, default: '' },
    codeQuality: { type: String, default: '' },
    edgeCaseAnalysis: { type: [String], default: [] },
  },
  { _id: false }
);

const assessmentSubmissionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    assessment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assessment',
      required: true,
      index: true,
    },
    assessmentTitle: { type: String, required: true },
    type: {
      type: String,
      enum: ['descriptive', 'coding'],
      required: true,
      index: true,
    },
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, default: 'Medium' },
    language: { type: String, default: null },
    submissionMethod: {
      type: String,
      enum: ['rich_text', 'pdf_upload', 'code_editor'],
      required: true,
    },
    pdfMetadata: {
      originalName: { type: String, default: '' },
      sizeBytes: { type: Number, default: 0 },
      pageCount: { type: Number, default: 0 },
      extractedCharCount: { type: Number, default: 0 },
    },
    evaluationMode: {
      type: String,
      enum: ['ai_rubric', 'ai_code_review'],
      required: true,
    },
    status: {
      type: String,
      enum: ['evaluated', 'extraction_failed', 'evaluation_failed'],
      default: 'evaluated',
    },
    failureReason: { type: String, default: '' },
    totalMarks: { type: Number, default: 0 },
    maxMarks: { type: Number, required: true },
    percentage: { type: Number, default: 0 },
    overallFeedback: { type: String, default: '' },
    durationSeconds: { type: Number, default: 0 },
    evaluations: { type: [questionEvaluationSchema], default: [] },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

assessmentSubmissionSchema.index({ user: 1, completedAt: -1 });

export const AssessmentSubmission = mongoose.model(
  'AssessmentSubmission',
  assessmentSubmissionSchema
);
