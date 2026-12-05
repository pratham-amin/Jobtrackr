
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import AIAssistant from '../pages/AIAssistant';

function renderAIAssistant() {
  return render(
    <MemoryRouter initialEntries={['/ai-assistant']}>
      <AIAssistant />
    </MemoryRouter>
  );
}

describe('AIAssistant Component', () => {
  it('should render the AI career assistant heading', () => {
    renderAIAssistant();

    expect(
      screen.getByRole('heading', {
        name: /your career journey/i,
      })
    ).toBeInTheDocument();
  });

  it('should display the JobTrackr Intelligence label', () => {
    renderAIAssistant();

    expect(
      screen.getByText(/jobtrackr intelligence/i)
    ).toBeInTheDocument();
  });

  it('should display the AI Career Toolkit heading', () => {
    renderAIAssistant();

    expect(
      screen.getByRole('heading', { name: 'AI Career Toolkit' })
    ).toBeInTheDocument();
  });

  it('should display the toolkit description', () => {
    renderAIAssistant();

    expect(
      screen.getByText(
        /everything you need to improve your job search in one place/i
      )
    ).toBeInTheDocument();
  });

  it('should display all five AI tools', () => {
    renderAIAssistant();

    const expectedTools = [
      'AI Cover Letter Generator',
      'AI Resume Analyzer',
      'AI Career Development Planner',
      'AI Interview Preparation',
      'AI Follow-up Assistant',
    ];

    expectedTools.forEach((tool) => {
      expect(
        screen.getByRole('heading', { name: tool })
      ).toBeInTheDocument();
    });
  });

  it('should display descriptions for all five AI tools', () => {
    renderAIAssistant();

    expect(
      screen.getByText(/create personalised, professional cover letters/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/analyse your resume, identify weaknesses/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/build personalised career roadmaps/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/practise interview questions/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/generate personalised, professional follow-up emails/i)
    ).toBeInTheDocument();
  });

  it('should render five feature cards', () => {
    renderAIAssistant();

    expect(
      screen.getAllByRole('article')
    ).toHaveLength(5);
  });

  it('should display an Open Tool link for every feature', () => {
    renderAIAssistant();

    expect(
      screen.getAllByRole('link', { name: /open tool/i })
    ).toHaveLength(5);
  });

  it('should navigate to the cover letter generator', () => {
    renderAIAssistant();

    const card = screen
      .getByRole('heading', { name: 'AI Cover Letter Generator' })
      .closest('article');

    expect(card).not.toBeNull();

    expect(
      within(card as HTMLElement).getByRole('link', { name: /open tool/i })
    ).toHaveAttribute('href', '/cover-letter');
  });

  it('should navigate to the resume analyzer', () => {
    renderAIAssistant();

    const card = screen
      .getByRole('heading', { name: 'AI Resume Analyzer' })
      .closest('article');

    expect(card).not.toBeNull();

    expect(
      within(card as HTMLElement).getByRole('link', { name: /open tool/i })
    ).toHaveAttribute('href', '/resume-analyzer');
  });

  it('should navigate to career development planner', () => {
    renderAIAssistant();

    const card = screen
      .getByRole('heading', { name: 'AI Career Development Planner' })
      .closest('article');

    expect(card).not.toBeNull();

    expect(
      within(card as HTMLElement).getByRole('link', { name: /open tool/i })
    ).toHaveAttribute('href', '/career-development');
  });

  it('should navigate to interview preparation', () => {
    renderAIAssistant();

    const card = screen
      .getByRole('heading', { name: 'AI Interview Preparation' })
      .closest('article');

    expect(card).not.toBeNull();

    expect(
      within(card as HTMLElement).getByRole('link', { name: /open tool/i })
    ).toHaveAttribute('href', '/interview-preparation');
  });

  it('should navigate to follow-up assistant', () => {
    renderAIAssistant();

    const card = screen
      .getByRole('heading', { name: 'AI Follow-up Assistant' })
      .closest('article');

    expect(card).not.toBeNull();

    expect(
      within(card as HTMLElement).getByRole('link', { name: /open tool/i })
    ).toHaveAttribute('href', '/follow-up-assistant');
  });

  it('should display the Back to Dashboard link', () => {
    renderAIAssistant();

    expect(
      screen.getByRole('link', { name: /back to dashboard/i })
    ).toHaveAttribute('href', '/dashboard');
  });

  it('should display the bottom information section', () => {
    renderAIAssistant();

    expect(
      screen.getByRole('heading', {
        name: /your next opportunity starts here/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText(/approach your job search with confidence/i)
    ).toBeInTheDocument();
  });

  it('should display all five feature categories', () => {
    renderAIAssistant();

    const categories = [
      'COVER LETTERS',
      'RESUME',
      'CAREER DEVELOPMENT AND PLANNING',
      'INTERVIEWS',
      'EMAIL PERSONALIZATION',
    ];

    categories.forEach((category) => {
      expect(screen.getByText(category)).toBeInTheDocument();
    });
  });

  it('should not display Coming Soon buttons because all tools are available', () => {
    renderAIAssistant();

    expect(
      screen.queryByRole('button', { name: /coming soon/i })
    ).not.toBeInTheDocument();
  });
});
