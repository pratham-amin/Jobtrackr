
import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import Profile from '../pages/Profile';

vi.mock('../config/api', () => ({
  default: 'http://localhost:5000',
}));

vi.mock('../utils/exportApplications', () => ({
  exportApplications: vi.fn(),
}));

import { exportApplications } from '../utils/exportApplications';

const mockUser = {
  id: 1,
  name: 'Pratham Amin',
  email: 'pratham@example.com',
  created_at: '2026-02-01T00:00:00.000Z',
  phone: '9876543210',
  skills: 'React, TypeScript',
  experience: 'One year',
  linkedin_url: 'https://linkedin.com/in/pratham',
  portfolio_url: 'https://portfolio.com',
};

const mockApplications = [
  {
    id: 1,
    company: 'Google',
    role: 'Software Engineer',
    status: 'Applied',
  },
];

function mockInitialFetch(
  user = mockUser,
  applications = mockApplications
) {
  vi.mocked(fetch)
    .mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ user }),
    } as Response)
    .mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => applications,
    } as Response);
}

function renderProfile() {
  return render(
    <MemoryRouter initialEntries={['/profile']}>
      <Routes>
        <Route path="/profile" element={<Profile />} />
        <Route path="/login" element={<h1>Login Page</h1>} />
        <Route path="/" element={<h1>Home Page</h1>} />
        <Route path="/dashboard" element={<h1>Dashboard Page</h1>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('Profile Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn());
    mockInitialFetch();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('should display loading message initially', () => {
    vi.mocked(fetch).mockReturnValue(new Promise(() => {}));

    renderProfile();

    expect(screen.getByText('Loading your profile...')).toBeInTheDocument();
  });

  it('should load and display user profile', async () => {
    renderProfile();

    expect(await screen.findByText('My Profile')).toBeInTheDocument();
    expect(screen.getAllByText('Pratham Amin').length).toBeGreaterThan(0);
    expect(screen.getAllByText('pratham@example.com')).toHaveLength(2);
  });

  it('should display user initials', async () => {
    renderProfile();

    expect(await screen.findByText('PA')).toBeInTheDocument();
  });

  it('should display member since date', async () => {
    renderProfile();

    expect(await screen.findByText('1 February 2026')).toBeInTheDocument();
  });

  it('should display professional details in input fields', async () => {
    renderProfile();

    expect(await screen.findByPlaceholderText('Enter your full name'))
      .toHaveValue('Pratham Amin');

    expect(screen.getByPlaceholderText('Enter your phone number'))
      .toHaveValue('9876543210');

    expect(screen.getByPlaceholderText('React, TypeScript, Node.js...'))
      .toHaveValue('React, TypeScript');

    expect(screen.getByPlaceholderText('Describe your experience...'))
      .toHaveValue('One year');
  });

  it('should display 100% profile completion when all fields are filled', async () => {
    renderProfile();

    expect(await screen.findByText('100%')).toBeInTheDocument();
  });

  it('should display 0% profile completion when all fields are empty', async () => {
    vi.mocked(fetch).mockReset();

    mockInitialFetch(
      {
        ...mockUser,
        name: '',
        phone: '',
        skills: '',
        experience: '',
        linkedin_url: '',
        portfolio_url: '',
      },
      mockApplications
    );

    renderProfile();

    expect(await screen.findByText('0%')).toBeInTheDocument();
  });

  it('should redirect to login when profile request returns 401', async () => {
    vi.mocked(fetch).mockReset();

    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({}),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [],
      } as Response);

    renderProfile();

    expect(await screen.findByText('Login Page')).toBeInTheDocument();
  });

  it('should display an error when profile loading fails', async () => {
    vi.mocked(fetch).mockReset();

    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: 'Server error' }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [],
      } as Response);

    renderProfile();

    expect(await screen.findByText('Server error')).toBeInTheDocument();
  });

  it('should update professional profile successfully', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ user: { ...mockUser, phone: '9999999999' } }),
    } as Response);

    renderProfile();

    const phoneInput = await screen.findByPlaceholderText('Enter your phone number');

    await user.clear(phoneInput);
    await user.type(phoneInput, '9999999999');

    await user.click(
      screen.getByRole('button', { name: 'Save Professional Details' })
    );

    expect(await screen.findByText(
      'Professional profile updated successfully.'
    )).toBeInTheDocument();

    const profileRequest = vi.mocked(fetch).mock.calls.find(
      ([url, options]) =>
        url === 'http://localhost:5000/auth/profile' &&
        options?.method === 'PUT'
    );

    expect(profileRequest).toBeDefined();

    expect(JSON.parse(profileRequest![1]!.body as string)).toMatchObject({
      name: 'Pratham Amin',
      phone: '9999999999',
    });
  });

  it('should display an error when profile update fails', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: 'Profile update failed' }),
    } as Response);

    renderProfile();

    await screen.findByText('My Profile');

    await user.click(
      screen.getByRole('button', { name: 'Save Professional Details' })
    );

    expect(await screen.findByText('Profile update failed'))
      .toBeInTheDocument();
  });

  it('should open settings menu', async () => {
    const user = userEvent.setup();
    renderProfile();

    await screen.findByText('My Profile');

    await user.click(screen.getByRole('button', { name: /Settings/ }));

    expect(screen.getByText('Account Settings')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Security/ }))
      .toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Notifications/ }))
      .toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Data & Export/ }))
      .toBeInTheDocument();
  });

  it('should close settings menu when clicking outside', async () => {
    const user = userEvent.setup();
    renderProfile();

    await screen.findByText('My Profile');

    await user.click(screen.getByRole('button', { name: /Settings/ }));

    expect(screen.getByText('Account Settings')).toBeInTheDocument();

    fireEvent.mouseDown(document.body);

    expect(screen.queryByText('Account Settings')).not.toBeInTheDocument();
  });

  it('should open security settings', async () => {
    const user = userEvent.setup();
    renderProfile();

    await screen.findByText('My Profile');

    await user.click(screen.getByRole('button', { name: /Settings/ }));
    await user.click(screen.getByRole('button', { name: /Security/ }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Security Settings')).toBeInTheDocument();
  });

  it('should close security settings using close button', async () => {
    const user = userEvent.setup();
    renderProfile();

    await screen.findByText('My Profile');

    await user.click(screen.getByRole('button', { name: /Settings/ }));
    await user.click(screen.getByRole('button', { name: /Security/ }));

    await user.click(
      screen.getByRole('button', { name: 'Close security settings' })
    );

    expect(screen.queryByText('Security Settings')).not.toBeInTheDocument();
  });

  it('should change password successfully', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ message: 'Password changed' }),
    } as Response);

    renderProfile();

    await screen.findByText('My Profile');

    await user.click(screen.getByRole('button', { name: /Settings/ }));
    await user.click(screen.getByRole('button', { name: /Security/ }));

    await user.type(
      screen.getByPlaceholderText('Enter current password'),
      'OldPassword123!'
    );

    await user.type(
      screen.getByPlaceholderText('Enter new password'),
      'NewPassword123!'
    );

    await user.type(
      screen.getByPlaceholderText('Enter confirm new password'),
      'NewPassword123!'
    );

    await user.click(screen.getByRole('button', { name: 'Update Password' }));

    expect(await screen.findByText('Password changed successfully!'))
      .toBeInTheDocument();

    const passwordRequest = vi.mocked(fetch).mock.calls.find(
      ([url]) => url === 'http://localhost:5000/auth/change-password'
    );

    expect(passwordRequest).toBeDefined();

    expect(JSON.parse(passwordRequest![1]!.body as string)).toEqual({
      currentPassword: 'OldPassword123!',
      newPassword: 'NewPassword123!',
      confirmPassword: 'NewPassword123!',
    });
  });

  it('should display an error when password change fails', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: 'Incorrect current password' }),
    } as Response);

    renderProfile();

    await screen.findByText('My Profile');

    await user.click(screen.getByRole('button', { name: /Settings/ }));
    await user.click(screen.getByRole('button', { name: /Security/ }));

    await user.type(
      screen.getByPlaceholderText('Enter current password'),
      'WrongPassword123!'
    );

    await user.type(
      screen.getByPlaceholderText('Enter new password'),
      'NewPassword123!'
    );

    await user.type(
      screen.getByPlaceholderText('Enter confirm new password'),
      'NewPassword123!'
    );

    await user.click(screen.getByRole('button', { name: 'Update Password' }));

    expect(await screen.findByText('Incorrect current password'))
      .toBeInTheDocument();
  });

  it('should open notification settings', async () => {
    const user = userEvent.setup();
    renderProfile();

    await screen.findByText('My Profile');

    await user.click(screen.getByRole('button', { name: /Settings/ }));
    await user.click(screen.getByRole('button', { name: /Notifications/ }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Notification Settings')).toBeInTheDocument();
  });

  it('should display default notification preferences', async () => {
    const user = userEvent.setup();
    renderProfile();

    await screen.findByText('My Profile');

    await user.click(screen.getByRole('button', { name: /Settings/ }));
    await user.click(screen.getByRole('button', { name: /Notifications/ }));

    const dialog = screen.getByRole('dialog');
    const checkboxes = within(dialog).getAllByRole('checkbox');

    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).toBeChecked();
    expect(checkboxes[2]).not.toBeChecked();
  });

  it('should update and persist notification preferences', async () => {
    const user = userEvent.setup();
    renderProfile();

    await screen.findByText('My Profile');

    await user.click(screen.getByRole('button', { name: /Settings/ }));
    await user.click(screen.getByRole('button', { name: /Notifications/ }));

    const dialog = screen.getByRole('dialog');
    const checkboxes = within(dialog).getAllByRole('checkbox');

    await user.click(checkboxes[0]);
    await user.click(checkboxes[2]);

    const savedSettings = JSON.parse(
      localStorage.getItem('jobtrackr_notification_settings')!
    );

    expect(savedSettings).toEqual({
      followUpReminders: false,
      applicationUpdates: true,
      emailNotifications: true,
    });
  });

  it('should close notification settings using Save Preferences', async () => {
    const user = userEvent.setup();
    renderProfile();

    await screen.findByText('My Profile');

    await user.click(screen.getByRole('button', { name: /Settings/ }));
    await user.click(screen.getByRole('button', { name: /Notifications/ }));

    await user.click(screen.getByRole('button', { name: 'Save Preferences' }));

    expect(screen.queryByText('Notification Settings')).not.toBeInTheDocument();
  });

  it('should load previously saved notification preferences', async () => {
    localStorage.setItem(
      'jobtrackr_notification_settings',
      JSON.stringify({
        followUpReminders: false,
        applicationUpdates: false,
        emailNotifications: true,
      })
    );

    renderProfile();

    await screen.findByText('My Profile');

    await userEvent.click(screen.getByRole('button', { name: /Settings/ }));
    await userEvent.click(screen.getByRole('button', { name: /Notifications/ }));

    const checkboxes = within(screen.getByRole('dialog'))
      .getAllByRole('checkbox');

    expect(checkboxes[0]).not.toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();
    expect(checkboxes[2]).toBeChecked();
  });

  it('should use default preferences when saved settings are invalid', async () => {
    localStorage.setItem('jobtrackr_notification_settings', 'invalid-json');

    renderProfile();

    await screen.findByText('My Profile');

    await userEvent.click(screen.getByRole('button', { name: /Settings/ }));
    await userEvent.click(screen.getByRole('button', { name: /Notifications/ }));

    const checkboxes = within(screen.getByRole('dialog'))
      .getAllByRole('checkbox');

    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).toBeChecked();
    expect(checkboxes[2]).not.toBeChecked();
  });

  it('should export application data', async () => {
    const user = userEvent.setup();
    renderProfile();

    await screen.findByText('My Profile');

    await user.click(screen.getByRole('button', { name: /Settings/ }));
    await user.click(screen.getByRole('button', { name: /Data & Export/ }));

    await waitFor(() => {
      expect(exportApplications).toHaveBeenCalledWith(mockApplications);
    });
  });

  it('should logout successfully', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({}),
    } as Response);

    renderProfile();

    await screen.findByText('My Profile');

    await user.click(screen.getByRole('button', { name: /Settings/ }));
    await user.click(screen.getByRole('button', { name: 'Logout' }));

    expect(await screen.findByText('Login Page')).toBeInTheDocument();

    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:5000/auth/logout',
      {
        method: 'POST',
        credentials: 'include',
      }
    );
  });

  it('should display an error when logout fails', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Unable to log out.' }),
    } as Response);

    renderProfile();

    await screen.findByText('My Profile');

    await user.click(screen.getByRole('button', { name: /Settings/ }));
    await user.click(screen.getByRole('button', { name: 'Logout' }));

    expect(await screen.findByText('Unable to log out.'))
      .toBeInTheDocument();
  });

  it('should navigate to dashboard using the Dashboard link', async () => {
    renderProfile();

    await screen.findByText('My Profile');

    await userEvent.click(screen.getByRole('link', { name: 'Dashboard' }));

    expect(await screen.findByText('Dashboard Page')).toBeInTheDocument();
  });

  it('should display Return home when profile is unavailable', async () => {
    vi.mocked(fetch).mockReset();

    vi.mocked(fetch)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [],
      } as Response);

    renderProfile();

    expect(await screen.findByText('Return home')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Return home' }));

    expect(await screen.findByText('Home Page')).toBeInTheDocument();
  });
});
