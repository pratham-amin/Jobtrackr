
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

import AddApplication from '../components/AddApplication';

const mockOnApplicationAdded = vi.fn();
const mockOnClose = vi.fn();

function renderAddApplication() {
  return render(
    <AddApplication
      onApplicationAdded={mockOnApplicationAdded}
      onClose={mockOnClose}
    />
  );
}

function mockSuccessResponse() {
  vi.mocked(fetch).mockResolvedValue({
    ok: true,
    status: 201,
    json: async () => ({
      message: 'Application added successfully',
    }),
  } as Response);
}

describe('AddApplication Component', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());

    mockOnApplicationAdded.mockClear();
    mockOnClose.mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should render the Add Application form', () => {
    renderAddApplication();

    expect(
      screen.getByRole('heading', { name: 'Add Application' })
    ).toBeInTheDocument();

    expect(screen.getByText('Company Name *')).toBeInTheDocument();
    expect(screen.getByText('Job Role *')).toBeInTheDocument();
    expect(screen.getByText('Application Status')).toBeInTheDocument();
    expect(screen.getByText('Application Date')).toBeInTheDocument();
    expect(screen.getByText('Job Posting URL')).toBeInTheDocument();
    expect(screen.getByText('Job Description')).toBeInTheDocument();
    expect(screen.getByText('Notes')).toBeInTheDocument();
  });

  it('should render all application status options', () => {
    renderAddApplication();

    const statusSelect = screen.getByRole('combobox');

    expect(statusSelect).toHaveValue('Applied');
    expect(screen.getByRole('option', { name: 'Applied' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Interview' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Offer' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Rejected' })).toBeInTheDocument();
  });

  it('should update company name input', async () => {
    const user = userEvent.setup();

    renderAddApplication();

    const companyInput = screen.getByPlaceholderText('e.g. Microsoft');

    await user.type(companyInput, 'Microsoft');

    expect(companyInput).toHaveValue('Microsoft');
  });

  it('should update job role input', async () => {
    const user = userEvent.setup();

    renderAddApplication();

    const roleInput = screen.getByPlaceholderText('e.g. Frontend Developer');

    await user.type(roleInput, 'Frontend Developer');

    expect(roleInput).toHaveValue('Frontend Developer');
  });

  it('should update application status', async () => {
    const user = userEvent.setup();

    renderAddApplication();

    const statusSelect = screen.getByRole('combobox');

    await user.selectOptions(statusSelect, 'Interview');

    expect(statusSelect).toHaveValue('Interview');
  });

  it('should update application date', async () => {
    const user = userEvent.setup();

    renderAddApplication();

    const dateInput = document.querySelector(
  'input[type="date"]'
) as HTMLInputElement;

    await user.type(dateInput, '2026-12-01');

    expect(dateInput).toHaveValue('2026-12-01');
  });

  it('should update job posting URL', async () => {
    const user = userEvent.setup();

    renderAddApplication();

    const urlInput = screen.getByPlaceholderText(
      'https://company.com/careers/job'
    );

    await user.type(urlInput, 'https://microsoft.com/careers');

    expect(urlInput).toHaveValue('https://microsoft.com/careers');
  });

  it('should update job description', async () => {
    const user = userEvent.setup();

    renderAddApplication();

    const descriptionInput = screen.getByPlaceholderText(
      'Add a brief job description...'
    );

    await user.type(descriptionInput, 'React and TypeScript developer role');

    expect(descriptionInput).toHaveValue(
      'React and TypeScript developer role'
    );
  });

  it('should update notes', async () => {
    const user = userEvent.setup();

    renderAddApplication();

    const notesInput = screen.getByPlaceholderText(
      'Recruiter details, interview preparation, follow-ups...'
    );

    await user.type(notesInput, 'Contact recruiter next week');

    expect(notesInput).toHaveValue('Contact recruiter next week');
  });

  it('should require company name and job role', () => {
    renderAddApplication();

    expect(
      screen.getByPlaceholderText('e.g. Microsoft')
    ).toBeRequired();

    expect(
      screen.getByPlaceholderText('e.g. Frontend Developer')
    ).toBeRequired();
  });

  it('should submit an application successfully', async () => {
    const user = userEvent.setup();

    mockSuccessResponse();

    renderAddApplication();

    await user.type(
      screen.getByPlaceholderText('e.g. Microsoft'),
      'Microsoft'
    );

    await user.type(
      screen.getByPlaceholderText('e.g. Frontend Developer'),
      'Frontend Developer'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save Application' })
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/applications'),
        expect.objectContaining({
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        })
      );
    });

    expect(mockOnApplicationAdded).toHaveBeenCalledTimes(1);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should submit all entered application details correctly', async () => {
    const user = userEvent.setup();

    mockSuccessResponse();

    renderAddApplication();

    await user.type(
      screen.getByPlaceholderText('e.g. Microsoft'),
      'Microsoft'
    );

    await user.type(
      screen.getByPlaceholderText('e.g. Frontend Developer'),
      'Frontend Developer'
    );

    await user.selectOptions(
      screen.getByRole('combobox'),
      'Interview'
    );

    await user.type(
  document.querySelector('input[type="date"]') as HTMLInputElement,
  '2026-12-01'
);

    await user.type(
      screen.getByPlaceholderText('https://company.com/careers/job'),
      'https://microsoft.com/careers'
    );

    await user.type(
      screen.getByPlaceholderText('Add a brief job description...'),
      'Frontend developer position'
    );

    await user.type(
      screen.getByPlaceholderText(
        'Recruiter details, interview preparation, follow-ups...'
      ),
      'Contact recruiter'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save Application' })
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });

    const requestOptions = vi.mocked(fetch).mock.calls[0][1];

    expect(JSON.parse(requestOptions?.body as string)).toEqual({
      company: 'Microsoft',
      role: 'Frontend Developer',
      status: 'Interview',
      application_date: '2026-12-01',
      job_url: 'https://microsoft.com/careers',
      description: 'Frontend developer position',
      notes: 'Contact recruiter',
    });
  });

  it('should send null for empty optional fields', async () => {
    const user = userEvent.setup();

    mockSuccessResponse();

    renderAddApplication();

    await user.type(
      screen.getByPlaceholderText('e.g. Microsoft'),
      'Google'
    );

    await user.type(
      screen.getByPlaceholderText('e.g. Frontend Developer'),
      'Software Engineer'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save Application' })
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });

    const requestOptions = vi.mocked(fetch).mock.calls[0][1];

    expect(JSON.parse(requestOptions?.body as string)).toEqual({
      company: 'Google',
      role: 'Software Engineer',
      status: 'Applied',
      application_date: null,
      job_url: null,
      description: null,
      notes: null,
    });
  });

  it('should dispatch applicationsUpdated event after successful submission', async () => {
    const user = userEvent.setup();

    mockSuccessResponse();

    const eventListener = vi.fn();

    window.addEventListener('applicationsUpdated', eventListener);

    renderAddApplication();

    await user.type(
      screen.getByPlaceholderText('e.g. Microsoft'),
      'Google'
    );

    await user.type(
      screen.getByPlaceholderText('e.g. Frontend Developer'),
      'Developer'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save Application' })
    );

    await waitFor(() => {
      expect(eventListener).toHaveBeenCalledTimes(1);
    });

    window.removeEventListener('applicationsUpdated', eventListener);
  });

  it('should display an API error when submission fails', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        error: 'Application already exists',
      }),
    } as Response);

    renderAddApplication();

    await user.type(
      screen.getByPlaceholderText('e.g. Microsoft'),
      'Microsoft'
    );

    await user.type(
      screen.getByPlaceholderText('e.g. Frontend Developer'),
      'Developer'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save Application' })
    );

    expect(
      await screen.findByText('Application already exists')
    ).toBeInTheDocument();

    expect(mockOnApplicationAdded).not.toHaveBeenCalled();
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it('should display the default error when API returns no error message', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({}),
    } as Response);

    renderAddApplication();

    await user.type(
      screen.getByPlaceholderText('e.g. Microsoft'),
      'Microsoft'
    );

    await user.type(
      screen.getByPlaceholderText('e.g. Frontend Developer'),
      'Developer'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save Application' })
    );

    expect(
      await screen.findByText('Unable to add application.')
    ).toBeInTheDocument();
  });

  it('should display a network error', async () => {
    const user = userEvent.setup();

    vi.mocked(fetch).mockRejectedValue(
      new Error('Network connection failed')
    );

    renderAddApplication();

    await user.type(
      screen.getByPlaceholderText('e.g. Microsoft'),
      'Microsoft'
    );

    await user.type(
      screen.getByPlaceholderText('e.g. Frontend Developer'),
      'Developer'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save Application' })
    );

    expect(
      await screen.findByText('Network connection failed')
    ).toBeInTheDocument();
  });

  it('should close the modal when the close icon is clicked', async () => {
    const user = userEvent.setup();

    renderAddApplication();

    await user.click(
      screen.getByRole('button', { name: '×' })
    );

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should close the modal when Cancel is clicked', async () => {
    const user = userEvent.setup();

    renderAddApplication();

    await user.click(
      screen.getByRole('button', { name: 'Cancel' })
    );

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should disable the submit button while saving', async () => {
    const user = userEvent.setup();

    let resolveFetch!: (value: Response) => void;

    vi.mocked(fetch).mockReturnValue(
      new Promise<Response>((resolve) => {
        resolveFetch = resolve;
      })
    );

    renderAddApplication();

    await user.type(
      screen.getByPlaceholderText('e.g. Microsoft'),
      'Microsoft'
    );

    await user.type(
      screen.getByPlaceholderText('e.g. Frontend Developer'),
      'Developer'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save Application' })
    );

    expect(
      screen.getByRole('button', { name: 'Saving...' })
    ).toBeDisabled();

    resolveFetch({
      ok: true,
      status: 201,
      json: async () => ({}),
    } as Response);

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });
});
