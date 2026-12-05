
import {
  describe,
  test,
  expect,
  jest,
  beforeEach,
} from '@jest/globals';

import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import pool from '../config/db.js';

import {
  registerUser,
  verifyOtp,
  resendOtp,
  loginUser,
  logoutUser,
  authMiddleware,
  getCurrentUser,
  updateProfile,
  changePassword,
} from '../controllers/authController.js';

import bcrypt from 'bcrypt';

jest.mock('../config/db.js', () => ({
  __esModule: true,
  default: {
    query: jest.fn(),
    connect: jest.fn(),
  },
}));

jest.mock('../services/emailService.js', () => ({
  sendVerificationEmail: jest.fn(),
}));

jest.mock('bcrypt', () => ({
  __esModule: true,
  default: {
    hash: jest.fn(),
    compare: jest.fn(),
  },
}));

jest.mock('jsonwebtoken', () => ({
  __esModule: true,
  default: {
    sign: jest.fn(),
    verify: jest.fn(),
  },
}));

const mockQuery = jest.mocked(pool.query);

function createResponse() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
    cookie: jest.fn().mockReturnThis(),
    clearCookie: jest.fn().mockReturnThis(),
  } as unknown as Response;
}

function createRequest(body = {}, user?: { id: number }) {
  return {
    body,
    cookies: {},
    user,
  } as unknown as Request;
}

describe('Authentication Controller - registerUser', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should return 400 when registration details are missing', async () => {
    const req = createRequest();
    const res = createResponse();

    await registerUser(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please provide valid registration details.',
    });
    expect(mockQuery).not.toHaveBeenCalled();
  });

  test('should return 400 when the name is invalid', async () => {
    const req = createRequest({
      name: 'A1',
      email: 'test@example.com',
      password: 'Password@123',
    });
    const res = createResponse();

    await registerUser(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Name must contain 2–60 characters using letters, spaces, hyphens or apostrophes.',
    });
    expect(mockQuery).not.toHaveBeenCalled();
  });

  test('should return 400 when the email is invalid', async () => {
    const req = createRequest({
      name: 'John Doe',
      email: 'invalid-email',
      password: 'Password@123',
    });
    const res = createResponse();

    await registerUser(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please enter a valid email address.',
    });
    expect(mockQuery).not.toHaveBeenCalled();
  });

  test('should return 400 when the password is weak', async () => {
    const req = createRequest({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'weak',
    });
    const res = createResponse();

    await registerUser(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Password must be 8–64 characters and include uppercase, lowercase, a number and a special character.',
    });
    expect(mockQuery).not.toHaveBeenCalled();
  });

  test('should return 409 when the email already exists', async () => {
    mockQuery.mockRejectedValueOnce({
      code: '23505',
    });

    const req = createRequest({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password@123',
    });
    const res = createResponse();

    await registerUser(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: 'An account with this email already exists.',
    });
  });

  test('should return 500 when registration fails', async () => {
    mockQuery.mockRejectedValueOnce(new Error('Database error'));

    const req = createRequest({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password@123',
    });
    const res = createResponse();

    await registerUser(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to complete registration or send verification email.',
    });
  });
});

describe('Authentication Controller - verifyOtp', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should return 400 when email or OTP is missing', async () => {
    const req = createRequest({
      email: '',
      otp: '',
    });
    const res = createResponse();

    await verifyOtp(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please provide a valid email and six-digit OTP.',
    });
  });

  test('should return 500 when JWT secret is missing', async () => {
    const originalSecret = process.env.JWT_SECRET;
    delete process.env.JWT_SECRET;

    const req = createRequest({
      email: 'john@example.com',
      otp: '123456',
    });
    const res = createResponse();

    await verifyOtp(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Server configuration error.',
    });

    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });
});

describe('Authentication Controller - resendOtp', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should return 400 when email is missing', async () => {
    const req = createRequest({
      email: '',
    });
    const res = createResponse();

    await resendOtp(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Email is required.',
    });
    expect(mockQuery).not.toHaveBeenCalled();
  });

  test('should return 500 when database query fails', async () => {
    mockQuery.mockRejectedValueOnce(new Error('Database error'));

    const req = createRequest({
      email: 'john@example.com',
    });
    const res = createResponse();

    await resendOtp(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to resend verification code.',
    });
  });
});

describe('Authentication Controller - loginUser', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should return 400 when email and password are missing', async () => {
    const req = createRequest({});
    const res = createResponse();

    await loginUser(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Email and password are required.',
    });
    expect(mockQuery).not.toHaveBeenCalled();
  });

  test('should return 401 when user does not exist', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [],
    } as never);

    const req = createRequest({
      email: 'john@example.com',
      password: 'Password@123',
    });
    const res = createResponse();

    await loginUser(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Invalid email or password.',
    });
  });

  test('should return 500 when database query fails', async () => {
    mockQuery.mockRejectedValueOnce(new Error('Database error'));

    const req = createRequest({
      email: 'john@example.com',
      password: 'Password@123',
    });
    const res = createResponse();

    await loginUser(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Unable to log in.',
    });
  });
});

describe('Authentication Controller - logoutUser', () => {
  test('should clear authentication cookie and return success', () => {
    const req = createRequest();
    const res = createResponse();

    logoutUser(req, res);

    expect(res.clearCookie).toHaveBeenCalledWith(
      'jobtrackr_token',
      expect.any(Object),
    );

    expect(res.json).toHaveBeenCalledWith({
      message: 'Logged out successfully.',
    });
  });
});

describe('Authentication Controller - authMiddleware', () => {
  test('should return 401 when authentication cookie is missing', () => {
    const req = {
      cookies: {},
    } as Request;

    const res = createResponse();
    const next = jest.fn() as NextFunction;

    authMiddleware(req as never, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Authentication required.',
    });
    expect(next).not.toHaveBeenCalled();
  });
});

describe('Authentication Controller - getCurrentUser', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should return 401 when user ID is missing', async () => {
    const req = createRequest() as never;
    const res = createResponse();

    await getCurrentUser(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Authentication required.',
    });
  });

  test('should return 401 when user is not found', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [],
    } as never);

    const req = createRequest({}, { id: 1 }) as never;
    const res = createResponse();

    await getCurrentUser(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'User not found.',
    });
  });
});

describe('Authentication Controller - updateProfile', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should return 401 when user ID is missing', async () => {
    const req = createRequest() as never;
    const res = createResponse();

    await updateProfile(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Authentication required.',
    });
  });
});

describe('Authentication Controller - changePassword', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should return 401 when user ID is missing', async () => {
    const req = createRequest() as never;
    const res = createResponse();

    await changePassword(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Authentication required.',
    });
  });

  test('should return 400 when password fields are missing', async () => {
    const req = createRequest({}, { id: 1 }) as never;
    const res = createResponse();

    await changePassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please provide all password fields.',
    });
  });
});



test('should return 400 when new passwords do not match', async () => {
  const req = createRequest(
    {
      currentPassword: 'OldPassword@123',
      newPassword: 'NewPassword@123',
      confirmPassword: 'DifferentPassword@123',
    },
    { id: 1 },
  ) as never;

  const res = createResponse();

  await changePassword(req, res);

  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith({
    error: 'New passwords do not match.',
  });

  expect(mockQuery).not.toHaveBeenCalled();
});

test('should return 400 when the new password is weak', async () => {
  const req = createRequest(
    {
      currentPassword: 'OldPassword@123',
      newPassword: 'weak',
      confirmPassword: 'weak',
    },
    { id: 1 },
  ) as never;

  const res = createResponse();

  await changePassword(req, res);

  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith({
    error: 'Password must be 8–64 characters and include uppercase, lowercase, a number and a special character.',
  });

  expect(mockQuery).not.toHaveBeenCalled();
});

test('should return 400 when the new password is the same as the current password', async () => {
  const req = createRequest(
    {
      currentPassword: 'Password@123',
      newPassword: 'Password@123',
      confirmPassword: 'Password@123',
    },
    { id: 1 },
  ) as never;

  const res = createResponse();

  await changePassword(req, res);

  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith({
    error: 'New password must be different from your current password.',
  });

  expect(mockQuery).not.toHaveBeenCalled();
});

test('should return 404 when user is not found', async () => {
  mockQuery.mockResolvedValueOnce({
    rows: [],
  } as never);

  const req = createRequest(
    {
      currentPassword: 'OldPassword@123',
      newPassword: 'NewPassword@123',
      confirmPassword: 'NewPassword@123',
    },
    { id: 1 },
  ) as never;

  const res = createResponse();

  await changePassword(req, res);

  expect(res.status).toHaveBeenCalledWith(404);
  expect(res.json).toHaveBeenCalledWith({
    error: 'User not found.',
  });
});

test('should return 400 when the current password is incorrect', async () => {
  mockQuery.mockResolvedValueOnce({
    rows: [{ password_hash: 'hashed-password' }],
  } as never);

  jest.mocked(bcrypt.compare).mockResolvedValueOnce(false as never);

  const req = createRequest(
    {
      currentPassword: 'WrongPassword@123',
      newPassword: 'NewPassword@123',
      confirmPassword: 'NewPassword@123',
    },
    { id: 1 },
  ) as never;

  const res = createResponse();

  await changePassword(req, res);

  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith({
    error: 'Current password is incorrect.',
  });
});

test('should change password successfully', async () => {
  mockQuery
    .mockResolvedValueOnce({
      rows: [{ password_hash: 'old-hashed-password' }],
    } as never)
    .mockResolvedValueOnce({
      rows: [],
    } as never);

  jest.mocked(bcrypt.compare).mockResolvedValueOnce(true as never);

  jest.mocked(bcrypt.hash).mockResolvedValueOnce(
    'new-hashed-password' as never,
  );

  const req = createRequest(
    {
      currentPassword: 'OldPassword@123',
      newPassword: 'NewPassword@123',
      confirmPassword: 'NewPassword@123',
    },
    { id: 1 },
  ) as never;

  const res = createResponse();

  await changePassword(req, res);

  expect(mockQuery).toHaveBeenCalledTimes(2);

  expect(res.json).toHaveBeenCalledWith({
    message: 'Password changed successfully.',
  });
});

test('should return 500 when password change fails', async () => {
  mockQuery.mockRejectedValueOnce(new Error('Database error'));

  const req = createRequest(
    {
      currentPassword: 'OldPassword@123',
      newPassword: 'NewPassword@123',
      confirmPassword: 'NewPassword@123',
    },
    { id: 1 },
  ) as never;

  const res = createResponse();

  await changePassword(req, res);

  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({
    error: 'Unable to change password.',
  });
});
