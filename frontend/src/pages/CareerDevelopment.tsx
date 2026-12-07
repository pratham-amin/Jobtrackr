
import React, { useState } from "react";
import { Link } from "react-router-dom";
import API_URL from "../config/api";
import { CheckCircle } from "lucide-react";

interface CareerPhase {
  phase: string;
  duration: string;
  objectives: string[];
  skillsToLearn: string[];
  activities: string[];
  milestones: string[];
}

interface CareerRoadmap {
  title: string;
  overview: string;
  estimatedDuration: string;
  phases: CareerPhase[];
  recommendations: string[];
}

const CareerDevelopment: React.FC = () => {
  const [currentRole, setCurrentRole] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Beginner");
  const [currentSkills, setCurrentSkills] = useState("");
  const [weeklyHours, setWeeklyHours] = useState("10");

  const [roadmap, setRoadmap] = useState<CareerRoadmap | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setRoadmap(null);
    setSuccessMessage("");

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/career/roadmap`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentRole,
          targetRole,
          experienceLevel,
          currentSkills,
          weeklyHours: Number(weeklyHours),
        }),
      });

      const data = await response.json();
      setSuccessMessage("Career roadmap generated successfully!");

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to generate career roadmap."
        );
      }

      setRoadmap(data.roadmap as CareerRoadmap);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full min-w-0 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-indigo-400 dark:focus:ring-indigo-950";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300";

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-gray-50 px-3 py-5 dark:bg-gray-950 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-4xl space-y-6 sm:space-y-8">

        {/* Back Navigation */}
        <div>
          <Link
            to="/ai-assistant"
            className="inline-flex w-full items-center justify-center rounded-lg bg-gray-100 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 sm:w-auto"
          >
            ← Back to AI Assistant
          </Link>
        </div>

        {/* Hero Section */}
        <section className="relative mb-6 overflow-hidden rounded-2xl bg-linear-to-br from-violet-600 via-indigo-600 to-blue-600 p-6 text-white shadow-xl shadow-indigo-500/10 sm:mb-8 sm:rounded-3xl sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-3xl sm:h-64 sm:w-64" />

          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-44 w-44 rounded-full bg-purple-400/20 blur-3xl sm:h-56 sm:w-56" />

          <div className="relative z-10">
            <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium backdrop-blur sm:mb-5 sm:px-4 sm:text-sm">
              <span>✦</span>
              AI Powered Career Tool
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
              AI Career Development Planner
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-100 sm:text-base sm:leading-7">
              Discover your skill gaps, explore career opportunities, and
              build a personalised roadmap to achieve your professional goals.
            </p>
          </div>
        </section>

        {/* Career Details Form */}
        <form
          onSubmit={handleSubmit}
          className="min-w-0 space-y-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:space-y-6 sm:p-8"
        >
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
              Tell us about your career goals
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
              Provide a few details so AI can create a roadmap tailored to you.
            </p>
          </div>

          <div>
            <label htmlFor="currentRole" className={labelClass}>
              Current Role
            </label>

            <input
              id="currentRole"
              type="text"
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value)}
              placeholder="e.g. Computer Science Student"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="targetRole" className={labelClass}>
              Target Career Role
            </label>

            <input
              id="targetRole"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Full-Stack Developer"
              required
              className={inputClass}
            />
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="experienceLevel" className={labelClass}>
                Experience Level
              </label>

              <select
                id="experienceLevel"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className={inputClass}
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>

            <div className="min-w-0">
              <label htmlFor="weeklyHours" className={labelClass}>
                Weekly Learning Availability
              </label>

              <select
                id="weeklyHours"
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(e.target.value)}
                className={inputClass}
              >
                <option value="5">5 hours per week</option>
                <option value="10">10 hours per week</option>
                <option value="15">15 hours per week</option>
                <option value="20">20 hours per week</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="currentSkills" className={labelClass}>
              Current Skills
            </label>

            <textarea
              id="currentSkills"
              value={currentSkills}
              onChange={(e) => setCurrentSkills(e.target.value)}
              placeholder="e.g. JavaScript, React, TypeScript, SQL"
              rows={4}
              required
              className={`${inputClass} resize-y`}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="break-words rounded-lg bg-red-50 p-3 text-sm leading-6 text-red-600 dark:bg-red-900/20 dark:text-red-400"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-xl bg-indigo-600 px-5 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
          >
            {loading
              ? "Generating Your Career Roadmap..."
              : "Generate My Career Roadmap"}
          </button>

          {loading && (
            <p className="text-center text-sm text-indigo-600 dark:text-indigo-400">
              AI is building your personalised career development plan. Please
              wait...
            </p>
          )}

          {successMessage && (
              <div
                role="status"
                className="mt-1 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-400"
              >
                <CheckCircle size={18} className="mt-0.5 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}
        </form>

        {/* Generated Career Roadmap */}
        {roadmap && (
          <section className="mt-8 min-w-0 space-y-6 sm:mt-10 sm:space-y-8">

            {/* Roadmap Overview */}
            <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <h2 className="break-words text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                  {roadmap.title}
                </h2>

                <span className="inline-flex w-fit max-w-full shrink-0 break-words rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 sm:px-4 sm:text-sm">
                  {roadmap.estimatedDuration}
                </span>
              </div>

              <p className="mt-4 break-words text-sm leading-7 text-gray-600 dark:text-gray-400 sm:text-base">
                {roadmap.overview}
              </p>

              <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Estimated Duration
              </p>

              <p className="mt-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                {roadmap.estimatedDuration}
              </p>
            </div>

            {/* Learning Phases */}
            <div className="min-w-0">
              <div className="mb-5">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                  Your Learning Roadmap
                </h2>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Follow these phases to work towards your target career.
                </p>
              </div>

              <div className="space-y-5 sm:space-y-6">
                {roadmap.phases.map((phase, index) => (
                  <article
                    key={index}
                    className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6"
                  >
                    <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-sm font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                          {index + 1}
                        </span>

                        <h3 className="break-words pt-1 text-base font-bold text-gray-900 dark:text-white sm:text-lg">
                          {phase.phase}
                        </h3>
                      </div>

                      <span className="ml-12 inline-flex w-fit max-w-full break-words rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 sm:ml-0 sm:text-sm">
                        {phase.duration}
                      </span>
                    </div>

                    <div className="mt-6 space-y-5 sm:mt-7">

                      {/* Objectives */}
                      <div className="min-w-0">
                        <h4 className="font-semibold text-gray-800 dark:text-gray-200">
                          Objectives
                        </h4>

                        <ul className="mt-2 list-disc space-y-2 break-words pl-5 text-sm leading-6 text-gray-600 dark:text-gray-400">
                          {phase.objectives.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Skills */}
                      <div className="min-w-0">
                        <h4 className="font-semibold text-gray-800 dark:text-gray-200">
                          Skills to Learn
                        </h4>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {phase.skillsToLearn.map((skill, i) => (
                            <span
                              key={i}
                              className="max-w-full break-words rounded-lg bg-gray-100 px-3 py-2 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300 sm:text-sm"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Activities */}
                      <div className="min-w-0">
                        <h4 className="font-semibold text-gray-800 dark:text-gray-200">
                          Practical Activities
                        </h4>

                        <ul className="mt-2 list-disc space-y-2 break-words pl-5 text-sm leading-6 text-gray-600 dark:text-gray-400">
                          {phase.activities.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Milestones */}
                      <div className="min-w-0">
                        <h4 className="font-semibold text-gray-800 dark:text-gray-200">
                          Milestones
                        </h4>

                        <ul className="mt-2 list-disc space-y-2 break-words pl-5 text-sm leading-6 text-gray-600 dark:text-gray-400">
                          {phase.milestones.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-lg text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                  ✦
                </div>

                <h2 className="text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
                  Personalised Recommendations
                </h2>
              </div>

              <ul className="mt-5 list-disc space-y-3 break-words pl-5 text-sm leading-6 text-gray-600 dark:text-gray-400">
                {roadmap.recommendations.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Generate Another Roadmap */}
            <button
              type="button"
              onClick={() => {
                setRoadmap(null);
                setError("");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="w-full rounded-xl border border-indigo-200 bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-800 dark:bg-gray-900 dark:text-indigo-300 dark:hover:bg-indigo-950/40 sm:w-auto"
            >
              Create Another Career Roadmap
            </button>
          </section>
        )}
      </div>
    </main>
  );
};

export default CareerDevelopment;
