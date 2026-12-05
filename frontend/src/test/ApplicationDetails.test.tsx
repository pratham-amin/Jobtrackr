
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import ApplicationDetails from '../pages/ApplicationDetails';

vi.mock('../config/api', () => ({
  default: 'http://localhost:5000',
}));

const mockApplication = {
  id: 1,
  company: 'Google',
  role: 'Software Engineer',
  status: 'Interview',
  application_date: '2026-12-01T00:00:00.000Z',
  job_url: 'https://example.com/job',
  description: 'Develop software applications',
  notes: 'Prepare for technical interview',
  created_at: '2026-11-20T10:00:00.000Z',
  updated_at: '2026-12-02T12:00:00.000Z',
};

function renderApplicationDetails(id = '1') {
  return render(
    <MemoryRouter initialEntries={[`/applications/${id}`]}>
      <Routes>
        <Route
          path="/applications/:id"
          element={<ApplicationDetails />}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('ApplicationDetails Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should display loading message initially', () => {
    vi.mocked(fetch).mockReturnValue(new Promise(() => {}));

    renderApplicationDetails();

    expect(screen.getByText('Loading application...')).toBeInTheDocument();
  });

  it('should fetch application details using the correct id', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockApplication,
    } as Response);

    renderApplicationDetails('1');

    expect(
      await screen.findByText('Software Engineer')
    ).toBeInTheDocument();

    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:5000/applications/1',
      { credentials: 'include' }
    );
  });

  it('should display company, role and status', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockApplication,
    } as Response);

    renderApplicationDetails();

    expect(await screen.findByText('Software Engineer')).toBeInTheDocument();
    expect(screen.getByText('Google')).toBeInTheDocument();
    expect(screen.getByText('Interview')).toBeInTheDocument();
  });

  it('should display application date in DD-MM-YYYY format', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockApplication,
    } as Response);

    renderApplicationDetails();

    expect(await screen.findByText('01-12-2026')).toBeInTheDocument();
  });

  it('should display job posting URL as a clickable link', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockApplication,
    } as Response);

    renderApplicationDetails();

    const link = await screen.findByRole('link', {
      name: 'https://example.com/job',
    });

    expect(link).toHaveAttribute('href', 'https://example.com/job');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('should display description and notes', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockApplication,
    } as Response);

    renderApplicationDetails();

    expect(
      await screen.findByText('Develop software applications')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Prepare for technical interview')
    ).toBeInTheDocument();
  });

  it('should display created and updated dates', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockApplication,
    } as Response);

    renderApplicationDetails();

    expect(
  await screen.findByText('2026-11-20T10:00:00.000Z')
).toBeInTheDocument();

expect(
  screen.getByText('2026-12-02T12:00:00.000Z')
).toBeInTheDocument();
  });

  it('should display Not provided for null optional fields', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        ...mockApplication,
        application_date: null,
        job_url: null,
        description: null,
        notes: null,
      }),
    } as Response);

    renderApplicationDetails();

    expect(await screen.findByText('Software Engineer')).toBeInTheDocument();

    expect(screen.getAllByText('Not provided')).toHaveLength(4);
  });

  it('should display error when application is not found', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({}),
    } as Response);

    renderApplicationDetails();

    expect(
      await screen.findByText('Unable to load application details.')
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: 'Back to Dashboard' })
    ).toHaveAttribute('href', '/dashboard');
  });

  it('should display error when fetch fails', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    vi.mocked(fetch).mockRejectedValue(new Error('Network error'));

    renderApplicationDetails();

    expect(
      await screen.findByText('Unable to load application details.')
    ).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  it('should redirect to login when response status is 401', async () => {
    const locationSpy = vi
      .spyOn(window, 'location', 'get');

    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({}),
    } as Response);

    renderApplicationDetails();

    await vi.waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });

    expect(locationSpy).toHaveBeenCalled();
    locationSpy.mockRestore();
  });

  it('should render Back to Dashboard link when application is loaded', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockApplication,
    } as Response);

    renderApplicationDetails();

    const backLink = await screen.findByRole('link', {
      name: /Back to Dashboard/,
    });

    expect(backLink).toHaveAttribute('href', '/dashboard');
  });

  it('should show Not provided when application date is empty', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        ...mockApplication,
        application_date: '',
      }),
    } as Response);

    renderApplicationDetails();

    expect(await screen.findByText('Software Engineer')).toBeInTheDocument();
    expect(screen.getAllByText('Not provided').length).toBeGreaterThan(0);
  });
});
