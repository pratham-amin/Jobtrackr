
import {
  describe,
  test,
  expect,
  jest,
  beforeEach,
} from '@jest/globals';

import type { Request, Response } from 'express';

import { evaluateInterviewAnswer } from '../services/openaiService.js';

import { evaluateMockAnswer } from '../controllers/mockinterviewController.js';

jest.mock('../services/openaiService.js', () => ({
  __esModule: true,
  evaluateInterviewAnswer: jest.fn(),
}));

const mockEvaluateInterviewAnswer = jest.mocked(
  evaluateInterviewAnswer,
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
  question: 'Explain the event loop in Node.js.',
  answer: 'The event loop handles asynchronous operations.',
  jobRole: 'Software Developer',
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Mock Interview Controller - evaluateMockAnswer', () => {
  test('should return 400 when question is missing', async () => {
    const req = createRequest({
      ...validBody,
      question: '',
    });

    const res = createResponse();

    await evaluateMockAnswer(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Question, answer and job role are required.',
    });

    expect(mockEvaluateInterviewAnswer).not.toHaveBeenCalled();
  });

  test('should return 400 when answer is missing', async () => {
    const req = createRequest({
      ...validBody,
      answer: '   ',
    });

    const res = createResponse();

    await evaluateMockAnswer(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Question, answer and job role are required.',
    });
  });

  test('should return 400 when job role is missing', async () => {
    const req = createRequest({
      ...validBody,
      jobRole: '',
    });

    const res = createResponse();

    await evaluateMockAnswer(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Question, answer and job role are required.',
    });
  });

  test('should return 400 when question is not a string', async () => {
    const req = createRequest({
      ...validBody,
      question: 123,
    });

    const res = createResponse();

    await evaluateMockAnswer(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Question, answer and job role are required.',
    });
  });

  test('should return 400 when answer is not a string', async () => {
    const req = createRequest({
      ...validBody,
      answer: null,
    });

    const res = createResponse();

    await evaluateMockAnswer(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Question, answer and job role are required.',
    });
  });

  test('should return 400 when job role is not a string', async () => {
    const req = createRequest({
      ...validBody,
      jobRole: 123,
    });

    const res = createResponse();

    await evaluateMockAnswer(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Question, answer and job role are required.',
    });
  });

  test('should evaluate interview answer successfully', async () => {
    const feedback = {
      score: 85,
      strengths: ['Clear explanation', 'Good technical understanding'],
      improvements: ['Include a practical example'],
      overallFeedback: 'A strong answer.',
    };

    mockEvaluateInterviewAnswer.mockResolvedValueOnce(
      feedback as never,
    );

    const req = createRequest(validBody);
    const res = createResponse();

    await evaluateMockAnswer(req, res);

    expect(mockEvaluateInterviewAnswer).toHaveBeenCalledWith(
      'Explain the event loop in Node.js.',
      'The event loop handles asynchronous operations.',
      'Software Developer',
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Interview answer evaluated successfully.',
      feedback,
    });
  });

  test('should trim question, answer and job role before evaluation', async () => {
    const feedback = {
      score: 90,
      overallFeedback: 'Good answer.',
    };

    mockEvaluateInterviewAnswer.mockResolvedValueOnce(
      feedback as never,
    );

    const req = createRequest({
      question: '  Explain React hooks.  ',
      answer: '  Hooks allow state and lifecycle features in components.  ',
      jobRole: '  Frontend Developer  ',
    });

    const res = createResponse();

    await evaluateMockAnswer(req, res);

    expect(mockEvaluateInterviewAnswer).toHaveBeenCalledWith(
      'Explain React hooks.',
      'Hooks allow state and lifecycle features in components.',
      'Frontend Developer',
    );

    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('should return 500 when answer evaluation fails', async () => {
    mockEvaluateInterviewAnswer.mockRejectedValueOnce(
      new Error('AI service error'),
    );

    const req = createRequest(validBody);
    const res = createResponse();

    await evaluateMockAnswer(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Failed to evaluate interview answer.',
    });
  });
});
