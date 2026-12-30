import mongoose from 'mongoose';

const descriptiveQuestionSchema = new mongoose.Schema(
  {
    prompt: { type: String, required: true, trim: true },
    marks: { type: Number, required: true, enum: [2, 5, 7, 10] },
    category: {
      type: String,
      enum: ['conceptual', 'technical', 'comparison', 'diagram', 'algorithm', 'application'],
      default: 'conceptual',
    },
    expectedGuidance: { type: String, default: '', trim: true }, // Safe hint shown to student (optional)
    // Server-only fields — strictly stripped before submission
    rubricPoints: { type: [String], default: [] },
    modelAnswer: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const sampleTestCaseSchema = new mongoose.Schema(
  {
    input: { type: String, default: '' },
    output: { type: String, default: '' },
    explanation: { type: String, default: '' },
  },
  { _id: false }
);

const codingQuestionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    problemStatement: { type: String, required: true, trim: true },
    inputFormat: { type: String, default: '', trim: true },
    outputFormat: { type: String, default: '', trim: true },
    constraints: { type: [String], default: [] },
    sampleTestCases: { type: [sampleTestCaseSchema], default: [] },
    starterCode: { type: String, default: '' },
    marks: { type: Number, default: 10, min: 5, max: 30 },
    // Server-only evaluation guidance
    referenceApproach: { type: String, default: '', trim: true },
    expectedComplexity: { type: String, default: '', trim: true },
    edgeCases: { type: [String], default: [] },
  },
  { _id: true }
);

const assessmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, default: '', trim: true, maxlength: 500 },
    type: {
      type: String,
      enum: ['descriptive', 'coding'],
      required: true,
      index: true,
    },
    subject: { type: String, required: true, trim: true, index: true },
    topic: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
      index: true,
    },
    language: {
      type: String,
      enum: ['cpp', 'python', 'java', 'javascript', null],
      default: null,
    },
    durationMinutes: { type: Number, default: 30, min: 5, max: 180 },
    maxMarks: { type: Number, required: true, min: 1 },
    source: {
      type: String,
      enum: ['library', 'ai'],
      default: 'ai',
    },
    isPrivate: { type: Boolean, default: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    descriptiveQuestions: { type: [descriptiveQuestionSchema], default: [] },
    codingQuestions: { type: [codingQuestionSchema], default: [] },
  },
  { timestamps: true }
);

export const Assessment = mongoose.model('Assessment', assessmentSchema);
