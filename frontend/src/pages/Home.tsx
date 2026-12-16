
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import API_URL from '../config/api';

type Application = {
  id: number;
  company: string;
  role: string;
  status: string;
  application_date?: string | null;
  created_at?: string;
  updated_at?: string;
};

type User = {
  id: number;
  name: string;
  email: string;
};

type Feature = {
  number: string;
  icon: string;
  title: string;
  description: string;
};

type SampleApplication = {
  company: string;
  initials: string;
  color: string;
  role: string;
  date: string;
  status: 'Interview' | 'Applied' | 'Offer';
  statusStyle: string;
};

const features: Feature[] = [
  {
    number: '01',
    icon: '✦',
    title: 'AI Resume Analyzer',
    description:
      'Analyse your resume against job descriptions, understand your match score, and identify areas that need improvement.',
  },
  {
    number: '02',
    icon: '✎',
    title: 'AI Resume Optimizer',
    description:
      'Improve your resume with tailored suggestions and create a stronger version aligned with your target role.',
  },
  {
    number: '03',
    icon: '⌘',
    title: 'Career Development Planner',
    description:
      'Discover skill gaps, identify areas to improve, and build a roadmap towards your career goals.',
  },
  {
    number: '04',
    icon: '◎',
    title: 'Interview Preparation',
    description:
      'Prepare with AI-generated interview questions, practical tips, and interactive mock interviews.',
  },
  {
    number: '05',
    icon: '▤',
    title: 'AI Cover Letter Generator',
    description:
      "Generate tailored cover letters that connect your experience and skills with the job you're applying for.",
  },
  {
    number: '06',
    icon: '↗',
    title: 'Smart Application Tracking',
    description:
      'Organise applications, monitor progress, manage follow-up reminders, and keep your job search on track.',
  },
  {
    number: '07',
    icon: '✉',
    title: 'AI Follow-up Email Assistant',
    description:
      'Create professional follow-up emails with different tones and keep track of your generated email history.',
  },
];

const sampleApplications: SampleApplication[] = [
  {
    company: 'Stripe',
    initials: 'S',
    color: 'bg-indigo-100 text-indigo-700',
    role: 'Frontend Developer',
    date: 'Oct 24, 2026',
    status: 'Interview',
    statusStyle: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  },
  {
    company: 'Notion',
    initials: 'N',
    color: 'bg-stone-100 text-stone-700',
    role: 'Software Engineer',
    date: 'Oct 22, 2026',
    status: 'Applied',
    statusStyle: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  },
  {
    company: 'Figma',
    initials: 'F',
    color: 'bg-rose-100 text-rose-700',
    role: 'UI Engineer',
    date: 'Oct 20, 2026',
    status: 'Offer',
    statusStyle: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  },
];

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4"
    >
      <path
        d="M4.167 10h11.666M10 4.167 15.833 10 10 15.833"
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4"
    >
      <path
        d="m4.5 10.5 3.5 3.5 7.5-8"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function getStatusStyle(status: string) {
  switch (status.toLowerCase()) {
    case 'interview':
      return 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300';

    case 'offer':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300';

    case 'rejected':
      return 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300';

    default:
      return 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300';
  }
}

function getInitials(company: string) {
  return company.trim().charAt(0).toUpperCase() || '?';
}

function formatApplicationDate(application: Application) {
  const dateValue =
    application.application_date || application.created_at;

  if (!dateValue) return 'Date unavailable';

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  return date.toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

type DashboardPreviewProps = {
  user: User | null;
  applications: Application[];
  loading: boolean;
};

function DashboardPreview({
  user,
  applications,
  loading,
}: DashboardPreviewProps) {
  const isLoggedIn = Boolean(user);

  const displayedApplications = isLoggedIn
    ? [...applications]
        .sort((a, b) => {
          const dateA = new Date(
            a.created_at || a.application_date || 0
          ).getTime();

          const dateB = new Date(
            b.created_at || b.application_date || 0
          ).getTime();

          return dateB - dateA;
        })
        .slice(0, 3)
    : [];

  const interviewCount = applications.filter(
    (application) =>
      application.status.toLowerCase() === 'interview'
  ).length;

  const offerCount = applications.filter(
    (application) =>
      application.status.toLowerCase() === 'offer'
  ).length;

  const stats = isLoggedIn
    ? [
        {
          label: 'Applications',
          value: applications.length,
          note: 'Total tracked',
        },
        {
          label: 'Interviews',
          value: interviewCount,
          note: 'In progress',
        },
        {
          label: 'Offers',
          value: offerCount,
          note: 'Great progress',
        },
      ]
    : [
        { label: 'Applications', value: 24, note: 'Total tracked' },
        { label: 'Interviews', value: 6, note: 'In progress' },
        { label: 'Offers', value: 2, note: 'Great progress' },
      ];

  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div
        aria-hidden="true"
        className="absolute -inset-4 -z-10 rounded-4xl bg-blue-100/60 blur-3xl"
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
              J
            </div>

            <div>
              <p className="mb-0 text-sm font-semibold text-slate-900 dark:text-white">
                Your workspace
              </p>
              <p className="mb-0 text-xs text-slate-500 dark:text-slate-400">
                Job search overview
              </p>
            </div>
          </div>

          {isLoggedIn ? (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              Personal data
            </span>
          ) : (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              Preview
            </span>
          )}
        </div>

        <div className="bg-slate-50/70 p-4 sm:p-6 dark:bg-slate-800">
          <div className="mb-5 flex items-end justify-between gap-2">
            <div>
              <p className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                YOUR JOB SEARCH
              </p>

              <h3 className="mb-0 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Application overview
              </h3>
            </div>

            <span className="text-xs text-slate-500 dark:text-slate-300">
              {isLoggedIn ? 'Your applications' : 'Sample data'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200/80 bg-white p-3 sm:p-4 dark:border-slate-700 dark:bg-slate-900"
              >
                <p className="mb-2 text-xs text-slate-500 dark:text-slate-300">
                  {stat.label}
                </p>

                <p className="mb-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {loading ? '—' : stat.value}
                </p>

                <p className="mb-0 text-[11px] text-slate-500 dark:text-slate-300">
                  {stat.note}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-700">
              <p className="mb-0 text-sm font-semibold text-slate-900 dark:text-white">
                Recent applications
              </p>

              {isLoggedIn && (
                <Link
                  to="/dashboard"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  View all
                </Link>
              )}
            </div>

            {loading ? (
              <div className="space-y-3 p-4">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="flex animate-pulse items-center gap-3"
                  >
                    <div className="h-9 w-9 rounded-lg bg-slate-200 dark:bg-slate-700" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-700" />
                      <div className="h-2 w-20 rounded bg-slate-200 dark:bg-slate-700" />
                    </div>
                  </div>
                ))}
              </div>
            ) : isLoggedIn ? (
              displayedApplications.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                  {displayedApplications.map((application) => (
                    <Link
                      key={application.id}
                      to={`/applications/${application.id}`}
                      className="flex items-center justify-between gap-2 px-4 py-3 transition hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-sm font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                          {getInitials(application.company)}
                        </div>

                        <div className="min-w-0">
                          <p className="mb-0 truncate text-sm font-semibold text-slate-800 dark:text-white">
                            {application.company}
                          </p>

                          <p className="mb-0 truncate text-xs text-slate-500 dark:text-slate-400">
                            {application.role}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <span
                          className={`rounded-full px-2 py-1 text-[10px] font-semibold ring-1 ring-inset ${getStatusStyle(application.status)}`}
                        >
                          {application.status}
                        </span>

                        <span className="hidden text-[10px] text-slate-400 sm:block">
                          {formatApplicationDate(application)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="px-4 py-8 text-center">
                  <p className="mb-1 text-sm font-semibold text-slate-800 dark:text-white">
                    No applications yet
                  </p>

                  <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                    Add your first job application to see it here.
                  </p>

                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    Add application <ArrowIcon />
                  </Link>
                </div>
              )
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-700">
                {sampleApplications.map((application) => (
                  <div
                    key={application.company}
                    className="flex items-center justify-between gap-2 px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${application.color}`}
                      >
                        {application.initials}
                      </div>

                      <div className="min-w-0">
                        <p className="mb-0 truncate text-sm font-semibold text-slate-800 dark:text-white">
                          {application.company}
                        </p>

                        <p className="mb-0 truncate text-xs text-slate-500 dark:text-slate-400">
                          {application.role}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span
                        className={`rounded-full px-2 py-1 text-[10px] font-semibold ring-1 ring-inset ${application.statusStyle}`}
                      >
                        {application.status}
                      </span>

                      <span className="hidden text-[10px] text-slate-400 sm:block">
                        {application.date}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/70 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
              <CheckIcon />
            </span>

            <p className="mb-0 text-xs leading-5 text-blue-900 dark:text-blue-300">
              One organised workspace for your entire job search.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [checkingSession, setCheckingSession] = useState(true);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const fetchApplications = useCallback(async () => {
    try {
      setApplicationsLoading(true);

      const response = await fetch(`${API_URL}/applications`, {
        method: 'GET',
        credentials: 'include',
      });

      if (response.status === 401) {
        setApplications([]);
        setUser(null);

        window.dispatchEvent(
          new CustomEvent('authStatusChanged', {
            detail: { user: null },
          })
        );

        return;
      }

      if (!response.ok) {
        throw new Error('Unable to load applications.');
      }

      const data: Application[] = await response.json();

      setApplications(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch applications:', error);
      setApplications([]);
    } finally {
      setApplicationsLoading(false);
    }
  }, []);

  // Receive authentication status from Navbar.
  useEffect(() => {
    const handleAuthStatusChanged = (event: Event) => {
      const customEvent = event as CustomEvent<{
        user: User | null;
      }>;

      const authenticatedUser = customEvent.detail?.user ?? null;

      setUser(authenticatedUser);
      setCheckingSession(false);

      if (authenticatedUser) {
        void fetchApplications();
      } else {
        setApplications([]);
        setApplicationsLoading(false);
      }
    };

    window.addEventListener(
      'authStatusChanged',
      handleAuthStatusChanged
    );

    return () => {
      window.removeEventListener(
        'authStatusChanged',
        handleAuthStatusChanged
      );
    };
  }, [fetchApplications]);

  // Refresh the workspace when applications are added, edited or deleted.
  useEffect(() => {
    const handleApplicationsUpdated = () => {
      if (user) {
        void fetchApplications();
      }
    };

    window.addEventListener(
      'applicationsUpdated',
      handleApplicationsUpdated
    );

    return () => {
      window.removeEventListener(
        'applicationsUpdated',
        handleApplicationsUpdated
      );
    };
  }, [user, fetchApplications]);

  // Close the mobile menu with Escape.
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    }

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Prevent background scrolling while the mobile sidebar is open.
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMobileMenuOpen]);

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const accountDestination = user ? '/dashboard' : '/register';

  return (
    <div className="min-h-screen overflow-hidden bg-white text-slate-800 dark:bg-slate-950 dark:text-white">
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/90">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-10"
        >
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
              J
            </span>

            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Job<span className="text-blue-600">Trackr</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <Link
              to="/ai-assistant"
              className="text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-500"
            >
              Features
            </Link>

            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-500"
            >
              How it works
            </a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {checkingSession ? (
              <span className="text-sm text-slate-500">
                Loading...
              </span>
            ) : user ? (
              <>
                <Link
                  to="/dashboard"
                  className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:bg-white dark:text-slate-900 dark:hover:bg-blue-200"
                >
                  Dashboard
                </Link>

                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  Profile
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
                >
                  Log in
                </Link>

                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Get started <ArrowIcon />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={isMobileMenuOpen}
            aria-controls="home-mobile-sidebar"
            onClick={() => setIsMobileMenuOpen(true)}
            className="rounded-lg border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-100 md:hidden dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
          >
            <Menu size={24} />
          </button>
        </nav>

        {isMobileMenuOpen && (
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeMobileMenu}
            className="fixed inset-0 z-70 cursor-default bg-black/50 md:hidden"
          />
        )}

        <aside
          id="home-mobile-sidebar"
          aria-label="Mobile navigation"
          aria-hidden={!isMobileMenuOpen}
          className={`fixed left-0 top-0 z-80 flex h-dvh w-72 max-w-[85vw] flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${
            isMobileMenuOpen
              ? 'visible translate-x-0'
              : 'invisible -translate-x-full'
          } dark:bg-slate-900`}
        >
          <div className="flex items-center justify-between border-b border-slate-200 bg-blue-600 p-5 dark:border-slate-700 dark:bg-blue-200">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20 text-lg font-bold text-white dark:text-slate-900">
                J
              </span>

              <span className="text-xl font-bold text-white dark:text-slate-900">
                JobTrackr
              </span>
            </div>

            <button
              type="button"
              aria-label="Close sidebar"
              onClick={closeMobileMenu}
              className="rounded-lg p-2 text-white transition hover:bg-white/20 dark:text-slate-900 dark:hover:bg-slate-900/10"
            >
              <X size={22} />
            </button>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Navigation
            </p>

            <Link
              to="/ai-assistant"
              onClick={closeMobileMenu}
              className="flex items-center rounded-xl px-4 py-3 font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Features
            </Link>

            <a
              href="#how-it-works"
              onClick={closeMobileMenu}
              className="flex items-center rounded-xl px-4 py-3 font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              How it works
            </a>

            <div className="my-4 border-t border-slate-200 dark:border-slate-700" />

            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {user ? 'Your Account' : 'Get Started'}
            </p>

            {checkingSession ? (
              <p className="px-4 py-3 text-sm text-slate-500">
                Loading...
              </p>
            ) : user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={closeMobileMenu}
                  className="flex items-center rounded-xl px-4 py-3 font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Dashboard
                </Link>

                <Link
                  to="/profile"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  Profile
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="flex items-center rounded-xl px-4 py-3 font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Log in
                </Link>

                <Link
                  to="/register"
                  onClick={closeMobileMenu}
                  className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700"
                >
                  Get started <ArrowIcon />
                </Link>
              </>
            )}
          </div>

          <div className="border-t border-slate-200 p-5 dark:border-slate-700">
            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
              JobTrackr · Manage your career journey
            </p>
          </div>
        </aside>
      </header>

      <main>
        <section className="relative isolate">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(219,234,254,0.65),transparent_55%)]"
          />

          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-24">
            <div className="max-w-2xl">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1.5 text-sm font-medium text-blue-700">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                A smarter way to manage your job search
              </div>

              <h1 className="mb-6 text-4xl font-bold leading-[1.12] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl dark:text-white">
                Your career journey.
                <span className="mt-2 block text-blue-600">
                  Powered by AI.
                </span>
              </h1>

              <p className="mb-8 max-w-xl text-base leading-8 text-slate-600 sm:text-lg dark:text-slate-400">
                Track every job application, optimise your resume, prepare for
                interviews, and discover your next career move with intelligent
                AI-powered tools — all in one place.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  to={accountDestination}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
                >
                  {user ? 'Open your dashboard' : 'Get started for free'}
                  <ArrowIcon />
                </Link>

                <Link
                  to="/ai-assistant"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Explore features
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm text-slate-500 dark:text-slate-400">
                {[
                  'Simple to use',
                  'Organised tracking',
                  'Built for your goals',
                ].map((item) => (
                  <span key={item} className="inline-flex items-center gap-2">
                    <span className="text-emerald-600">
                      <CheckIcon />
                    </span>
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <DashboardPreview
              user={user}
              applications={applications}
              loading={applicationsLoading}
            />
          </div>
        </section>

        <section
          id="features"
          className="border-t border-slate-100 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-blue-600">
                Your complete career toolkit
              </p>

              <h2 className="mb-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                Everything you need to move your career forward.
              </h2>

              <p className="mb-0 text-base leading-7 text-slate-600 dark:text-slate-400">
                From building a stronger resume to preparing for interviews,
                JobTrackr brings intelligent career tools and application
                management together in one workspace.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <article
                  key={feature.number}
                  className="group rounded-2xl border border-slate-200/80 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-900/5 sm:p-8 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-blue-500 dark:hover:shadow-slate-950/20"
                >
                  <div className="mb-7 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl font-medium text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                      {feature.icon}
                    </div>

                    <span className="text-sm font-semibold tracking-widest text-slate-300">
                      {feature.number}
                    </span>
                  </div>

                  <h3 className="mb-3 text-lg font-bold text-slate-900 dark:text-white">
                    {feature.title}
                  </h3>

                  <p className="mb-0 text-sm leading-7 text-slate-600 dark:text-slate-400">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="bg-white dark:bg-slate-950"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-20 lg:px-10">
            <div>
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-blue-600">
                Your workflow, simplified
              </p>

              <h2 className="mb-5 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                A clearer path from application to offer.
              </h2>

              <p className="mb-8 max-w-lg leading-7 text-slate-600 dark:text-slate-400">
                Every opportunity deserves attention. Keep the details
                together so you can focus on your next step.
              </p>

              <Link
                to={accountDestination}
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Start organising your search <ArrowIcon />
              </Link>
            </div>

            <div className="space-y-4">
              {[
                {
                  step: '01',
                  title: 'Build a stronger profile',
                  description:
                    'Analyse and optimise your resume, identify skill gaps, and generate tailored cover letters with AI.',
                },
                {
                  step: '02',
                  title: 'Track every opportunity',
                  description:
                    'Manage job applications, monitor progress, organise interviews, and stay on top of follow-up reminders.',
                },
                {
                  step: '03',
                  title: 'Prepare for your next move',
                  description:
                    'Practise mock interviews, explore career development plans, and create professional follow-up emails.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="flex gap-4 rounded-2xl border border-slate-200 p-5 transition hover:border-blue-200 hover:bg-blue-50/30 sm:p-6 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-500 dark:hover:bg-blue-950/20"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-700">
                    {item.step}
                  </span>

                  <div>
                    <h3 className="mb-1 text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>

                    <p className="mb-0 text-sm leading-6 text-slate-600 dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 pb-20 sm:px-8 sm:pb-24 lg:px-10">
          <div className="mx-auto max-w-7xl rounded-3xl bg-slate-950 px-6 py-14 text-center sm:px-12 sm:py-16 dark:bg-slate-900">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-blue-300">
              Take control of your job search
            </p>

            <h2 className="mx-auto mb-4 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Make every opportunity count.
            </h2>

            <p className="mx-auto mb-8 max-w-xl leading-7 text-slate-300">
              Bring your applications together and make your next career move
              with clarity.
            </p>

            <Link
              to={accountDestination}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-blue-50 dark:hover:bg-blue-200"
            >
              {user ? 'Go to Dashboard' : 'Get Started'} <ArrowIcon />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-7 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
          <Link to="/" className="flex w-fit items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">
              J
            </span>

            <span className="font-bold tracking-tight text-slate-900 dark:text-white">
              Job<span className="text-blue-600">Trackr</span>
            </span>
          </Link>

          <p className="mb-0 text-sm text-slate-500 dark:text-slate-400">
            Stay organised. Keep moving forward.
          </p>

          <p className="mb-0 text-sm text-slate-400 dark:text-slate-400">
            © {new Date().getFullYear()} JobTrackr
          </p>
        </div>
      </footer>
    </div>
  );
}
