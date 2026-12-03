
import mammoth from 'mammoth';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse') as (
  buffer: Buffer
) => Promise<{ text: string }>;

export async function extractResumeText(
  file: Express.Multer.File
): Promise<string> {
  let extractedText = '';

  if (file.mimetype === 'application/pdf') {
    const result = await pdfParse(file.buffer);
    extractedText = result.text;
  } else if (
    file.mimetype ===
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const result = await mammoth.extractRawText({
      buffer: file.buffer,
    });

    extractedText = result.value;
  } else {
    throw new Error('Unsupported resume file format.');
  }

  const cleanedText = extractedText.trim();

  if (cleanedText.length < 100) {
    throw new Error(
      'Could not extract enough text. Please upload a text-based PDF or DOCX resume.'
    );
  }

  if (cleanedText.length > 30000) {
    throw new Error(
      'Your resume contains too much text. Please upload a shorter resume.'
    );
  }

  return cleanedText;
}
