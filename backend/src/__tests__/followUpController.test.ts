
import {
  describe,
  test,
  expect,
  jest,
  beforeEach,
} from '@jest/globals';

import type { Response } from 'express';

import pool from '../config/db.js';
import type { AuthRequest } from '../types/custom.js';

import {
  generateFollowUpEmail,
} from '../services/openaiService.js';

import {
  sendFollowUpEmail,
} from '../services/emailService.js';

import {
  generateFollowUpEmailController,
  sendFollowUpEmailController,
  getFollowUpEmailHistory,
} from '../controllers/followUpController.js';

jest.mock('../config/db.js', () => ({
  __esModule: true,
  default: {
    query: jest.fn(),
  },
}));

jest.mock('../services/openaiService.js', () => ({
  __esModule: true,
  generateFollowUpEmail: jest.fn(),
}));

jest.mock('../services/emailService.js', () => ({
  __esModule: true,
  sendFollowUpEmail: jest.fn(),
}));

const mockQuery = jest.mocked(pool.query);

const mockGenerateFollowUpEmail = jest.mocked(
  generateFollowUpEmail,
);

const mockSendFollowUpEmail = jest.mocked(
  sendFollowUpEmail,
);

function createResponse() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  } as unknown as Response;
}

function createRequest(body = {}, user: string | { id: number } = { id: 1 }) {
  return {
    body,
    user,
  } as unknown as AuthRequest;
}

const validGenerationBody = {
  name: 'John Smith',
  jobTitle: 'Software Developer',
  company: 'Google',
  recruiterName: 'Jane',
  situation: 'Following up after an interview',
  additionalContext: 'I enjoyed discussing the role.',
  tone: 'professional',
};

const validRequestId = '123e4567-e89b-42d3-a456-426614174000';

const validSendBody = {
  requestId: validRequestId,
  recipientEmail: 'recruiter@example.com',
  subject: 'Following up on my application',
  message: 'Thank you for the interview.',
};

const generatedEmail = {
  subject: 'Following up on my application',
  body: 'Thank you for the interview. I look forward to hearing from you.',
};

beforeEach(() => {
  jest.clearAllMocks();

  mockQuery.mockReset();
  mockGenerateFollowUpEmail.mockReset();
  mockSendFollowUpEmail.mockReset();
});

describe('Follow-up Controller - generateFollowUpEmailController', () => {
  test('should return 400 when name is missing', async () => {
    const req = createRequest({
      ...validGenerationBody,
      name: undefined,
    });

    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Name, job title, company and situation are required.',
    });

    expect(mockGenerateFollowUpEmail).not.toHaveBeenCalled();
  });

  test('should return 400 when job title is missing', async () => {
    const req = createRequest({
      ...validGenerationBody,
      jobTitle: undefined,
    });

    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('should return 400 when company is missing', async () => {
    const req = createRequest({
      ...validGenerationBody,
      company: undefined,
    });

    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('should return 400 when situation is missing', async () => {
    const req = createRequest({
      ...validGenerationBody,
      situation: undefined,
    });

    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('should return 400 when required fields are not strings', async () => {
    const req = createRequest({
      ...validGenerationBody,
      name: 123,
    });

    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('should return 400 for an invalid email tone', async () => {
    const req = createRequest({
      ...validGenerationBody,
      tone: 'casual',
    });

    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Invalid email tone.',
    });

    expect(mockGenerateFollowUpEmail).not.toHaveBeenCalled();
  });

  test('should generate an email successfully', async () => {
    mockGenerateFollowUpEmail.mockResolvedValueOnce(
      generatedEmail as never,
    );

    mockQuery.mockResolvedValueOnce({
      rows: [],
    } as never);

    const req = createRequest(validGenerationBody);
    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(mockGenerateFollowUpEmail).toHaveBeenCalledWith(
      'John Smith',
      'Software Developer',
      'Google',
      'Jane',
      'Following up after an interview',
      'I enjoyed discussing the role.',
      'professional',
    );

    expect(mockQuery).toHaveBeenCalledTimes(1);

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO ai_followup_email_sends'),
      expect.arrayContaining([
        1,
        expect.any(String),
        generatedEmail.subject,
        generatedEmail.body,
      ]),
    );

    expect(res.status).toHaveBeenCalledWith(200);

    expect(res.json).toHaveBeenCalledWith({
      ...generatedEmail,
      requestId: expect.any(String),
    });
  });

  test('should use professional tone when tone is not provided', async () => {
    mockGenerateFollowUpEmail.mockResolvedValueOnce(
      generatedEmail as never,
    );

    mockQuery.mockResolvedValueOnce({
      rows: [],
    } as never);

    const { tone, ...bodyWithoutTone } = validGenerationBody;

    const req = createRequest(bodyWithoutTone);
    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(mockGenerateFollowUpEmail).toHaveBeenCalledWith(
      'John Smith',
      'Software Developer',
      'Google',
      'Jane',
      'Following up after an interview',
      'I enjoyed discussing the role.',
      'professional',
    );

    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('should support friendly tone', async () => {
    mockGenerateFollowUpEmail.mockResolvedValueOnce(
      generatedEmail as never,
    );

    mockQuery.mockResolvedValueOnce({
      rows: [],
    } as never);

    const req = createRequest({
      ...validGenerationBody,
      tone: 'friendly',
    });

    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(mockGenerateFollowUpEmail).toHaveBeenCalledWith(
      expect.any(String),
      expect.any(String),
      expect.any(String),
      expect.any(String),
      expect.any(String),
      expect.any(String),
      'friendly',
    );

    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('should support confident tone', async () => {
    mockGenerateFollowUpEmail.mockResolvedValueOnce(
      generatedEmail as never,
    );

    mockQuery.mockResolvedValueOnce({
      rows: [],
    } as never);

    const req = createRequest({
      ...validGenerationBody,
      tone: 'confident',
    });

    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(mockGenerateFollowUpEmail).toHaveBeenCalledWith(
      expect.any(String),
      expect.any(String),
      expect.any(String),
      expect.any(String),
      expect.any(String),
      expect.any(String),
      'confident',
    );

    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('should trim optional and required string fields', async () => {
    mockGenerateFollowUpEmail.mockResolvedValueOnce(
      generatedEmail as never,
    );

    mockQuery.mockResolvedValueOnce({
      rows: [],
    } as never);

    const req = createRequest({
      name: '  John Smith  ',
      jobTitle: '  Developer  ',
      company: '  Google  ',
      recruiterName: '  Jane  ',
      situation: '  After interview  ',
      additionalContext: '  Thank you  ',
      tone: 'professional',
    });

    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(mockGenerateFollowUpEmail).toHaveBeenCalledWith(
      'John Smith',
      'Developer',
      'Google',
      'Jane',
      'After interview',
      'Thank you',
      'professional',
    );
  });

  test('should handle missing optional fields', async () => {
    mockGenerateFollowUpEmail.mockResolvedValueOnce(
      generatedEmail as never,
    );

    mockQuery.mockResolvedValueOnce({
      rows: [],
    } as never);

    const req = createRequest({
      name: 'John Smith',
      jobTitle: 'Developer',
      company: 'Google',
      situation: 'After interview',
    });

    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(mockGenerateFollowUpEmail).toHaveBeenCalledWith(
      'John Smith',
      'Developer',
      'Google',
      '',
      'After interview',
      '',
      'professional',
    );
  });

  test('should support user ID provided as a string', async () => {
    mockGenerateFollowUpEmail.mockResolvedValueOnce(
      generatedEmail as never,
    );

    mockQuery.mockResolvedValueOnce({
      rows: [],
    } as never);

    const req = createRequest(validGenerationBody, 'user-123');
    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO ai_followup_email_sends'),
      expect.arrayContaining([
        'user-123',
        expect.any(String),
      ]),
    );

    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('should return 500 when AI email generation fails', async () => {
    mockGenerateFollowUpEmail.mockRejectedValueOnce(
      new Error('AI service error'),
    );

    const req = createRequest(validGenerationBody);
    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to generate the follow-up email.',
    });
  });

  test('should return 500 when saving generated email fails', async () => {
    mockGenerateFollowUpEmail.mockResolvedValueOnce(
      generatedEmail as never,
    );

    mockQuery.mockRejectedValueOnce(
      new Error('Database error'),
    );

    const req = createRequest(validGenerationBody);
    const res = createResponse();

    await generateFollowUpEmailController(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to generate the follow-up email.',
    });
  });
});

describe('Follow-up Controller - sendFollowUpEmailController', () => {
  test('should return 400 when request ID is missing', async () => {
    const req = createRequest({
      ...validSendBody,
      requestId: undefined,
    });

    const res = createResponse();

    await sendFollowUpEmailController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Recipient email, subject and message are required.',
    });

    expect(mockQuery).not.toHaveBeenCalled();
  });

  test('should return 400 when request ID is invalid', async () => {
    const req = createRequest({
      ...validSendBody,
      requestId: 'invalid-id',
    });

    const res = createResponse();

    await sendFollowUpEmailController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('should return 400 when recipient email is missing', async () => {
    const req = createRequest({
      ...validSendBody,
      recipientEmail: '',
    });

    const res = createResponse();

    await sendFollowUpEmailController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('should return 400 when subject is missing', async () => {
    const req = createRequest({
      ...validSendBody,
      subject: '',
    });

    const res = createResponse();

    await sendFollowUpEmailController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('should return 400 when message is missing', async () => {
    const req = createRequest({
      ...validSendBody,
      message: '   ',
    });

    const res = createResponse();

    await sendFollowUpEmailController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('should return 400 when email fields are not strings', async () => {
    const req = createRequest({
      ...validSendBody,
      recipientEmail: 123,
    });

    const res = createResponse();

    await sendFollowUpEmailController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('should return 409 when email is already sent or being processed', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [],
    } as never);

    const req = createRequest(validSendBody);
    const res = createResponse();

    await sendFollowUpEmailController(req, res);

    expect(mockQuery).toHaveBeenCalledTimes(1);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: 'This email has already been sent or is currently being processed.',
    });

    expect(mockSendFollowUpEmail).not.toHaveBeenCalled();
  });

  test('should send follow-up email successfully', async () => {
    mockQuery
      .mockResolvedValueOnce({
        rows: [{ id: 1 }],
      } as never)
      .mockResolvedValueOnce({
        rows: [],
      } as never);

    mockSendFollowUpEmail.mockResolvedValueOnce(undefined as never);

    const req = createRequest(validSendBody);
    const res = createResponse();

    await sendFollowUpEmailController(req, res);

    expect(mockQuery).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining("SET status = 'sending'"),
      [1, validRequestId],
    );

    expect(mockSendFollowUpEmail).toHaveBeenCalledWith(
      'recruiter@example.com',
      'Following up on my application',
      'Thank you for the interview.',
    );

    expect(mockQuery).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining("SET status = 'sent'"),
      [
        1,
        validRequestId,
        'recruiter@example.com',
        'Following up on my application',
        'Thank you for the interview.',
      ],
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Follow-up email sent successfully.',
    });
  });

  test('should trim recipient email, subject and message before sending', async () => {
    mockQuery
      .mockResolvedValueOnce({
        rows: [{ id: 1 }],
      } as never)
      .mockResolvedValueOnce({
        rows: [],
      } as never);

    mockSendFollowUpEmail.mockResolvedValueOnce(undefined as never);

    const req = createRequest({
      requestId: validRequestId,
      recipientEmail: '  recruiter@example.com  ',
      subject: '  Follow-up  ',
      message: '  Thank you for your time.  ',
    });

    const res = createResponse();

    await sendFollowUpEmailController(req, res);

    expect(mockSendFollowUpEmail).toHaveBeenCalledWith(
      'recruiter@example.com',
      'Follow-up',
      'Thank you for your time.',
    );

    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('should support user ID provided as a string', async () => {
    mockQuery
      .mockResolvedValueOnce({
        rows: [{ id: 1 }],
      } as never)
      .mockResolvedValueOnce({
        rows: [],
      } as never);

    mockSendFollowUpEmail.mockResolvedValueOnce(undefined as never);

    const req = createRequest(validSendBody, 'user-123');
    const res = createResponse();

    await sendFollowUpEmailController(req, res);

    expect(mockQuery).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining("SET status = 'sending'"),
      ['user-123', validRequestId],
    );

    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('should return 500 and reset status when sending email fails', async () => {
    mockQuery
      .mockResolvedValueOnce({
        rows: [{ id: 1 }],
      } as never)
      .mockResolvedValueOnce({
        rows: [],
      } as never);

    mockSendFollowUpEmail.mockRejectedValueOnce(
      new Error('Email sending failed'),
    );

    const req = createRequest(validSendBody);
    const res = createResponse();

    await sendFollowUpEmailController(req, res);

    expect(mockQuery).toHaveBeenCalledTimes(2);

    expect(mockQuery).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining("SET status = 'generated'"),
      [1, validRequestId],
    );

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to send the follow-up email.',
    });
  });

  test('should return 500 when updating sent email status fails', async () => {
    mockQuery
      .mockResolvedValueOnce({
        rows: [{ id: 1 }],
      } as never)
      .mockRejectedValueOnce(
        new Error('Database update failed'),
      )
      .mockResolvedValueOnce({
        rows: [],
      } as never);

    mockSendFollowUpEmail.mockResolvedValueOnce(undefined as never);

    const req = createRequest(validSendBody);
    const res = createResponse();

    await sendFollowUpEmailController(req, res);

    expect(mockSendFollowUpEmail).toHaveBeenCalled();

    // The email was already sent, so the controller does not reset its status.
    expect(mockQuery).toHaveBeenCalledTimes(2);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to send the follow-up email.',
    });
  });

  test('should return 500 when reserving the email fails', async () => {
    mockQuery
      .mockRejectedValueOnce(
        new Error('Database error'),
      )
      .mockResolvedValueOnce({
        rows: [],
      } as never);

    const req = createRequest(validSendBody);
    const res = createResponse();

    await sendFollowUpEmailController(req, res);

    expect(mockSendFollowUpEmail).not.toHaveBeenCalled();

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to send the follow-up email.',
    });
  });
});

describe('Follow-up Controller - getFollowUpEmailHistory', () => {
  test('should return follow-up email history successfully', async () => {
    const history = [
      {
        id: 1,
        request_id: validRequestId,
        recipient_email: 'recruiter@example.com',
        subject: 'Follow-up email',
        message: 'Thank you for the interview.',
        status: 'sent',
        candidate_name: 'John Smith',
        job_title: 'Developer',
        company: 'Google',
        tone: 'professional',
      },
      {
        id: 2,
        request_id: '223e4567-e89b-42d3-a456-426614174000',
        recipient_email: null,
        subject: 'Another follow-up',
        message: 'Checking in.',
        status: 'generated',
        candidate_name: 'John Smith',
        job_title: 'Developer',
        company: 'Microsoft',
        tone: 'friendly',
      },
    ];

    mockQuery.mockResolvedValueOnce({
      rows: history,
    } as never);

    const req = createRequest({});
    const res = createResponse();

    await getFollowUpEmailHistory(req, res);

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining('FROM ai_followup_email_sends'),
      [1],
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(history);
  });

  test('should support user ID provided as a string', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [],
    } as never);

    const req = createRequest({}, 'user-123');
    const res = createResponse();

    await getFollowUpEmailHistory(req, res);

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining('FROM ai_followup_email_sends'),
      ['user-123'],
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([]);
  });

  test('should return 500 when retrieving history fails', async () => {
    mockQuery.mockRejectedValueOnce(
      new Error('Database error'),
    );

    const req = createRequest({});
    const res = createResponse();

    await getFollowUpEmailHistory(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to retrieve follow-up email history.',
    });
  });
});
