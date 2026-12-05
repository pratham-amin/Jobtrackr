
import { describe, test, expect } from '@jest/globals';
import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express';
import request from 'supertest';

import { uploadResume } from '../middleware/uploadResume.js';

function createApp() {
  const app = express();

  app.post(
    '/upload',
    uploadResume.single('resume'),
    (req: Request, res: Response) => {
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded.' });
        return;
      }

      res.status(200).json({
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
      });
    }
  );

  app.use(
    (
      err: Error,
      _req: Request,
      res: Response,
      _next: NextFunction
    ) => {
      res.status(400).json({ error: err.message });
    }
  );

  return app;
}

describe('Resume Upload Middleware', () => {
  const app = createApp();

  test('should accept a valid PDF file', async () => {
    const response = await request(app)
      .post('/upload')
      .attach('resume', Buffer.from('%PDF-1.4 test content'), {
        filename: 'resume.pdf',
        contentType: 'application/pdf',
      });

    expect(response.status).toBe(200);
    expect(response.body.originalname).toBe('resume.pdf');
    expect(response.body.mimetype).toBe('application/pdf');
  });

  test('should accept a valid DOCX file', async () => {
    const response = await request(app)
      .post('/upload')
      .attach('resume', Buffer.from('DOCX test content'), {
        filename: 'resume.docx',
        contentType:
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });

    expect(response.status).toBe(200);
    expect(response.body.originalname).toBe('resume.docx');
  });

  test('should reject an unsupported MIME type', async () => {
    const response = await request(app)
      .post('/upload')
      .attach('resume', Buffer.from('test content'), {
        filename: 'resume.pdf',
        contentType: 'text/plain',
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe(
      'Only PDF and DOCX resume files are allowed.'
    );
  });

  test('should reject an unsupported file extension', async () => {
    const response = await request(app)
      .post('/upload')
      .attach('resume', Buffer.from('test content'), {
        filename: 'resume.txt',
        contentType: 'application/pdf',
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe(
      'Only PDF and DOCX resume files are allowed.'
    );
  });

  test('should reject files larger than 5 MB', async () => {
    const largeFile = Buffer.alloc(5 * 1024 * 1024 + 1);

    const response = await request(app)
      .post('/upload')
      .attach('resume', largeFile, {
        filename: 'large-resume.pdf',
        contentType: 'application/pdf',
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('File too large');
  });

  test('should accept a file exactly 5 MB in size', async () => {
    const file = Buffer.alloc(5 * 1024 * 1024);

    const response = await request(app)
      .post('/upload')
      .attach('resume', file, {
        filename: 'resume.pdf',
        contentType: 'application/pdf',
      });

    expect(response.status).toBe(200);
    expect(response.body.size).toBe(5 * 1024 * 1024);
  });

  test('should reject multiple files', async () => {
    const response = await request(app)
      .post('/upload')
      .attach('resume', Buffer.from('First file'), {
        filename: 'resume.pdf',
        contentType: 'application/pdf',
      })
      .attach('resume', Buffer.from('Second file'), {
        filename: 'resume2.pdf',
        contentType: 'application/pdf',
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Too many files');
  });
});
