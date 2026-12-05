
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import JobCard from '../components/JobCard';

const mockOnUpdate = vi.fn();
const mockOnDelete = vi.fn();

const defaultProps = {
  id: 1,
  company: 'Google',
  role: 'Software Engineer',
  status: 'Applied',
  application_date: '2026-12-01T00:00:00.000Z',
  job_url: 'https://example.com/job',
  description: 'Develop software applications',
  notes: 'Follow up next week',
  onUpdate: mockOnUpdate,
  onDelete: mockOnDelete,
};

function renderJobCard(props = {}) {
  return render(
    <MemoryRouter>
      <JobCard {...defaultProps} {...props} />
    </MemoryRouter>
  );
}

describe('JobCard Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockOnUpdate.mockResolvedValue(true);
  });

  it('should render company and role', () => {
    renderJobCard();

    expect(screen.getByText('Google')).toBeInTheDocument();
    expect(screen.getByText('Software Engineer')).toBeInTheDocument();
  });

  it('should display application status', () => {
    renderJobCard();

    expect(screen.getByText('Applied')).toBeInTheDocument();
  });

  it('should display the company initial', () => {
    renderJobCard();

    expect(screen.getByText('G')).toBeInTheDocument();
  });

  it('should render Edit and Delete buttons', () => {
    renderJobCard();

    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('should render View Details link with correct URL', () => {
    renderJobCard();

    expect(screen.getByRole('link', { name: 'View Details' }))
      .toHaveAttribute('href', '/applications/1');
  });

  it('should call onDelete with application id', async () => {
    const user = userEvent.setup();
    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(mockOnDelete).toHaveBeenCalledWith(1);
  });

  it('should enter edit mode when Edit is clicked', async () => {
    const user = userEvent.setup();
    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    expect(screen.getByText('Edit Application')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Company')).toHaveValue('Google');
    expect(screen.getByPlaceholderText('Job Role'))
      .toHaveValue('Software Engineer');
  });

  it('should display all status options in edit mode', async () => {
    const user = userEvent.setup();
    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    const statusSelect = screen.getByRole('combobox');

    expect(statusSelect).toHaveValue('Applied');
    expect(screen.getByRole('option', { name: 'Interview' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Offer' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Rejected' })).toBeInTheDocument();
  });

  it('should display existing application details in edit mode', async () => {
    const user = userEvent.setup();
    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    expect(document.querySelector('input[type="date"]'))
      .toHaveValue('2026-12-01');

    expect(screen.getByPlaceholderText('https://example.com/job'))
      .toHaveValue('https://example.com/job');

    expect(screen.getByDisplayValue('Develop software applications'))
      .toBeInTheDocument();

    expect(screen.getByDisplayValue('Follow up next week'))
      .toBeInTheDocument();
  });

  it('should update company name while editing', async () => {
    const user = userEvent.setup();
    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    const companyInput = screen.getByPlaceholderText('Company');

    await user.clear(companyInput);
    await user.type(companyInput, 'Microsoft');

    expect(companyInput).toHaveValue('Microsoft');
  });

  it('should update job role while editing', async () => {
    const user = userEvent.setup();
    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    const roleInput = screen.getByPlaceholderText('Job Role');

    await user.clear(roleInput);
    await user.type(roleInput, 'Frontend Developer');

    expect(roleInput).toHaveValue('Frontend Developer');
  });

  it('should update application date while editing', async () => {
    const user = userEvent.setup();
    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    const dateInput = document.querySelector(
      'input[type="date"]'
    ) as HTMLInputElement;

    await user.clear(dateInput);
    await user.type(dateInput, '2026-12-05');

    expect(dateInput).toHaveValue('2026-12-05');
  });

  it('should update status while editing', async () => {
    const user = userEvent.setup();
    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    await user.selectOptions(screen.getByRole('combobox'), 'Interview');

    expect(screen.getByRole('combobox')).toHaveValue('Interview');
  });

  it('should save updated application details', async () => {
    const user = userEvent.setup();
    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    const companyInput = screen.getByPlaceholderText('Company');
    const roleInput = screen.getByPlaceholderText('Job Role');

    await user.clear(companyInput);
    await user.type(companyInput, 'Microsoft');

    await user.clear(roleInput);
    await user.type(roleInput, 'Frontend Developer');

    await user.selectOptions(screen.getByRole('combobox'), 'Interview');

    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(mockOnUpdate).toHaveBeenCalledWith(1, {
        company: 'Microsoft',
        role: 'Frontend Developer',
        status: 'Interview',
        application_date: '2026-12-01',
        job_url: 'https://example.com/job',
        description: 'Develop software applications',
        notes: 'Follow up next week',
      });
    });
  });

  it('should trim company and role before saving', async () => {
    const user = userEvent.setup();
    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    const companyInput = screen.getByPlaceholderText('Company');
    const roleInput = screen.getByPlaceholderText('Job Role');

    await user.clear(companyInput);
    await user.type(companyInput, '  Microsoft  ');

    await user.clear(roleInput);
    await user.type(roleInput, '  Developer  ');

    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(mockOnUpdate).toHaveBeenCalledWith(
        1,
        expect.objectContaining({
          company: 'Microsoft',
          role: 'Developer',
        })
      );
    });
  });

  it('should show alert if company is empty', async () => {
    const user = userEvent.setup();
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    await user.clear(screen.getByPlaceholderText('Company'));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(alertSpy).toHaveBeenCalledWith('Company and role are required.');
    expect(mockOnUpdate).not.toHaveBeenCalled();

    alertSpy.mockRestore();
  });

  it('should show alert if role is empty', async () => {
    const user = userEvent.setup();
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    await user.clear(screen.getByPlaceholderText('Job Role'));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(alertSpy).toHaveBeenCalledWith('Company and role are required.');
    expect(mockOnUpdate).not.toHaveBeenCalled();

    alertSpy.mockRestore();
  });

  it('should close edit mode when Cancel is clicked', async () => {
    const user = userEvent.setup();
    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByText('Edit Application')).not.toBeInTheDocument();
    expect(screen.getByText('Software Engineer')).toBeInTheDocument();
  });

  it('should remain in edit mode if update fails', async () => {
    const user = userEvent.setup();
    mockOnUpdate.mockResolvedValue(false);

    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(mockOnUpdate).toHaveBeenCalled();
    });

    expect(screen.getByText('Edit Application')).toBeInTheDocument();
  });

  it('should exit edit mode after successful update', async () => {
    const user = userEvent.setup();
    mockOnUpdate.mockResolvedValue(true);

    renderJobCard();

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(screen.queryByText('Edit Application')).not.toBeInTheDocument();
    });
  });

  it('should handle null optional fields', async () => {
    const user = userEvent.setup();

    renderJobCard({
      application_date: null,
      job_url: null,
      description: null,
      notes: null,
    });

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    expect(document.querySelector('input[type="date"]'))
      .toHaveValue('');

    expect(screen.getByPlaceholderText('https://example.com/job'))
      .toHaveValue('');
  });

  it('should use fallback styling for unknown status', () => {
    renderJobCard({ status: 'In Progress' });

    expect(screen.getByText('In Progress')).toBeInTheDocument();
  });
});
