
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest';

import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Register from './../pages/Register';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('react-router-dom')>();

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('Register Component', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    mockNavigate.mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  function renderRegister() {
    return render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );
  }

  async function fillRegistrationForm(
    user: ReturnType<typeof userEvent.setup>,
    password = 'Password123!'
  ) {
    await user.type(screen.getByLabelText('Full name'), 'John Doe');
    await user.type(screen.getByLabelText('Email address'), 'john@example.com');
    await user.type(screen.getByLabelText('Password'), password);
    await user.type(
      screen.getByLabelText('Confirm password'),
      password
    );
  }

  it('should render the registration page correctly', () => {
    renderRegister();

    expect(screen.getByText('JobTrackr')).toBeInTheDocument();
    expect(screen.getByText('Create your account')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Create Account' })
    ).toBeInTheDocument();
  });

  it('should render all registration fields', () => {
    renderRegister();

    expect(screen.getByLabelText('Full name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email address')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm password')).toBeInTheDocument();
  });

  it('should mark registration fields as required', () => {
    renderRegister();

    expect(screen.getByLabelText('Full name')).toBeRequired();
    expect(screen.getByLabelText('Email address')).toBeRequired();
    expect(screen.getByLabelText('Password')).toBeRequired();
    expect(screen.getByLabelText('Confirm password')).toBeRequired();
  });

  it('should only allow valid characters in the name field', async () => {
    const user = userEvent.setup();

    renderRegister();

    const nameInput = screen.getByLabelText('Full name');

    await user.type(nameInput, 'John123@');

    expect(nameInput).toHaveValue('John');
  });

  it('should reject a weak password', async () => {
    const user = userEvent.setup();

    renderRegister();

    await fillRegistrationForm(user, 'password');

    await user.click(
      screen.getByRole('button', { name: 'Create Account' })
    );

    expect(
      await screen.findByText(
        'Password must be 8–64 characters and include uppercase, lowercase, a number and a special character.'
      )
    ).toBeInTheDocument();

    expect(fetch).not.toHaveBeenCalled();
  });

  it('should reject passwords that do not match', async () => {
    const user = userEvent.setup();

    renderRegister();

    await user.type(screen.getByLabelText('Full name'), 'John Doe');
    await user.type(
      screen.getByLabelText('Email address'),
      'john@example.com'
    );
    await user.type(
      screen.getByLabelText('Password'),
      'Password123!'
    );
    await user.type(
      screen.getByLabelText('Confirm password'),
      'Different123!'
    );

    await user.click(
      screen.getByRole('button', { name: 'Create Account' })
    );

    expect(
      await screen.findByText('Passwords do not match.')
    ).toBeInTheDocument();

    expect(fetch).not.toHaveBeenCalled();
  });

  it('should register successfully and switch to OTP mode', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ message: 'OTP sent' }),
    } as Response);

    renderRegister();

    await fillRegistrationForm(user);

    await user.click(
      screen.getByRole('button', { name: 'Create Account' })
    );

    expect(
      await screen.findByText('Verify your email address')
    ).toBeInTheDocument();

    expect(
      screen.getByText('A verification code has been sent to your email.')
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Verification code')).toBeInTheDocument();

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/register'),
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'John Doe',
          email: 'john@example.com',
          password: 'Password123!',
        }),
      })
    );
  });

  it('should display an error when registration fails', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'Email already exists.' }),
    } as Response);

    renderRegister();

    await fillRegistrationForm(user);

    await user.click(
      screen.getByRole('button', { name: 'Create Account' })
    );

    expect(
      await screen.findByText('Email already exists.')
    ).toBeInTheDocument();
  });

  it('should accept only numeric OTP characters', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({}),
    } as Response);

    renderRegister();

    await fillRegistrationForm(user);

    await user.click(
      screen.getByRole('button', { name: 'Create Account' })
    );

    const otpInput = await screen.findByLabelText('Verification code');

    await user.type(otpInput, '12ab34cd');

    expect(otpInput).toHaveValue('1234');
  });


it('should verify OTP and navigate to dashboard', async () => {
  const user = userEvent.setup();

  vi.mocked(fetch)
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({}),
    } as Response)
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Verified' }),
    } as Response);

  renderRegister();

  await fillRegistrationForm(user);

  await user.click(
    screen.getByRole('button', { name: 'Create Account' })
  );

  const otpInput = await screen.findByLabelText('Verification code');

  await user.type(otpInput, '123456');

  await user.click(
    screen.getByRole('button', { name: 'Verify Email' })
  );

  expect(
    await screen.findByText(
      'Email verified successfully! Redirecting to login...'
    )
  ).toBeInTheDocument();

  await waitFor(
    () => {
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    },
    { timeout: 3000 }
  );
});


  it('should display an error when OTP verification fails', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Invalid OTP.' }),
      } as Response);

    renderRegister();

    await fillRegistrationForm(user);

    await user.click(
      screen.getByRole('button', { name: 'Create Account' })
    );

    const otpInput = await screen.findByLabelText('Verification code');

    await user.type(otpInput, '123456');

    await user.click(
      screen.getByRole('button', { name: 'Verify Email' })
    );

    expect(
      await screen.findByText('Invalid OTP.')
    ).toBeInTheDocument();
  });

  it('should resend OTP and clear the existing OTP value', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      } as Response);

    renderRegister();

    await fillRegistrationForm(user);

    await user.click(
      screen.getByRole('button', { name: 'Create Account' })
    );

    const otpInput = await screen.findByLabelText('Verification code');

    await user.type(otpInput, '123456');

    await user.click(
      screen.getByRole('button', { name: 'Resend OTP' })
    );

    await waitFor(() => {
      expect(otpInput).toHaveValue('');
    });

    expect(
      screen.getByText(
        'A new verification code has been sent to your email.'
      )
    ).toBeInTheDocument();

    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringContaining('/auth/resend-otp'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          email: 'john@example.com',
        }),
      })
    );
  });

  it('should display an error when resending OTP fails', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Please wait before requesting another OTP.' }),
      } as Response);

    renderRegister();

    await fillRegistrationForm(user);

    await user.click(
      screen.getByRole('button', { name: 'Create Account' })
    );

    await screen.findByLabelText('Verification code');

    await user.click(
      screen.getByRole('button', { name: 'Resend OTP' })
    );

    expect(
      await screen.findByText(
        'Please wait before requesting another OTP.'
      )
    ).toBeInTheDocument();
  });

  it('should display the login link', () => {
    renderRegister();

    expect(
      screen.getByRole('link', { name: 'Sign in' })
    ).toHaveAttribute('href', '/login');
  });
});
