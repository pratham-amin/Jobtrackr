
import {
  describe,
  test,
  expect,
  jest,
  beforeEach,
} from '@jest/globals';

import type { Request, Response } from 'express';

import { generateInterviewQuestions } from '../services/openaiService.js';

import { createInterviewPreparation } from '../controllers/interviewController.js';

jest.mock('../services/openaiService.js', () => ({
  __esModule: true,
  generateInterviewQuestions: jest.fn(),
}));

const mockGenerateInterviewQuestions = jest.mocked(
  generateInterviewQuestions,
);

function createResponse() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  } as unknown as Response;
}

function createRequest(body = {}) {
  return {
    body,
  } as Request;
}

const validBody = {
  jobRole: 'Software Developer',
  jobDescription: 'Looking for a React and Node.js developer.',
  interviewType: 'Technical',
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Interview Controller - createInterviewPreparation', () => {
  test('should return 400 when job role is missing', async () => {
    const req = createRequest({
      ...validBody,
      jobRole: '',
    });

    const res = createResponse();

    await createInterviewPreparation(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Please provide the job role, job description and interview type.',
    });

    expect(mockGenerateInterviewQuestions).not.toHaveBeenCalled();
  });

  test('should return 400 when job description is missing', async () => {
    const req = createRequest({
      ...validBody,
      jobDescription: ' ',
    });

    const res = createResponse();

    await createInterviewPreparation(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Please provide the job role, job description and interview type.',
    });
  });

  test('should return 400 when interview type is missing', async () => {
    const req = createRequest({
      ...validBody,
      interviewType: '',
    });

    const res = createResponse();

    await createInterviewPreparation(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Please provide the job role, job description and interview type.',
    });
  });

  test('should return 400 when interview type is invalid', async () => {
    const req = createRequest({
      ...validBody,
      interviewType: 'Casual',
    });

    const res = createResponse();

    await createInterviewPreparation(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Invalid interview type.',
    });

    expect(mockGenerateInterviewQuestions).not.toHaveBeenCalled();
  });

  test('should generate technical interview questions successfully', async () => {
    const result = {
      questions: [
        'What is React?',
        'Explain the event loop in Node.js.',
      ],
      tips: [
        'Explain your thought process.',
        'Use practical examples.',
      ],
    };

    mockGenerateInterviewQuestions.mockResolvedValueOnce(
      result as never,
    );

    const req = createRequest({
      jobRole: '  Software Developer  ',
      jobDescription: '  React and Node.js developer role  ',
      interviewType: 'Technical',
    });

    const res = createResponse();

    await createInterviewPreparation(req, res);

    expect(mockGenerateInterviewQuestions).toHaveBeenCalledWith(
      'Software Developer',
      'React and Node.js developer role',
      'Technical',
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Interview questions generated successfully.',
      result,
    });
  });

  test('should generate behavioural interview questions successfully', async () => {
    const result = {
      questions: ['Tell me about a challenging project.'],
      tips: ['Use the STAR method.'],
    };

    mockGenerateInterviewQuestions.mockResolvedValueOnce(
      result as never,
    );

    const req = createRequest({
      ...validBody,
      interviewType: 'Behavioural',
    });

    const res = createResponse();

    await createInterviewPreparation(req, res);

    expect(mockGenerateInterviewQuestions).toHaveBeenCalledWith(
      'Software Developer',
      'Looking for a React and Node.js developer.',
      'Behavioural',
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Interview questions generated successfully.',
      result,
    });
  });

  test('should generate mixed interview questions successfully', async () => {
    const result = {
      questions: [
        'Explain REST APIs.',
        'Tell me about a time you solved a problem.',
      ],
      tips: ['Prepare technical and behavioural examples.'],
    };

    mockGenerateInterviewQuestions.mockResolvedValueOnce(
      result as never,
    );

    const req = createRequest({
      ...validBody,
      interviewType: 'Mixed',
    });

    const res = createResponse();

    await createInterviewPreparation(req, res);

    expect(mockGenerateInterviewQuestions).toHaveBeenCalledWith(
      'Software Developer',
      'Looking for a React and Node.js developer.',
      'Mixed',
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Interview questions generated successfully.',
      result,
    });
  });

  test('should return 500 when interview question generation fails', async () => {
    mockGenerateInterviewQuestions.mockRejectedValueOnce(
      new Error('AI service error'),
    );

    const req = createRequest(validBody);

    const res = createResponse();

    await createInterviewPreparation(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Failed to generate interview questions.',
    });
  });
});
