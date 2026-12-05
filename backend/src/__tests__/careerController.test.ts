
import {
  describe,
  test,
  expect,
  jest,
  beforeEach,
} from '@jest/globals';

import type { Request, Response } from 'express';

import { generateCareerRoadmap } from '../services/openaiService.js';

import { createCareerRoadmap } from '../controllers/careerController.js';

jest.mock('../services/openaiService.js', () => ({
  __esModule: true,
  generateCareerRoadmap: jest.fn(),
}));

const mockGenerateCareerRoadmap = jest.mocked(generateCareerRoadmap);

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
  currentRole: 'Junior Developer',
  targetRole: 'Senior Software Engineer',
  experienceLevel: 'Beginner',
  currentSkills: 'JavaScript, React',
  weeklyHours: 10,
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Career Controller - createCareerRoadmap', () => {
  test('should return 400 when current role is missing', async () => {
    const req = createRequest({
      ...validBody,
      currentRole: '',
    });

    const res = createResponse();

    await createCareerRoadmap(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Please provide all required career details.',
    });

    expect(mockGenerateCareerRoadmap).not.toHaveBeenCalled();
  });

  test('should return 400 when target role is missing', async () => {
    const req = createRequest({
      ...validBody,
      targetRole: ' ',
    });

    const res = createResponse();

    await createCareerRoadmap(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Please provide all required career details.',
    });
  });

  test('should return 400 when experience level is missing', async () => {
    const req = createRequest({
      ...validBody,
      experienceLevel: '',
    });

    const res = createResponse();

    await createCareerRoadmap(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Please provide all required career details.',
    });
  });

  test('should return 400 when current skills are missing', async () => {
    const req = createRequest({
      ...validBody,
      currentSkills: '',
    });

    const res = createResponse();

    await createCareerRoadmap(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Please provide all required career details.',
    });
  });

  test('should return 400 when weekly learning hours are missing', async () => {
    const req = createRequest({
      ...validBody,
      weeklyHours: '',
    });

    const res = createResponse();

    await createCareerRoadmap(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Please provide all required career details.',
    });
  });

  test('should return 400 when weekly hours are not a valid number', async () => {
    const req = createRequest({
      ...validBody,
      weeklyHours: 'abc',
    });

    const res = createResponse();

    await createCareerRoadmap(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Weekly learning hours must be between 1 and 168.',
    });
  });

  test('should return 400 when weekly hours are zero', async () => {
    const req = createRequest({
      ...validBody,
      weeklyHours: 0,
    });

    const res = createResponse();

    await createCareerRoadmap(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Please provide all required career details.',
    });
  });

  test('should return 400 when weekly hours are negative', async () => {
    const req = createRequest({
      ...validBody,
      weeklyHours: -5,
    });

    const res = createResponse();

    await createCareerRoadmap(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Weekly learning hours must be between 1 and 168.',
    });
  });

  test('should return 400 when weekly hours exceed 168', async () => {
    const req = createRequest({
      ...validBody,
      weeklyHours: 169,
    });

    const res = createResponse();

    await createCareerRoadmap(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Weekly learning hours must be between 1 and 168.',
    });
  });

  test('should generate career roadmap successfully', async () => {
    const roadmap = {
      phases: [
        {
          title: 'Frontend Fundamentals',
          duration: '4 weeks',
          skills: ['HTML', 'CSS', 'JavaScript'],
        },
        {
          title: 'Advanced React',
          duration: '6 weeks',
          skills: ['React', 'TypeScript'],
        },
      ],
    };

    mockGenerateCareerRoadmap.mockResolvedValueOnce(
      roadmap as never,
    );

    const req = createRequest({
      currentRole: '  Junior Developer  ',
      targetRole: '  Senior Software Engineer  ',
      experienceLevel: '  Beginner  ',
      currentSkills: '  JavaScript, React  ',
      weeklyHours: '10',
    });

    const res = createResponse();

    await createCareerRoadmap(req, res);

    expect(mockGenerateCareerRoadmap).toHaveBeenCalledWith(
      'Junior Developer',
      'Senior Software Engineer',
      'Beginner',
      'JavaScript, React',
      10,
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Career roadmap generated successfully.',
      roadmap,
    });
  });

  test('should accept 168 weekly learning hours', async () => {
    mockGenerateCareerRoadmap.mockResolvedValueOnce(
      {} as never,
    );

    const req = createRequest({
      ...validBody,
      weeklyHours: 168,
    });

    const res = createResponse();

    await createCareerRoadmap(req, res);

    expect(mockGenerateCareerRoadmap).toHaveBeenCalledWith(
      'Junior Developer',
      'Senior Software Engineer',
      'Beginner',
      'JavaScript, React',
      168,
    );

    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('should return 500 when career roadmap generation fails', async () => {
    mockGenerateCareerRoadmap.mockRejectedValueOnce(
      new Error('AI service error'),
    );

    const req = createRequest(validBody);

    const res = createResponse();

    await createCareerRoadmap(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Failed to generate career roadmap.',
    });
  });
});
