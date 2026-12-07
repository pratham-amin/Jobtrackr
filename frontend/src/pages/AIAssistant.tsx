
import { Link } from "react-router-dom";

const features = [
  {
    title: "AI Cover Letter Generator",
    description:
      "Create personalised, professional cover letters tailored to your target role and company.",
    icon: "✍️",
    category: "COVER LETTERS",
    path: "/cover-letter",
    available: true,
    accent: "from-violet-500 to-indigo-500",
  },
  {
    title: "AI Resume Analyzer",
    description:
      "Analyse your resume, identify weaknesses and discover opportunities to improve it.",
    icon: "📄",
    category: "RESUME",
    path: "/resume-analyzer",
    available: true,
    accent: "from-blue-500 to-cyan-500",
  },
  {
    title: "AI Career Development Planner",
    description:
      "Build personalised career roadmaps, identify skill gaps and track your professional growth with AI-powered guidance.",
    icon: "🚀",
    category: "CAREER DEVELOPMENT AND PLANNING",
    path: "/career-development",
    available: true,
    accent: "from-emerald-500 to-teal-500",
  },
  {
    title: "AI Interview Preparation",
    description:
      "Practise interview questions and prepare stronger answers for your next opportunity.",
    icon: "💬",
    category: "INTERVIEWS",
    path: "/interview-preparation",
    available: true,
    accent: "from-orange-500 to-pink-500",
  },
  {
    title: "AI Follow-up Assistant",
    description:
      "Generate personalised, professional follow-up emails for job applications and interviews. Review, edit and send them with AI assistance.",
    icon: "📧",
    category: "EMAIL PERSONALIZATION",
    path: "/follow-up-assistant",
    available: true,
    accent: "from-pink-500 to-rose-500",
  },
];

export default function AIAssistant() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-gray-50 px-3 py-5 text-gray-900 dark:bg-gray-950 dark:text-white sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-6xl">
        {/* Back to Dashboard */}
        <div className="mb-5 flex items-center justify-start sm:mb-8">
          <Link
            to="/dashboard"
            className="inline-flex w-full items-center justify-center rounded-lg bg-slate-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 sm:w-auto sm:px-5 dark:bg-slate-800 dark:hover:bg-slate-700"
          >
            ← Back to Dashboard
          </Link>
        </div>

        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-2xl bg-linear-to-br from-violet-700 via-indigo-700 to-blue-700 px-5 py-9 text-white shadow-xl shadow-indigo-500/10 sm:rounded-3xl sm:px-12 sm:py-16">
          {/* Decorative Background Elements */}
          <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-blue-300/20 blur-3xl" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium backdrop-blur sm:px-4 sm:text-sm">
              ✦ JOBTRACKR INTELLIGENCE
            </span>

            <h1 className="mt-6 text-3xl font-bold leading-tight sm:mt-7 sm:text-5xl">
              Your career journey,
              <br />
              powered by AI.
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-6 text-indigo-100 sm:mt-5 sm:text-lg sm:leading-7">
              Meet your personal AI career assistant. Create better
              applications, strengthen your resume and prepare to land your
              next opportunity.
            </p>

            <div className="mt-6 flex flex-wrap gap-2 text-xs sm:mt-8 sm:gap-3 sm:text-sm">
              <span className="rounded-full bg-white/15 px-3 py-2 sm:px-4">
                ✨ Smart career tools
              </span>

              <span className="rounded-full bg-white/15 px-3 py-2 sm:px-4">
                ⚡ AI-powered assistance
              </span>
            </div>
          </div>
        </section>

        {/* Feature Heading */}
        <section className="mb-6 mt-9 sm:mb-7 sm:mt-12">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 sm:text-sm dark:text-indigo-400">
                Explore your tools
              </p>

              <h2 className="mt-2 text-2xl font-bold sm:text-3xl dark:text-white">
                AI Career Toolkit
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                Everything you need to improve your job search in one place.
              </p>
            </div>
          </div>
        </section>

        {/* Feature Cards */}
        <section className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-6 dark:border-gray-800 dark:bg-gray-900"
            >
              {/* Top Accent */}
              <div
                className={`absolute left-0 top-0 h-1 w-full bg-linear-to-r ${feature.accent}`}
              />

              {/* Icon */}
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br ${feature.accent} text-2xl text-white shadow-lg sm:h-14 sm:w-14`}
                >
                  {feature.icon}
                </div>
              </div>

              {/* Category */}
              <p className="mt-5 break-words text-xs font-semibold tracking-widest text-gray-400 sm:mt-6">
                {feature.category}
              </p>

              {/* Title */}
              <h3 className="mt-2 break-words text-lg font-bold sm:text-xl">
                {feature.title}
              </h3>

              {/* Description */}
              <p className="mt-3 text-sm leading-6 text-gray-500 dark:text-gray-400">
                {feature.description}
              </p>

              {/* Action */}
              <div className="mt-auto pt-6">
                {feature.available ? (
                  <Link
                    to={feature.path}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-linear-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:from-violet-700 hover:to-indigo-700 sm:w-auto"
                  >
                    Open Tool
                    <span className="transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full cursor-not-allowed rounded-lg bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-400 sm:w-auto dark:bg-gray-800 dark:text-gray-500"
                  >
                    Coming Soon
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>

        {/* Bottom Information */}
        <section className="mt-8 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 sm:mt-10 sm:p-6 dark:border-indigo-500/20 dark:bg-indigo-500/5">
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="shrink-0 text-2xl">💡</div>

            <div className="min-w-0">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Your next opportunity starts here
              </h3>

              <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-400">
                Use JobTrackr AI tools to prepare stronger applications and
                approach your job search with confidence.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
