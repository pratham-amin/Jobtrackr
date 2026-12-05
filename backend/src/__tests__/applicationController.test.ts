
import { describe, test, expect, jest, beforeEach } from '@jest/globals';
import type { Response } from 'express';

import pool from '../config/db.js';
import type { AuthRequest } from '../types/custom.js';
import { getApplications,addApplication,getApplicationById,updateApplication,deleteApplication,markFollowUpSent,getDueFollowUps } from '../controllers/applicationsController.js';



jest.mock('../config/db.js', () => ({
  __esModule: true,
  default: {
    query: jest.fn(),
  },
}));

const mockQuery = jest.mocked(pool.query);

describe('Application Controller - getApplications', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should return applications belonging to the logged-in user', async () => {
    const mockApplications = [
      {
        id: 1,
        user_id: 42,
        company: 'Google',
        role: 'Software Engineer',
        status: 'Applied',
      },
      {
        id: 2,
        user_id: 42,
        company: 'Microsoft',
        role: 'Frontend Developer',
        status: 'Interview',
      },
    ];

    mockQuery.mockResolvedValueOnce({
      rows: mockApplications,
      rowCount: 2,
    } as any);

    const req = {
      user: { id: 42 },
    } as unknown as AuthRequest;

    const res = {
      json: jest.fn(),
    } as unknown as Response;

    await getApplications(req, res);

    expect(mockQuery).toHaveBeenCalledTimes(1);
    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining('WHERE user_id=$1'),
      [42]
    );

    expect(res.json).toHaveBeenCalledWith(mockApplications);
  });
});


test('should create a new application successfully', async () => {
  const mockApplication = {
    id: 3,
    user_id: 42,
    company: 'Google',
    role: 'Software Engineer',
    status: 'Applied',
  };

  mockQuery.mockResolvedValueOnce({
    rows: [mockApplication],
    rowCount: 1,
  } as any);

  const req = {
    user: { id: 42 },
    body: {
      company: 'Google',
      role: 'Software Engineer',
      status: 'Applied',
      application_date: '2026-12-05',
      job_url: 'https://careers.google.com',
      description: 'Software engineering role',
      notes: 'Applied online',
    },
  } as unknown as AuthRequest;

  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  } as unknown as Response;

  await addApplication(req, res);

  expect(mockQuery).toHaveBeenCalledTimes(1);
  expect(mockQuery).toHaveBeenCalledWith(
    expect.stringContaining('INSERT INTO applications'),
    [
      42,
      'Google',
      'Software Engineer',
      'Applied',
      '2026-12-05',
      'https://careers.google.com',
      'Software engineering role',
      'Applied online',
    ]
  );

  expect(res.status).toHaveBeenCalledWith(201);
  expect(res.json).toHaveBeenCalledWith(mockApplication);
});


test('should return an application by ID', async () => {
  const mockApplication = {
    id: 1,
    user_id: 42,
    company: 'Google',
    role: 'Software Engineer',
    status: 'Applied',
  };

  mockQuery.mockResolvedValueOnce({
    rows: [mockApplication],
    rowCount: 1,
  } as any);

  const req = {
    user: { id: 42 },
    params: { id: '1' },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  } as unknown as Response;

  await getApplicationById(req, res);

  expect(mockQuery).toHaveBeenCalledWith(
    expect.stringContaining('WHERE id = $1 AND user_id = $2'),
    ['1', 42]
  );

  expect(res.json).toHaveBeenCalledWith(mockApplication);
});

test('should return 404 when application does not belong to the user', async () => {
  mockQuery.mockResolvedValueOnce({
    rows: [],
    rowCount: 0,
  } as any);

  const req = {
    user: { id: 42 },
    params: { id: '99' },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  } as unknown as Response;

  await getApplicationById(req, res);

  expect(res.status).toHaveBeenCalledWith(404);

  expect(res.json).toHaveBeenCalledWith({
    error: 'Application not found',
  });
});


test('should update an existing application successfully', async () => {
  const updatedApplication = {
    id: 1,
    user_id: 42,
    company: 'Google',
    role: 'Senior Software Engineer',
    status: 'Interview',
  };

  mockQuery.mockResolvedValueOnce({
    rows: [updatedApplication],
    rowCount: 1,
  } as any);

  const req = {
    user: { id: 42 },
    params: { id: '1' },
    body: {
      company: 'Google',
      role: 'Senior Software Engineer',
      status: 'Interview',
      application_date: '2026-12-05',
      job_url: 'https://careers.google.com',
      description: 'Updated role',
      notes: 'Interview scheduled',
    },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  } as unknown as Response;

  await updateApplication(req, res);

  expect(mockQuery).toHaveBeenCalledWith(
    expect.stringContaining('WHERE id = $8 AND user_id = $9'),
    [
      'Google',
      'Senior Software Engineer',
      'Interview',
      '2026-12-05',
      'https://careers.google.com',
      'Updated role',
      'Interview scheduled',
      '1',
      42,
    ]
  );

  expect(res.json).toHaveBeenCalledWith(updatedApplication);
});


test('should delete an application successfully', async () => {
  mockQuery.mockResolvedValueOnce({
    rows: [{ id: 1, user_id: 42 }],
    rowCount: 1,
  } as any);

  const req = {
    user: { id: 42 },
    params: { id: '1' },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  } as unknown as Response;

  await deleteApplication(req, res);

  expect(mockQuery).toHaveBeenCalledWith(
    'DELETE FROM applications WHERE id=$1 AND user_id=$2 RETURNING *',
    ['1', 42]
  );

  expect(res.json).toHaveBeenCalledWith({
    message: 'Application deleted successfully',
  });
});


test('should return 404 when deleting an application belonging to another user', async () => {
  mockQuery.mockResolvedValueOnce({
    rows: [],
    rowCount: 0,
  } as any);

  const req = {
    user: { id: 42 },
    params: { id: '99' },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  } as unknown as Response;

  await deleteApplication(req, res);

  expect(mockQuery).toHaveBeenCalledWith(
    'DELETE FROM applications WHERE id=$1 AND user_id=$2 RETURNING *',
    ['99', 42]
  );

  expect(res.status).toHaveBeenCalledWith(404);

  expect(res.json).toHaveBeenCalledWith({
    error: 'Application not found',
  });
});


test('should mark a pending follow-up as sent', async () => {
  const updatedApplication = {
    id: 1,
    user_id: 42,
    follow_up_status: 'Sent',
  };

  mockQuery.mockResolvedValueOnce({
    rows: [updatedApplication],
    rowCount: 1,
  } as any);

  const req = {
    user: { id: 42 },
    params: { id: '1' },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  } as unknown as Response;

  await markFollowUpSent(req, res);

  expect(mockQuery).toHaveBeenCalledWith(
    expect.stringContaining("follow_up_status = 'Pending'"),
    ['1', 42]
  );

  expect(res.json).toHaveBeenCalledWith({
    message: 'Follow-up marked as sent.',
    application: updatedApplication,
  });
});


test('should return 404 when no pending follow-up exists', async () => {
  mockQuery.mockResolvedValueOnce({
    rows: [],
    rowCount: 0,
  } as any);

  const req = {
    user: { id: 42 },
    params: { id: '99' },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  } as unknown as Response;

  await markFollowUpSent(req, res);

  expect(mockQuery).toHaveBeenCalledWith(
    expect.stringContaining("follow_up_status = 'Pending'"),
    ['99', 42]
  );

  expect(res.status).toHaveBeenCalledWith(404);

  expect(res.json).toHaveBeenCalledWith({
    error: 'Pending follow-up not found.',
  });
});


test('should return pending follow-ups for the logged-in user', async () => {
  const mockFollowUps = [
    {
      id: 1,
      company: 'Google',
      role: 'Software Engineer',
      status: 'Applied',
      follow_up_status: 'Pending',
    },
  ];

  mockQuery.mockResolvedValueOnce({
    rows: mockFollowUps,
    rowCount: 1,
  } as any);

  const req = {
    user: { id: 42 },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  } as unknown as Response;

  await getDueFollowUps(req, res);

  expect(mockQuery).toHaveBeenCalledWith(
    expect.stringContaining("follow_up_status = 'Pending'"),
    [42]
  );

  expect(mockQuery).toHaveBeenCalledWith(
    expect.stringContaining('WHERE user_id = $1'),
    [42]
  );

  expect(res.json).toHaveBeenCalledWith(mockFollowUps);
});


test('should return 500 when fetching applications fails', async () => {
  mockQuery.mockRejectedValueOnce(new Error('Database error'));

  const req = {
    user: { id: 42 },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  } as unknown as Response;

  await getApplications(req, res);

  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({
  error: 'Database error',
});
});


test('should return an empty array when the user has no applications', async () => {
  mockQuery.mockResolvedValueOnce({
    rows: [],
    rowCount: 0,
  } as any);

  const req = {
    user: { id: 42 },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
  } as unknown as Response;

  await getApplications(req, res);

  expect(mockQuery).toHaveBeenCalledWith(
    expect.stringContaining('WHERE user_id=$1'),
    [42]
  );

  expect(res.json).toHaveBeenCalledWith([]);
});



test('should return 500 when adding an application fails', async () => {
  mockQuery.mockRejectedValueOnce(new Error('Database error'));

  const req = {
    user: { id: 42 },
    body: {
      company: 'Google',
      role: 'Software Engineer',
      status: 'Applied',
      application_date: '2026-12-05',
      job_url: 'https://careers.google.com',
      description: 'Software engineering role',
      notes: 'Applied online',
    },
  } as unknown as AuthRequest;

  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  } as unknown as Response;

  await addApplication(req, res);

  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({
    error: 'Database error',
  });
});



test('should return 500 when retrieving an application fails', async () => {
  mockQuery.mockRejectedValueOnce(new Error('Database error'));

  const req = {
    user: { id: 42 },
    params: { id: '1' },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  } as unknown as Response;

  await getApplicationById(req, res);

  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({
    error: 'Unable to retrieve application.',
  });
});



test('should return 500 when retrieving an application fails', async () => {
  mockQuery.mockRejectedValueOnce(new Error('Database error'));

  const req = {
    user: { id: 42 },
    params: { id: '1' },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  } as unknown as Response;

  await getApplicationById(req, res);

  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({
    error: 'Unable to retrieve application.',
  });
});



test('should return 500 when deleting an application fails', async () => {
  mockQuery.mockRejectedValueOnce(new Error('Database error'));

  const req = {
    user: { id: 42 },
    params: { id: '1' },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  } as unknown as Response;

  await deleteApplication(req, res);

  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({
    error: 'Database error',
  });
});



test('should return 500 when marking a follow-up fails', async () => {
  mockQuery.mockRejectedValueOnce(new Error('Database error'));

  const req = {
    user: { id: 42 },
    params: { id: '1' },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  } as unknown as Response;

  await markFollowUpSent(req, res);

  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({
    error: 'Unable to update follow-up status.',
  });
});



test('should return 500 when fetching due follow-ups fails', async () => {
  mockQuery.mockRejectedValueOnce(new Error('Database error'));

  const req = {
    user: { id: 42 },
  } as unknown as AuthRequest;

  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  } as unknown as Response;

  await getDueFollowUps(req, res);

  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({
    error: 'Unable to retrieve due follow-ups.',
  });
});



