
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest';

import {
  render,
  screen,
  waitFor,
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';

// Mock JobCard
vi.mock('../components/JobCard', () => ({
  default: ({
    id,
    company,
    role,
    status,
    onDelete,
  }: any) => (
    <div data-testid={`job-card-${id}`}>
      <p>{company}</p>
      <p>{role}</p>
      <p>{status}</p>

      <button onClick={() => onDelete(id)}>
        Delete {company}
      </button>
    </div>
  ),
}));

// Mock AddApplication
vi.mock('../components/AddApplication', () => ({
  default: ({ onClose, onApplicationAdded }: any) => (
    <div data-testid="add-application-modal">
      <button onClick={onApplicationAdded}>
        Save Application
      </button>

      <button onClick={onClose}>
        Close Modal
      </button>
    </div>
  ),
}));

// Mock Analytics
vi.mock('../components/analytics', () => ({
  default: () => (
    <div data-testid="analytics">
      Analytics
    </div>
  ),
}));

// Mock CSV export
vi.mock('../utils/exportApplications', () => ({
  exportApplications: vi.fn(),
}));

import { exportApplications } from '../utils/exportApplications';

const sampleJobs = [
  {
    id: 1,
    company: 'Google',
    role: 'Frontend Developer',
    status: 'Applied',
    application_date: '2026-11-20',
    follow_up_date: '2026-11-27',
    follow_up_status: 'Pending',
    created_at: '2026-11-20T10:00:00Z',
    updated_at: '2026-11-20T10:00:00Z',
  },
  {
    id: 2,
    company: 'Microsoft',
    role: 'Software Engineer',
    status: 'Interview',
    application_date: '2026-11-25',
    follow_up_date: null,
    follow_up_status: null,
    created_at: '2026-11-25T10:00:00Z',
    updated_at: '2026-11-26T10:00:00Z',
  },
  {
    id: 3,
    company: 'Amazon',
    role: 'Backend Developer',
    status: 'Offer',
    application_date: '2026-11-28',
    follow_up_date: null,
    follow_up_status: null,
    created_at: '2026-11-28T10:00:00Z',
    updated_at: '2026-11-28T10:00:00Z',
  },
];

const sampleFollowUps = [
  {
    id: 1,
    company: 'Google',
    role: 'Frontend Developer',
    status: 'Applied',
    follow_up_date: '2026-11-27',
    follow_up_status: 'Pending',
  },
];

function jsonResponse(
  data: any,
  ok = true,
  status = 200
) {
  return {
    ok,
    status,
    json: vi.fn().mockResolvedValue(data),
  } as unknown as Response;
}

function setupFetch(
  applications = sampleJobs,
  followUps = sampleFollowUps
) {
  vi.mocked(fetch).mockImplementation(async (input) => {
    const url = String(input);

    if (url.includes('/applications/follow-ups/due')) {
      return jsonResponse(followUps);
    }

    if (
      url.endsWith('/applications') ||
      url.includes('/applications?')
    ) {
      return jsonResponse(applications);
    }

    return jsonResponse({});
  });
}

function renderDashboard() {
  return render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>
  );
}

describe('Dashboard Component', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    vi.mocked(exportApplications).mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should render the dashboard heading and description', async () => {
    setupFetch();

    renderDashboard();

    expect(
      screen.getByRole('heading', { name: 'Dashboard' })
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        'Track your job applications and career progress.'
      )
    ).toBeInTheDocument();

    expect(
      await screen.findByTestId('job-card-1')
    ).toBeInTheDocument();
  });

  it('should fetch and display job applications', async () => {
    setupFetch();

    renderDashboard();

    expect(
      await screen.findByTestId('job-card-1')
    ).toBeInTheDocument();

    expect(screen.getByTestId('job-card-2')).toBeInTheDocument();
    expect(screen.getByTestId('job-card-3')).toBeInTheDocument();

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/applications'),
      expect.objectContaining({
        credentials: 'include',
      })
    );
  });

  it('should display application statistics', async () => {
    setupFetch();

    renderDashboard();

    expect(
      await screen.findByTestId('analytics')
    ).toBeInTheDocument();

    expect(screen.getByText('Total Applications')).toBeInTheDocument();
    expect(screen.getByText('Interviews')).toBeInTheDocument();
    expect(screen.getByText('Offers')).toBeInTheDocument();
    expect(screen.getAllByText('Applied').length).toBeGreaterThan(0);

    expect(screen.getByText('3 jobs')).toBeInTheDocument();
  });

  it('should search applications by company name', async () => {
    const user = userEvent.setup();

    setupFetch();

    renderDashboard();

    await screen.findByTestId('job-card-1');

    await user.type(
      screen.getByPlaceholderText(
        'Search company or job role...'
      ),
      'Google'
    );

    expect(screen.getByTestId('job-card-1')).toBeInTheDocument();
    expect(screen.queryByTestId('job-card-2')).not.toBeInTheDocument();
    expect(screen.queryByTestId('job-card-3')).not.toBeInTheDocument();
  });

  it('should search applications by job role', async () => {
    const user = userEvent.setup();

    setupFetch();

    renderDashboard();

    await screen.findByTestId('job-card-1');

    await user.type(
      screen.getByPlaceholderText(
        'Search company or job role...'
      ),
      'Backend Developer'
    );

    expect(screen.getByTestId('job-card-3')).toBeInTheDocument();
    expect(screen.queryByTestId('job-card-1')).not.toBeInTheDocument();
    expect(screen.queryByTestId('job-card-2')).not.toBeInTheDocument();
  });

  it('should filter applications by status', async () => {
    const user = userEvent.setup();

    setupFetch();

    renderDashboard();

    await screen.findByTestId('job-card-1');

    const statusSelect = screen.getAllByRole('combobox')[0];

    await user.selectOptions(statusSelect, 'Interview');

    expect(screen.getByTestId('job-card-2')).toBeInTheDocument();
    expect(screen.queryByTestId('job-card-1')).not.toBeInTheDocument();
    expect(screen.queryByTestId('job-card-3')).not.toBeInTheDocument();
  });

  it('should clear the selected status filter', async () => {
    const user = userEvent.setup();

    setupFetch();

    renderDashboard();

    await screen.findByTestId('job-card-1');

    await user.selectOptions(
      screen.getAllByRole('combobox')[0],
      'Interview'
    );

    await user.click(
      screen.getByRole('button', { name: 'Clear filter' })
    );

    expect(screen.getByTestId('job-card-1')).toBeInTheDocument();
    expect(screen.getByTestId('job-card-2')).toBeInTheDocument();
    expect(screen.getByTestId('job-card-3')).toBeInTheDocument();
  });

  it('should display the no applications message when the list is empty', async () => {
    setupFetch([], []);

    renderDashboard();

    expect(
      await screen.findByText('No applications yet')
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Start organizing your job search/)
    ).toBeInTheDocument();
  });

  it('should display a message when no applications match the search', async () => {
    const user = userEvent.setup();

    setupFetch();

    renderDashboard();

    await screen.findByTestId('job-card-1');

    await user.type(
      screen.getByPlaceholderText(
        'Search company or job role...'
      ),
      'NonExistingCompany'
    );

    expect(
      screen.getByText('No matching applications')
    ).toBeInTheDocument();
  });

  it('should clear search filters when Clear Filters is clicked', async () => {
    const user = userEvent.setup();

    setupFetch();

    renderDashboard();

    await screen.findByTestId('job-card-1');

    await user.type(
      screen.getByPlaceholderText(
        'Search company or job role...'
      ),
      'UnknownCompany'
    );

    await user.click(
      screen.getByRole('button', { name: 'Clear Filters' })
    );

    expect(screen.getByTestId('job-card-1')).toBeInTheDocument();
    expect(screen.getByTestId('job-card-2')).toBeInTheDocument();
  });

  it('should open the Add Application modal', async () => {
    const user = userEvent.setup();

    setupFetch();

    renderDashboard();

    await screen.findByTestId('job-card-1');

    await user.click(
      screen.getByRole('button', { name: '+ Add Application' })
    );

    expect(
      screen.getByTestId('add-application-modal')
    ).toBeInTheDocument();
  });

  it('should close the Add Application modal', async () => {
    const user = userEvent.setup();

    setupFetch();

    renderDashboard();

    await screen.findByTestId('job-card-1');

    await user.click(
      screen.getByRole('button', { name: '+ Add Application' })
    );

    await user.click(
      screen.getByRole('button', { name: 'Close Modal' })
    );

    expect(
      screen.queryByTestId('add-application-modal')
    ).not.toBeInTheDocument();
  });

  it('should call the export function when Export CSV is clicked', async () => {
    const user = userEvent.setup();

    setupFetch();

    renderDashboard();

    await screen.findByTestId('job-card-1');

    await user.click(
      screen.getByRole('button', { name: /Export CSV/ })
    );

    expect(exportApplications).toHaveBeenCalledWith(sampleJobs);
  });

  it('should display follow-up reminders', async () => {
    setupFetch();

    renderDashboard();

    expect(
      await screen.findByText('Follow-up Reminders')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Follow-up due: 2026-11-27')
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Mark as Sent' })
    ).toBeInTheDocument();
  });

  it('should display the caught up message when there are no due follow-ups', async () => {
    setupFetch(sampleJobs, []);

    renderDashboard();

    expect(
      await screen.findByText("You're all caught up!")
    ).toBeInTheDocument();

    expect(
      screen.getByText('No follow-ups are due right now.')
    ).toBeInTheDocument();
  });

  it('should mark a follow-up as sent', async () => {
    const user = userEvent.setup();

    setupFetch();

    renderDashboard();

    await screen.findByText('Follow-up Reminders');

    await user.click(
      screen.getByRole('button', { name: 'Mark as Sent' })
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/applications/1/follow-up'),
        expect.objectContaining({
          method: 'PATCH',
          credentials: 'include',
        })
      );
    });

    expect(
      await screen.findByText('Follow-up marked as sent!')
    ).toBeInTheDocument();
  });

  it('should show the delete confirmation dialog', async () => {
    const user = userEvent.setup();

    setupFetch();

    renderDashboard();

    await screen.findByTestId('job-card-1');

    await user.click(
      screen.getByRole('button', { name: 'Delete Google' })
    );

    expect(
      screen.getByText('Delete Application?')
    ).toBeInTheDocument();

    expect(
      screen.getByText(/This action cannot be undone/)
    ).toBeInTheDocument();
  });

  it('should close the delete confirmation dialog when Cancel is clicked', async () => {
    const user = userEvent.setup();

    setupFetch();

    renderDashboard();

    await screen.findByTestId('job-card-1');

    await user.click(
      screen.getByRole('button', { name: 'Delete Google' })
    );

    await user.click(
      screen.getByRole('button', { name: 'Cancel' })
    );

    expect(
      screen.queryByText('Delete Application?')
    ).not.toBeInTheDocument();
  });

  it('should delete an application after confirmation', async () => {
    const user = userEvent.setup();

    setupFetch();

    renderDashboard();

    await screen.findByTestId('job-card-1');

    await user.click(
      screen.getByRole('button', { name: 'Delete Google' })
    );

    await user.click(
      screen.getByRole('button', { name: /^Delete$/ })
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/applications/1'),
        expect.objectContaining({
          method: 'DELETE',
          credentials: 'include',
        })
      );
    });

    expect(
      await screen.findByText('Application deleted successfully!')
    ).toBeInTheDocument();
  });

  it('should display the Recent Activity section', async () => {
    setupFetch();

    renderDashboard();

    expect(
      await screen.findByText('Recent Activity')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Your most recent applications.')
    ).toBeInTheDocument();
  });

  it('should display an error when applications cannot be fetched', async () => {
    vi.mocked(fetch).mockImplementation(async (input) => {
      const url = String(input);

      if (url.includes('/applications/follow-ups/due')) {
        return jsonResponse([]);
      }

      return jsonResponse(
        { error: 'Server error' },
        false,
        500
      );
    });

    renderDashboard();

    expect(
      await screen.findByText(
        'Unable to load your applications. Please try again.'
      )
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Try Again' })
    ).toBeInTheDocument();
  });

  it('should navigate to the AI Assistant page', async () => {
    setupFetch();

    renderDashboard();

    expect(
      screen.getByRole('link', { name: /AI Assistant/ })
    ).toHaveAttribute('href', '/ai-assistant');

    await screen.findByTestId('job-card-1');
  });
});
