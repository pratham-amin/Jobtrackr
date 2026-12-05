
import {
  describe,
  test,
  expect,
  jest,
  beforeEach,
} from '@jest/globals';

import type { Response } from 'express';
import pool from '../config/db.js';

import {
  generateCoverLetter,
  generateResumeAnalysis,
  generateResumeSuggestions,
  generateFinalResume,
  generateJobMatch,
} from '../services/openaiService.js';

import { extractResumeText } from '../services/resumeParser.js';

import {
  createCoverLetter,
  getCoverLetterHistory,
  deleteCoverLetterHistory,
  updateCoverLetterHistory,
  analyzeResume,
  optimizeResume,
  createFinalResume as createImprovedResume,
  matchResumeToJob,
} from '../controllers/aiController.js';

import type { AuthRequest } from '../types/custom.js';

jest.mock('../config/db.js', () => ({
  __esModule: true,
  default: {
    query: jest.fn(),
  },
}));

jest.mock('../services/openaiService.js', () => ({
  __esModule: true,
  generateCoverLetter: jest.fn(),
  generateResumeAnalysis: jest.fn(),
  generateResumeSuggestions: jest.fn(),
  generateFinalResume: jest.fn(),
  generateJobMatch: jest.fn(),
}));

jest.mock('../services/resumeParser.js', () => ({
  __esModule: true,
  extractResumeText: jest.fn(),
}));

const mockQuery = jest.mocked(pool.query);

const mockGenerateCoverLetter = jest.mocked(generateCoverLetter);
const mockGenerateResumeAnalysis = jest.mocked(generateResumeAnalysis);
const mockGenerateResumeSuggestions = jest.mocked(generateResumeSuggestions);
const mockGenerateFinalResume = jest.mocked(generateFinalResume);
const mockGenerateJobMatch = jest.mocked(generateJobMatch);
const mockExtractResumeText = jest.mocked(extractResumeText);

function createResponse() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  } as unknown as Response;
}

function createRequest(
  body = {},
  user?: { id: number },
  params = {},
  file?: any,
) {
  return {
    body,
    user,
    params,
    file,
  } as unknown as AuthRequest;
}

const sampleFile = {
  originalname: 'resume.pdf',
  mimetype: 'application/pdf',
  buffer: Buffer.from('sample resume'),
  size: 1024,
} as any;

const validMatchResult = {
  matchScore: 80,
  matchingSkills: ['JavaScript'],
  missingSkills: ['AWS'],
  matchingExperience: ['Web development'],
  recommendations: ['Learn AWS'],
  summary: 'Good match',
};

const validSuggestion = {
  section: 'Experience',
  original: 'Worked on projects',
  improved: 'Developed and maintained web applications',
  reason: 'More specific wording',
};

const resumeAnalysis = {
  overallScore: 80,
  summary: 'Resume analysis',
  strengths: [],
  improvements: [],
  skillsFound: [],
  sectionFeedback: [],
} as never;

beforeEach(() => {
  jest.clearAllMocks();
});

// ==========================================
// CREATE COVER LETTER
// ==========================================

describe('AI Controller - createCoverLetter', () => {
  const validBody = {
    jobTitle: 'Software Developer',
    company: 'Google',
    jobDescription: 'Looking for a software developer.',
    skills: 'React, Node.js',
    experience: 'One year of experience',
    tone: 'professional',
  };

  test('should return 400 when required fields have invalid types', async () => {
    const req = createRequest({
      ...validBody,
      jobTitle: 123,
    }, { id: 1 });

    const res = createResponse();

    await createCoverLetter(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please provide valid cover letter details.',
    });
  });

  test('should return 400 when required fields are empty', async () => {
    const req = createRequest({
      ...validBody,
      jobTitle: ' ',
    }, { id: 1 });

    const res = createResponse();

    await createCoverLetter(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Job title, company and job description are required.',
    });
  });

  test('should return 400 when a field exceeds the allowed length', async () => {
    const req = createRequest({
      ...validBody,
      jobDescription: 'A'.repeat(12001),
    }, { id: 1 });

    const res = createResponse();

    await createCoverLetter(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'One or more fields exceed the allowed length.',
    });
  });

  test('should return 400 when writing tone is invalid', async () => {
    const req = createRequest({
      ...validBody,
      tone: 'casual',
    }, { id: 1 });

    const res = createResponse();

    await createCoverLetter(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Invalid writing tone.',
    });
  });

  test('should return 401 when user is not authenticated', async () => {
    const req = createRequest(validBody);
    const res = createResponse();

    await createCoverLetter(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Authentication required.',
    });
  });

  test('should return 404 when user does not exist', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [],
    } as never);

    const req = createRequest(validBody, { id: 1 });
    const res = createResponse();

    await createCoverLetter(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      error: 'User not found.',
    });
  });

  test('should generate and save a cover letter successfully', async () => {
    mockQuery
      .mockResolvedValueOnce({
        rows: [{ name: 'John' }],
      } as never)
      .mockResolvedValueOnce({
        rows: [{ id: 10, created_at: new Date() }],
      } as never);

    mockGenerateCoverLetter.mockResolvedValueOnce(
      'Generated cover letter' as never,
    );

    const req = createRequest(validBody, { id: 1 });
    const res = createResponse();

    await createCoverLetter(req, res);

    expect(mockGenerateCoverLetter).toHaveBeenCalledWith({
      name: 'John',
      jobTitle: 'Software Developer',
      company: 'Google',
      jobDescription: 'Looking for a software developer.',
      skills: 'React, Node.js',
      experience: 'One year of experience',
      tone: 'professional',
    });

    expect(mockQuery).toHaveBeenCalledTimes(2);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Cover letter generated and saved successfully.',
      coverLetter: 'Generated cover letter',
      historyId: 10,
    });
  });

  test('should use default values for optional fields', async () => {
    mockQuery
      .mockResolvedValueOnce({
        rows: [{ name: 'John' }],
      } as never)
      .mockResolvedValueOnce({
        rows: [{ id: 11 }],
      } as never);

    mockGenerateCoverLetter.mockResolvedValueOnce(
      'Generated cover letter' as never,
    );

    const req = createRequest({
      jobTitle: 'Developer',
      company: 'Google',
      jobDescription: 'Developer role',
    }, { id: 1 });

    const res = createResponse();

    await createCoverLetter(req, res);

    expect(mockGenerateCoverLetter).toHaveBeenCalledWith(
      expect.objectContaining({
        skills: '',
        experience: '',
        tone: 'professional',
      }),
    );

    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('should return 500 when cover letter generation fails', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [{ name: 'John' }],
    } as never);

    mockGenerateCoverLetter.mockRejectedValueOnce(
      new Error('AI service error'),
    );

    const req = createRequest(validBody, { id: 1 });
    const res = createResponse();

    await createCoverLetter(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'AI service error',
      errorType: 'Error',
      status: undefined,
    });
  });
});

// ==========================================
// GET COVER LETTER HISTORY
// ==========================================

describe('AI Controller - getCoverLetterHistory', () => {
  test('should return 401 when user is not authenticated', async () => {
    const req = createRequest();
    const res = createResponse();

    await getCoverLetterHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Authentication required.',
    });
  });

  test('should return cover letter history successfully', async () => {
    const history = [
      {
        id: 1,
        job_title: 'Developer',
        company: 'Google',
        tone: 'professional',
        content: 'Cover letter content',
      },
    ];

    mockQuery.mockResolvedValueOnce({
      rows: history,
    } as never);

    const req = createRequest({}, { id: 1 });
    const res = createResponse();

    await getCoverLetterHistory(req, res);

    expect(mockQuery).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      history,
    });
  });

  test('should return 500 when fetching history fails', async () => {
    mockQuery.mockRejectedValueOnce(new Error('Database error'));

    const req = createRequest({}, { id: 1 });
    const res = createResponse();

    await getCoverLetterHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to load cover letter history.',
    });
  });
});

// ==========================================
// DELETE COVER LETTER HISTORY
// ==========================================

describe('AI Controller - deleteCoverLetterHistory', () => {
  test('should return 401 when user is not authenticated', async () => {
    const req = createRequest({}, undefined, { id: '1' });
    const res = createResponse();

    await deleteCoverLetterHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('should return 400 when cover letter ID is invalid', async () => {
    const req = createRequest({}, { id: 1 }, { id: 'abc' });
    const res = createResponse();

    await deleteCoverLetterHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Invalid cover letter ID.',
    });
  });

  test('should return 404 when cover letter does not exist', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [],
      rowCount: 0,
    } as never);

    const req = createRequest({}, { id: 1 }, { id: '10' });
    const res = createResponse();

    await deleteCoverLetterHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Cover letter not found.',
    });
  });

  test('should delete cover letter successfully', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [{ id: 10 }],
      rowCount: 1,
    } as never);

    const req = createRequest({}, { id: 1 }, { id: '10' });
    const res = createResponse();

    await deleteCoverLetterHistory(req, res);

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining('DELETE FROM cover_letters'),
      [10, 1],
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Cover letter deleted successfully.',
    });
  });

  test('should return 500 when deleting cover letter fails', async () => {
    mockQuery.mockRejectedValueOnce(new Error('Database error'));

    const req = createRequest({}, { id: 1 }, { id: '10' });
    const res = createResponse();

    await deleteCoverLetterHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to delete cover letter.',
    });
  });
});

// ==========================================
// UPDATE COVER LETTER HISTORY
// ==========================================

describe('AI Controller - updateCoverLetterHistory', () => {
  test('should return 401 when user is not authenticated', async () => {
    const req = createRequest(
      { content: 'Updated content' },
      undefined,
      { id: '1' },
    );

    const res = createResponse();

    await updateCoverLetterHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('should return 400 when cover letter ID is invalid', async () => {
    const req = createRequest(
      { content: 'Updated content' },
      { id: 1 },
      { id: 'abc' },
    );

    const res = createResponse();

    await updateCoverLetterHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Invalid cover letter ID.',
    });
  });

  test('should return 400 when content is empty', async () => {
    const req = createRequest(
      { content: '   ' },
      { id: 1 },
      { id: '1' },
    );

    const res = createResponse();

    await updateCoverLetterHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please provide valid cover letter content.',
    });
  });

  test('should return 400 when content exceeds allowed length', async () => {
    const req = createRequest(
      { content: 'A'.repeat(20001) },
      { id: 1 },
      { id: '1' },
    );

    const res = createResponse();

    await updateCoverLetterHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('should return 400 when content is not a string', async () => {
    const req = createRequest(
      { content: 123 },
      { id: 1 },
      { id: '1' },
    );

    const res = createResponse();

    await updateCoverLetterHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('should return 404 when cover letter does not exist', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [],
      rowCount: 0,
    } as never);

    const req = createRequest(
      { content: 'Updated content' },
      { id: 1 },
      { id: '10' },
    );

    const res = createResponse();

    await updateCoverLetterHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Cover letter not found.',
    });
  });

  test('should update cover letter successfully', async () => {
    const historyItem = {
      id: 10,
      job_title: 'Developer',
      company: 'Google',
      tone: 'professional',
      content: 'Updated content',
    };

    mockQuery.mockResolvedValueOnce({
      rows: [historyItem],
      rowCount: 1,
    } as never);

    const req = createRequest(
      { content: '  Updated content  ' },
      { id: 1 },
      { id: '10' },
    );

    const res = createResponse();

    await updateCoverLetterHistory(req, res);

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE cover_letters'),
      ['Updated content', 10, 1],
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Cover letter updated successfully.',
      historyItem,
    });
  });

  test('should return 500 when updating cover letter fails', async () => {
    mockQuery.mockRejectedValueOnce(new Error('Database error'));

    const req = createRequest(
      { content: 'Updated content' },
      { id: 1 },
      { id: '10' },
    );

    const res = createResponse();

    await updateCoverLetterHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to update cover letter.',
    });
  });
});

// ==========================================
// ANALYZE RESUME
// ==========================================

describe('AI Controller - analyzeResume', () => {
  test('should return 401 when user is not authenticated', async () => {
    const req = createRequest({}, undefined, {}, sampleFile);
    const res = createResponse();

    await analyzeResume(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('should return 400 when resume file is missing', async () => {
    const req = createRequest({}, { id: 1 });
    const res = createResponse();

    await analyzeResume(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please upload a resume.',
    });
  });

  test('should analyze resume successfully', async () => {
    mockExtractResumeText.mockResolvedValueOnce(
      'Extracted resume text' as never,
    );

    mockGenerateResumeAnalysis.mockResolvedValueOnce(
      'Resume analysis result' as never,
    );

    const req = createRequest({}, { id: 1 }, {}, sampleFile);
    const res = createResponse();

    await analyzeResume(req, res);

    expect(mockExtractResumeText).toHaveBeenCalledWith(sampleFile);
    expect(mockGenerateResumeAnalysis).toHaveBeenCalledWith(
      'Extracted resume text',
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Resume analysed successfully.',
      fileName: 'resume.pdf',
      analysis: 'Resume analysis result',
    });
  });

  test('should return 500 when resume analysis fails', async () => {
    mockExtractResumeText.mockRejectedValueOnce(
      new Error('Resume parsing error'),
    );

    const req = createRequest({}, { id: 1 }, {}, sampleFile);
    const res = createResponse();

    await analyzeResume(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to analyse your resume. Please try again.',
    });
  });
});

// ==========================================
// OPTIMIZE RESUME
// ==========================================

describe('AI Controller - optimizeResume', () => {
  test('should return 401 when user is not authenticated', async () => {
    const req = createRequest(
      { jobDescription: 'Developer role' },
      undefined,
      {},
      sampleFile,
    );

    const res = createResponse();

    await optimizeResume(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('should return 400 when resume file is missing', async () => {
    const req = createRequest(
      { jobDescription: 'Developer role' },
      { id: 1 },
    );

    const res = createResponse();

    await optimizeResume(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please upload a resume.',
    });
  });

  test('should return 400 when job description is missing', async () => {
    const req = createRequest({}, { id: 1 }, {}, sampleFile);
    const res = createResponse();

    await optimizeResume(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please provide a job description.',
    });
  });

  test('should return 400 when job description is empty', async () => {
    const req = createRequest(
      { jobDescription: '   ' },
      { id: 1 },
      {},
      sampleFile,
    );

    const res = createResponse();

    await optimizeResume(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('should generate resume suggestions successfully', async () => {
    const suggestions = [validSuggestion];

    mockExtractResumeText.mockResolvedValueOnce(
      'Original resume text' as never,
    );

    mockGenerateJobMatch.mockResolvedValueOnce(
      validMatchResult as never,
    );

    mockGenerateResumeAnalysis.mockResolvedValueOnce(
      resumeAnalysis,
    );

    mockGenerateResumeSuggestions.mockResolvedValueOnce({
      suggestions,
    } as never);

    const req = createRequest(
      { jobDescription: '  Software developer role  ' },
      { id: 1 },
      {},
      sampleFile,
    );

    const res = createResponse();

    await optimizeResume(req, res);

    expect(mockGenerateJobMatch).toHaveBeenCalledWith(
      'Original resume text',
      'Software developer role',
    );

    expect(mockGenerateResumeAnalysis).toHaveBeenCalledWith(
      'Original resume text',
    );

    expect(mockGenerateResumeSuggestions).toHaveBeenCalledWith(
      'Original resume text',
      resumeAnalysis,
      '  Software developer role  ',
      validMatchResult,
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Resume suggestions generated successfully.',
      fileName: 'resume.pdf',
      suggestions,
    });
  });

  test('should return 500 when resume optimization fails', async () => {
    mockExtractResumeText.mockRejectedValueOnce(
      new Error('Resume parsing error'),
    );

    const req = createRequest(
      { jobDescription: 'Developer role' },
      { id: 1 },
      {},
      sampleFile,
    );

    const res = createResponse();

    await optimizeResume(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to generate resume suggestions. Please try again.',
    });
  });
});

// ==========================================
// CREATE FINAL RESUME
// ==========================================

describe('AI Controller - createFinalResume', () => {
  const validFinalResumeBody = {
    jobDescription: 'Software developer role',
    acceptedSuggestions: JSON.stringify([validSuggestion]),
    matchResult: JSON.stringify(validMatchResult),
  };

  test('should return 401 when user is not authenticated', async () => {
    const req = createRequest(
      validFinalResumeBody,
      undefined,
      {},
      sampleFile,
    );

    const res = createResponse();

    await createImprovedResume(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('should return 400 when original resume is missing', async () => {
    const req = createRequest(
      validFinalResumeBody,
      { id: 1 },
    );

    const res = createResponse();

    await createImprovedResume(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please upload your original resume.',
    });
  });

  test('should return 400 when job description is missing', async () => {
    const req = createRequest(
      {
        ...validFinalResumeBody,
        jobDescription: '',
      },
      { id: 1 },
      {},
      sampleFile,
    );

    const res = createResponse();

    await createImprovedResume(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Job description is required.',
    });
  });

  test('should return 400 when JSON data is invalid', async () => {
    const req = createRequest(
      {
        jobDescription: 'Developer role',
        acceptedSuggestions: 'invalid-json',
        matchResult: '{}',
      },
      { id: 1 },
      {},
      sampleFile,
    );

    const res = createResponse();

    await createImprovedResume(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Invalid suggestions or matching feedback format.',
    });
  });

  test('should return 400 when no valid suggestions are accepted', async () => {
    const req = createRequest(
      {
        jobDescription: 'Developer role',
        acceptedSuggestions: '[]',
        matchResult: JSON.stringify(validMatchResult),
      },
      { id: 1 },
      {},
      sampleFile,
    );

    const res = createResponse();

    await createImprovedResume(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please accept at least one valid suggestion.',
    });
  });

  test('should return 400 when suggestion fields are invalid', async () => {
    const req = createRequest(
      {
        jobDescription: 'Developer role',
        acceptedSuggestions: JSON.stringify([
          { section: 'Experience' },
        ]),
        matchResult: JSON.stringify(validMatchResult),
      },
      { id: 1 },
      {},
      sampleFile,
    );

    const res = createResponse();

    await createImprovedResume(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please accept at least one valid suggestion.',
    });
  });

  test('should return 400 when job matching feedback is invalid', async () => {
    const req = createRequest(
      {
        jobDescription: 'Developer role',
        acceptedSuggestions: JSON.stringify([validSuggestion]),
        matchResult: JSON.stringify({
          matchScore: '80',
        }),
      },
      { id: 1 },
      {},
      sampleFile,
    );

    const res = createResponse();

    await createImprovedResume(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Valid job matching feedback is required.',
    });
  });

  test('should generate improved resume successfully', async () => {
    mockExtractResumeText.mockResolvedValueOnce(
      'Original resume text' as never,
    );

    mockGenerateResumeAnalysis.mockResolvedValueOnce(
      resumeAnalysis,
    );

    mockGenerateFinalResume.mockResolvedValueOnce(
      'Final improved resume' as never,
    );

    const req = createRequest(
      validFinalResumeBody,
      { id: 1 },
      {},
      sampleFile,
    );

    const res = createResponse();

    await createImprovedResume(req, res);

    expect(mockGenerateFinalResume).toHaveBeenCalledWith(
      'Original resume text',
      resumeAnalysis,
      [validSuggestion],
      'Software developer role',
      validMatchResult,
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Improved resume generated successfully.',
      fileName: 'resume.pdf',
      finalResume: 'Final improved resume',
    });
  });

  test('should return 500 when final resume generation fails', async () => {
    mockExtractResumeText.mockRejectedValueOnce(
      new Error('Resume parsing error'),
    );

    const req = createRequest(
      validFinalResumeBody,
      { id: 1 },
      {},
      sampleFile,
    );

    const res = createResponse();

    await createImprovedResume(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to generate your improved resume.',
    });
  });
});

// ==========================================
// MATCH RESUME TO JOB
// ==========================================

describe('AI Controller - matchResumeToJob', () => {
  test('should return 401 when user is not authenticated', async () => {
    const req = createRequest({
      jobDescription: 'Developer role',
      resumeText: 'Resume content',
    });

    const res = createResponse();

    await matchResumeToJob(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('should return 400 when job description is missing', async () => {
    const req = createRequest(
      { resumeText: 'Resume content' },
      { id: 1 },
    );

    const res = createResponse();

    await matchResumeToJob(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please provide a job description.',
    });
  });

  test('should return 400 when both resume text and file are missing', async () => {
    const req = createRequest(
      { jobDescription: 'Developer role' },
      { id: 1 },
    );

    const res = createResponse();

    await matchResumeToJob(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please upload a resume or provide resume text.',
    });
  });

  test('should match generated resume text successfully', async () => {
    mockGenerateJobMatch.mockResolvedValueOnce(
      validMatchResult as never,
    );

    const req = createRequest(
      {
        jobDescription: '  Developer role  ',
        resumeText: '  Generated resume content  ',
      },
      { id: 1 },
    );

    const res = createResponse();

    await matchResumeToJob(req, res);

    expect(mockGenerateJobMatch).toHaveBeenCalledWith(
      'Generated resume content',
      'Developer role',
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Resume matched with job description successfully.',
      fileName: 'Generated Resume',
      result: validMatchResult,
    });
  });

  test('should match uploaded resume successfully when resume text is unavailable', async () => {
    mockExtractResumeText.mockResolvedValueOnce(
      'Uploaded resume content' as never,
    );

    mockGenerateJobMatch.mockResolvedValueOnce(
      validMatchResult as never,
    );

    const req = createRequest(
      {
        jobDescription: 'Developer role',
        resumeText: '   ',
      },
      { id: 1 },
      {},
      sampleFile,
    );

    const res = createResponse();

    await matchResumeToJob(req, res);

    expect(mockExtractResumeText).toHaveBeenCalledWith(sampleFile);

    expect(mockGenerateJobMatch).toHaveBeenCalledWith(
      'Uploaded resume content',
      'Developer role',
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Resume matched with job description successfully.',
      fileName: 'resume.pdf',
      result: validMatchResult,
    });
  });

  test('should return 500 when job matching fails', async () => {
    mockGenerateJobMatch.mockRejectedValueOnce(
      new Error('AI service error'),
    );

    const req = createRequest(
      {
        jobDescription: 'Developer role',
        resumeText: 'Resume content',
      },
      { id: 1 },
    );

    const res = createResponse();

    await matchResumeToJob(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to match resume with job description. Please try again.',
    });
  });
});
