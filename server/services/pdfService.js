import PDFDocument from 'pdfkit';
import { PDFParse } from 'pdf-parse';

const MIN_READABLE_CHARS = 25;

/**
 * Extracts text from a multi-page PDF buffer safely using pdf-parse v2.
 * Detects scanned/image-only/empty PDFs and never fabricates content.
 */
export async function extractTextFromPdf(buffer) {
  let parser = null;
  try {
    parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    const text = String(result?.text || '').replace(/\r\n/g, '\n').trim();
    const pageCount = Number(result?.total) || (Array.isArray(result?.pages) ? result.pages.length : 0);

    // Detect image-only or scanned PDFs with little or no extractable text
    const meaningfulText = text.replace(/--\s*\d+\s*of\s*\d+\s*--/gi, '').replace(/\s+/g, ' ').trim();
    if (meaningfulText.length < MIN_READABLE_CHARS) {
      return {
        ok: false,
        pageCount,
        extractedCharCount: meaningfulText.length,
        text: meaningfulText,
        reason:
          'No readable text could be extracted from this PDF. It appears to be scanned, handwritten without embedded text, or empty. Please upload a typed/searchable PDF or submit your answers using the rich text editor (OCR is not configured on this server).',
      };
    }

    return {
      ok: true,
      pageCount,
      extractedCharCount: meaningfulText.length,
      text: meaningfulText,
      rawText: text,
      reason: '',
    };
  } catch (err) {
    return {
      ok: false,
      pageCount: 0,
      extractedCharCount: 0,
      text: '',
      reason: `Unable to parse PDF file (${err.message || 'corrupt or password-protected PDF'}). Please check the file and try again.`,
    };
  } finally {
    if (parser && typeof parser.destroy === 'function') {
      await parser.destroy().catch(() => {});
    }
  }
}

/**
 * Attempts to split extracted PDF text into per-question answers using common markers
 * such as "Q1", "Question 1", "Ans 1", "Answer 1", or leading "1." / "1)".
 */
export function mapPdfTextToQuestions(rawText = '', questions = []) {
  const cleaned = String(rawText || '').replace(/--\s*\d+\s*of\s*\d+\s*--/gi, '\n');
  const markers = [];

  for (let i = 0; i < questions.length; i += 1) {
    const qNum = i + 1;
    const regex = new RegExp(
      `(?:^|\\n)\\s*(?:question|q|ans(?:wer)?)\\s*[.:\\-]?\\s*${qNum}\\b[).:\\-]?\\s*`,
      'i'
    );
    const match = regex.exec(cleaned);
    if (match) {
      markers.push({ index: match.index, end: match.index + match[0].length, qIdx: i });
    }
  }

  // Fallback for single-question PDFs without explicit numbering
  if (questions.length === 1 && markers.length === 0 && cleaned.trim().length > 0) {
    return [{ questionId: String(questions[0]._id), text: cleaned.trim() }];
  }

  if (markers.length === 0) {
    // Do not blindly copy the full PDF into every question — return explicit unmatched status
    return questions.map((q) => ({ questionId: String(q._id), text: '' }));
  }

  markers.sort((a, b) => a.index - b.index);
  const mapped = new Map();

  for (let i = 0; i < markers.length; i += 1) {
    const start = markers[i].end;
    const end = i + 1 < markers.length ? markers[i + 1].index : cleaned.length;
    mapped.set(markers[i].qIdx, cleaned.slice(start, end).trim());
  }

  return questions.map((q, idx) => ({
    questionId: String(q._id),
    text: mapped.get(idx) || '',
  }));
}

/**
 * Generates a clean, downloadable PDF evaluation report using pdfkit.
 */
export function generateEvaluationPdfStream({ submission, studentName, res }) {
  const doc = new PDFDocument({ margin: 48, size: 'A4' });
  const safeFile = String(submission.assessmentTitle || 'learnloop-report')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 48);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${safeFile}-report.pdf"`);

  doc.pipe(res);

  // Header band
  doc.rect(0, 0, doc.page.width, 86).fill('#24143D');
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(20).text('LearnLoop', 48, 26);
  doc
    .fillColor('#D6BFFF')
    .font('Helvetica')
    .fontSize(10)
    .text('Assessment & Practice Centre — Official Evaluation Report', 48, 52);

  doc.y = 110;
  doc.fillColor('#24143D');

  // Assessment metadata
  doc.font('Helvetica-Bold').fontSize(16).text(submission.assessmentTitle, 48, doc.y);
  doc.moveDown(0.3);
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#5A467A')
    .text(
      `Student: ${studentName || 'Student'}  |  Type: ${String(submission.type).toUpperCase()}  |  Subject: ${submission.subject}  |  Topic: ${submission.topic}`
    );
  doc.text(
    `Date: ${new Date(submission.completedAt || Date.now()).toLocaleString()}  |  Difficulty: ${submission.difficulty}  |  Evaluation Mode: ${
      submission.evaluationMode === 'ai_code_review'
        ? 'AI Code Review (No Sandbox Execution)'
        : 'AI Rubric-Based Evaluation'
    }`
  );

  if (submission.submissionMethod === 'pdf_upload' && submission.pdfMetadata?.originalName) {
    doc.text(
      `Uploaded PDF: ${submission.pdfMetadata.originalName} (${submission.pdfMetadata.pageCount || 0} pages, ${submission.pdfMetadata.extractedCharCount || 0} chars extracted)`
    );
  }

  doc.moveDown(0.9);

  // Score Summary Box
  const boxTop = doc.y;
  doc.roundedRect(48, boxTop, doc.page.width - 96, 62, 8).fillAndStroke('#F5F1FA', '#E2D4F6');
  doc.fillColor('#24143D').font('Helvetica-Bold').fontSize(11).text('TOTAL SCORE', 68, boxTop + 14);
  doc
    .fontSize(20)
    .text(`${submission.totalMarks} / ${submission.maxMarks}  (${submission.percentage}%)`, 68, boxTop + 30);

  doc
    .fillColor('#5A467A')
    .font('Helvetica')
    .fontSize(9)
    .text('Status:', doc.page.width - 210, boxTop + 16);
  doc
    .fillColor('#24143D')
    .font('Helvetica-Bold')
    .fontSize(11)
    .text(String(submission.status || 'evaluated').toUpperCase(), doc.page.width - 210, boxTop + 30);

  doc.y = boxTop + 80;

  if (submission.overallFeedback) {
    doc.fillColor('#24143D').font('Helvetica-Bold').fontSize(11).text('Overall Feedback');
    doc.moveDown(0.2);
    doc.fillColor('#24143D').font('Helvetica').fontSize(10).text(submission.overallFeedback, { lineGap: 2 });
    doc.moveDown(0.8);
  }

  // Per-question breakdown
  doc.fillColor('#24143D').font('Helvetica-Bold').fontSize(13).text('Question-by-Question Evaluation');
  doc.moveDown(0.4);

  const items = submission.evaluations || [];
  items.forEach((ev, idx) => {
    if (doc.y > doc.page.height - 170) doc.addPage();

    doc
      .strokeColor('#EAE1F7')
      .moveTo(48, doc.y)
      .lineTo(doc.page.width - 48, doc.y)
      .stroke();
    doc.moveDown(0.45);

    doc
      .fillColor('#24143D')
      .font('Helvetica-Bold')
      .fontSize(11)
      .text(`Q${ev.questionNumber || idx + 1}. ${ev.prompt}`, { continued: false });
    doc
      .fillColor('#6941A5')
      .font('Helvetica-Bold')
      .fontSize(10)
      .text(`Marks: ${ev.marksAwarded} / ${ev.maxMarks}${ev.evaluated ? '' : '  (Not evaluated)'}`);
    doc.moveDown(0.25);

    if (!ev.evaluated && ev.unreadableReason) {
      doc.fillColor('#B91C1C').font('Helvetica').fontSize(9.5).text(`Reason: ${ev.unreadableReason}`);
    }

    if (ev.conceptualCorrectness) {
      doc.fillColor('#24143D').font('Helvetica-Bold').fontSize(9.5).text('Conceptual Correctness: ', { continued: true });
      doc.font('Helvetica').text(ev.conceptualCorrectness);
    }
    if (ev.technicalAccuracy) {
      doc.fillColor('#24143D').font('Helvetica-Bold').fontSize(9.5).text('Technical Accuracy: ', { continued: true });
      doc.font('Helvetica').text(ev.technicalAccuracy);
    }
    if (ev.logicCorrectness) {
      doc.fillColor('#24143D').font('Helvetica-Bold').fontSize(9.5).text('Logic Correctness: ', { continued: true });
      doc.font('Helvetica').text(ev.logicCorrectness);
    }
    if (ev.timeComplexity || ev.spaceComplexity) {
      doc.fillColor('#24143D').font('Helvetica-Bold').fontSize(9.5).text('Complexity: ', { continued: true });
      doc.font('Helvetica').text(`Time: ${ev.timeComplexity || 'N/A'}  |  Space: ${ev.spaceComplexity || 'N/A'}`);
    }
    if (ev.codeQuality) {
      doc.fillColor('#24143D').font('Helvetica-Bold').fontSize(9.5).text('Code Quality: ', { continued: true });
      doc.font('Helvetica').text(ev.codeQuality);
    }
    if (ev.missingPoints?.length) {
      doc.fillColor('#24143D').font('Helvetica-Bold').fontSize(9.5).text('Missing Points:');
      ev.missingPoints.forEach((pt) => doc.font('Helvetica').fontSize(9).text(`  • ${pt}`));
    }
    if (ev.edgeCaseAnalysis?.length) {
      doc.fillColor('#24143D').font('Helvetica-Bold').fontSize(9.5).text('Edge-Case Analysis:');
      ev.edgeCaseAnalysis.forEach((pt) => doc.font('Helvetica').fontSize(9).text(`  • ${pt}`));
    }
    if (ev.suggestions?.length) {
      doc.fillColor('#24143D').font('Helvetica-Bold').fontSize(9.5).text('Suggestions for Improvement:');
      ev.suggestions.forEach((pt) => doc.font('Helvetica').fontSize(9).text(`  • ${pt}`));
    }
    if (ev.modelAnswer) {
      doc.moveDown(0.2);
      doc.fillColor('#382451').font('Helvetica-Bold').fontSize(9.5).text('Model Answer / Approach:');
      doc.fillColor('#475569').font('Helvetica').fontSize(9).text(ev.modelAnswer, { lineGap: 1.5 });
    }
    doc.moveDown(0.6);
  });

  // Footer note
  doc.moveDown(0.5);
  doc
    .fillColor('#5A467A')
    .font('Helvetica-Oblique')
    .fontSize(8.5)
    .text(
      submission.evaluationMode === 'ai_code_review'
        ? 'Note: Coding assessments are evaluated via AI Code Review (static reasoning, complexity, and edge-case analysis). Arbitrary code execution inside a sandbox is not enabled on this server.'
        : 'Note: Descriptive assessments are evaluated via AI against server-stored marking rubrics and expected concepts.'
    );

  doc.end();
}
