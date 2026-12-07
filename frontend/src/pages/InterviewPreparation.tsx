
import React, { useState } from "react";
import { Link } from "react-router-dom";
import API_URL from "../config/api";
import { CheckCircle } from "lucide-react";

interface InterviewQuestion {
  question: string;
  category: string;
  difficulty: string;
  suggestedAnswer: string;
  explanation: string;
}

interface InterviewPreparationResult {
  jobRole: string;
  interviewType: string;
  questions: InterviewQuestion[];
  preparationTips: string[];
}

interface InterviewAnswerFeedback {
  relevanceScore: number;
  clarityScore: number;
  accuracyScore: number;
  overallScore: number;
  strengths: string[];
  improvements: string[];
  feedback: string;
}

interface MockInterviewFeedback {
  question: string;
  answer: string;
  feedback: InterviewAnswerFeedback;
}

const InterviewPreparation: React.FC = () => {
  const [jobRole, setJobRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [interviewType, setInterviewType] = useState("Mixed");

  const [mockStarted, setMockStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [mockAnswer, setMockAnswer] = useState("");
  const [mockFeedback, setMockFeedback] = useState<MockInterviewFeedback[]>([]);
  const [evaluatingAnswer, setEvaluatingAnswer] = useState(false);
  const [mockError, setMockError] = useState("");
  const [mockCompleted, setMockCompleted] = useState(false);

  const [result, setResult] =
    useState<InterviewPreparationResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);
    setMockStarted(false);
    setMockCompleted(false);
    setMockFeedback([]);
    setCurrentQuestionIndex(0);
    setMockAnswer("");
    setMockError("");
    setSuccessMessage("");

    try {
      const response = await fetch(`${API_URL}/interview/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jobRole,
          jobDescription,
          interviewType,
        }),
      });

      const data = await response.json();
      setSuccessMessage("Interview questions generated successfully!");

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to generate interview questions."
        );
      }

      setResult(data.result as InterviewPreparationResult);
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

  const handleStartMockInterview = () => {
    if (!result || result.questions.length === 0) {
      return;
    }

    setMockStarted(true);
    setCurrentQuestionIndex(0);
    setMockAnswer("");
    setMockFeedback([]);
    setMockError("");
    setMockCompleted(false);
  };

  const handleSubmitMockAnswer = async () => {
    if (!result || !mockAnswer.trim()) {
      setMockError("Please enter your answer before submitting.");
      return;
    }

    const currentQuestion = result.questions[currentQuestionIndex];

    setEvaluatingAnswer(true);
    setMockError("");

    try {
      const response = await fetch(`${API_URL}/mock-interview/evaluate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: currentQuestion.question,
          answer: mockAnswer.trim(),
          jobRole: result.jobRole,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to evaluate your answer.");
      }

      setMockFeedback((previous) => [
        ...previous,
        {
          question: currentQuestion.question,
          answer: mockAnswer.trim(),
          feedback: data.feedback as InterviewAnswerFeedback,
        },
      ]);
    } catch (error) {
      setMockError(
        error instanceof Error
          ? error.message
          : "Something went wrong while evaluating your answer."
      );
    } finally {
      setEvaluatingAnswer(false);
    }
  };

  const handleNextMockQuestion = () => {
    if (!result) return;

    setMockAnswer("");
    setMockError("");

    if (currentQuestionIndex < result.questions.length - 1) {
      setCurrentQuestionIndex((previous) => previous + 1);
    } else {
      setMockStarted(false);
      setMockCompleted(true);
    }
  };

  const handleFinishMockInterview = () => {
    if (mockFeedback.length === 0) {
      setMockError("Please answer at least one question before finishing.");
      return;
    }

    setMockStarted(false);
    setMockCompleted(true);
    setMockError("");
  };

  const averageScore = mockFeedback.length
    ? Math.round(
        mockFeedback.reduce(
          (total, item) => total + item.feedback.overallScore,
          0
        ) / mockFeedback.length
      )
    : 0;

  const averageRelevance = mockFeedback.length
    ? Math.round(
        mockFeedback.reduce(
          (total, item) => total + item.feedback.relevanceScore,
          0
        ) / mockFeedback.length
      )
    : 0;

  const averageClarity = mockFeedback.length
    ? Math.round(
        mockFeedback.reduce(
          (total, item) => total + item.feedback.clarityScore,
          0
        ) / mockFeedback.length
      )
    : 0;

  const averageAccuracy = mockFeedback.length
    ? Math.round(
        mockFeedback.reduce(
          (total, item) => total + item.feedback.accuracyScore,
          0
        ) / mockFeedback.length
      )
    : 0;

  const currentFeedback = mockFeedback[currentQuestionIndex];

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-gray-50 px-3 py-5 text-gray-900 dark:bg-gray-950 dark:text-white sm:px-6 sm:py-8 lg:px-10">
      <div className="mx-auto w-full max-w-4xl space-y-6 sm:space-y-8">

        {/* Back navigation */}
        <Link
          to="/ai-assistant"
          className="inline-flex w-full items-center justify-center rounded-lg bg-gray-100 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 sm:w-auto"
        >
          ← Back to AI Assistant
        </Link>

        {/* Hero section */}
        <section className="relative mb-6 overflow-hidden rounded-2xl bg-linear-to-br from-violet-600 via-indigo-600 to-blue-600 p-5 text-white shadow-xl shadow-indigo-500/10 sm:mb-8 sm:rounded-3xl sm:p-8 lg:p-10">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-purple-400/20 blur-3xl" />

          <div className="relative z-10">
            <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium backdrop-blur sm:mb-5 sm:px-4 sm:text-sm">
              <span>✦</span>
              AI Powered Career Tool
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
              AI Interview Preparation
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-100 sm:text-base sm:leading-7">
              Prepare for your next interview with role-specific questions,
              expert tips, and AI-powered mock interviews to build your confidence.
            </p>
          </div>
        </section>

        {/* Interview form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:space-y-6 sm:p-6 lg:p-8"
        >
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
              Tell us about your interview
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
              Enter the job details to generate relevant interview questions.
            </p>
          </div>

          <div>
            <label
              htmlFor="jobRole"
              className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
            >
              Target Job Role
            </label>

            <input
              id="jobRole"
              type="text"
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              placeholder="e.g. Full-Stack Developer"
              required
              className="w-full min-w-0 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="jobDescription"
              className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
            >
              Job Description
            </label>

            <textarea
              id="jobDescription"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              rows={6}
              required
              className="w-full min-w-0 resize-y rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm leading-6 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="interviewType"
              className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
            >
              Interview Type
            </label>

            <select
              id="interviewType"
              value={interviewType}
              onChange={(e) => setInterviewType(e.target.value)}
              className="w-full min-w-0 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="Technical">Technical</option>
              <option value="Behavioural">Behavioural</option>
              <option value="Mixed">Mixed</option>
            </select>
          </div>

          {error && (
            <p
              role="alert"
              className="break-words rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Generating Interview Questions..."
              : "Generate Interview Questions"}
            
            
          </button>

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

        {/* Generated results */}
        {result && (
          <div className="mt-8 space-y-6 sm:mt-10 sm:space-y-8">

            {/* Results header */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                Your Interview Questions
              </h2>

              <p className="mt-2 break-words text-sm text-gray-600 dark:text-gray-400 sm:text-base">
                Personalised preparation for {result.jobRole}
              </p>
            </div>

            {/* Interview questions */}
            <div className="space-y-4 sm:space-y-5">
              {result.questions.map((item, index) => (
                <div
                  key={index}
                  className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                      Question {index + 1}
                    </span>

                    <div className="flex max-w-full flex-wrap gap-2">
                      <span className="max-w-full break-words rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                        {item.category}
                      </span>

                      <span className="max-w-full break-words rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
                        {item.difficulty}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-4 break-words text-base font-bold leading-7 text-gray-900 dark:text-white sm:text-lg">
                    {item.question}
                  </h3>

                  <div className="mt-5">
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200">
                      Suggested Answer
                    </h4>

                    <p className="mt-2 whitespace-pre-line break-words text-sm leading-7 text-gray-600 dark:text-gray-400">
                      {item.suggestedAnswer}
                    </p>
                  </div>

                  <div className="mt-5 rounded-lg bg-indigo-50 p-4 dark:bg-indigo-900/20 sm:p-5">
                    <h4 className="font-semibold text-indigo-800 dark:text-indigo-300">
                      What the interviewer evaluates
                    </h4>

                    <p className="mt-2 break-words text-sm leading-6 text-indigo-700 dark:text-indigo-200">
                      {item.explanation}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Start mock interview */}
            {!mockStarted && !mockCompleted && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleStartMockInterview}
                  className="w-full rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 sm:w-auto"
                >
                  🎯 Start Mock Interview
                </button>
              </div>
            )}

            {/* Mock interview */}
            {mockStarted && (
              <section className="min-w-0 rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm dark:border-indigo-900 dark:bg-gray-900 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
                    🎯 Mock Interview
                  </h2>

                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
                    Question {currentQuestionIndex + 1} of {result.questions.length}
                  </span>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{
                      width: `${((currentQuestionIndex + 1) / result.questions.length) * 100}%`,
                    }}
                  />
                </div>

                <h3 className="mt-5 break-words text-base font-semibold leading-7 text-gray-900 dark:text-white sm:text-lg">
                  {result.questions[currentQuestionIndex].question}
                </h3>

                <label
                  htmlFor="mockAnswer"
                  className="sr-only"
                >
                  Your answer
                </label>

                <textarea
                  id="mockAnswer"
                  value={mockAnswer}
                  onChange={(e) => setMockAnswer(e.target.value)}
                  placeholder="Type your answer here..."
                  rows={6}
                  disabled={evaluatingAnswer || !!currentFeedback}
                  className="mt-4 w-full min-w-0 resize-y rounded-xl border border-gray-300 bg-white p-4 text-sm leading-6 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-70 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />

                {mockError && (
                  <p
                    role="alert"
                    className="mt-3 break-words text-sm text-red-600 dark:text-red-400"
                  >
                    {mockError}
                  </p>
                )}

                {!currentFeedback && (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
                    <button
                      type="button"
                      onClick={handleSubmitMockAnswer}
                      disabled={evaluatingAnswer || !mockAnswer.trim()}
                      className="w-full rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      {evaluatingAnswer ? "Evaluating..." : "Submit Answer"}
                    </button>

                    <button
                      type="button"
                      onClick={handleFinishMockInterview}
                      disabled={evaluatingAnswer}
                      className="w-full rounded-xl border border-red-300 bg-red-100 px-6 py-3 font-semibold text-red-600 transition hover:bg-red-200 disabled:opacity-50 dark:border-red-900 dark:bg-red-600 dark:text-white dark:hover:bg-red-800 sm:w-auto"
                    >
                      End Interview
                    </button>
                  </div>
                )}

                {/* Individual answer feedback */}
                {currentFeedback && (
                  <div className="mt-8 space-y-5 border-t border-gray-200 pt-6 dark:border-gray-700 sm:space-y-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
                      AI Interview Feedback
                    </h3>

                    {/* Score cards */}
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
                      {[
                        {
                          label: "Relevance",
                          score: currentFeedback.feedback.relevanceScore,
                        },
                        {
                          label: "Clarity",
                          score: currentFeedback.feedback.clarityScore,
                        },
                        {
                          label: "Accuracy",
                          score: currentFeedback.feedback.accuracyScore,
                        },
                        {
                          label: "Overall",
                          score: currentFeedback.feedback.overallScore,
                        },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="min-w-0 rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800 sm:p-4"
                        >
                          <p className="text-xs font-medium text-gray-600 dark:text-gray-400 sm:text-sm">
                            {item.label}
                          </p>

                          <p className="mt-2 text-xl font-bold text-indigo-600 dark:text-indigo-400 sm:text-2xl">
                            {item.score}/100
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Strengths */}
                    <div className="rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950/30 sm:p-5">
                      <h4 className="font-semibold text-green-800 dark:text-green-300">
                        Strengths
                      </h4>

                      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-green-800 dark:text-green-200">
                        {currentFeedback.feedback.strengths.map((item, index) => (
                          <li key={index} className="break-words">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Improvements */}
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30 sm:p-5">
                      <h4 className="font-semibold text-amber-800 dark:text-amber-300">
                        Areas to Improve
                      </h4>

                      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-amber-800 dark:text-amber-200">
                        {currentFeedback.feedback.improvements.map((item, index) => (
                          <li key={index} className="break-words">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Detailed feedback */}
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-900 dark:bg-indigo-950/30 sm:p-5">
                      <h4 className="font-semibold text-indigo-800 dark:text-indigo-300">
                        Detailed AI Feedback
                      </h4>

                      <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-indigo-900 dark:text-indigo-200">
                        {currentFeedback.feedback.feedback}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
                      <button
                        type="button"
                        onClick={handleNextMockQuestion}
                        className="w-full rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 sm:w-auto"
                      >
                        {currentQuestionIndex === result.questions.length - 1
                          ? "Finish Interview"
                          : "Next Question"}
                      </button>

                      <button
                        type="button"
                        onClick={handleFinishMockInterview}
                        className="w-full rounded-xl border border-red-300 bg-red-100 px-6 py-3 font-semibold text-red-600 transition hover:bg-red-200 dark:border-red-900 dark:bg-red-600 dark:text-white dark:hover:bg-red-800 sm:w-auto"
                      >
                        End Interview
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Mock interview completion report */}
            {mockCompleted && (
              <section className="min-w-0 space-y-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:space-y-6 sm:p-6">
                <div className="text-center">
                  <div className="text-4xl">🏆</div>

                  <h2 className="mt-3 text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                    Mock Interview Completed!
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                    Here is your AI-powered interview performance report.
                  </p>
                </div>

                {/* Overall score */}
                <div className="rounded-2xl bg-indigo-50 p-5 text-center dark:bg-indigo-950/30 sm:p-6">
                  <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                    Average Overall Score
                  </p>

                  <p className="mt-2 text-4xl font-bold text-indigo-600 dark:text-indigo-400 sm:text-5xl">
                    {averageScore}/100
                  </p>

                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    Based on {mockFeedback.length} answered questions
                  </p>
                </div>

                {/* Average scores */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                  {[
                    { label: "Relevance", score: averageRelevance },
                    { label: "Clarity", score: averageClarity },
                    { label: "Accuracy", score: averageAccuracy },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-center dark:border-gray-700 dark:bg-gray-800"
                    >
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {item.label}
                      </p>

                      <p className="mt-2 text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                        {item.score}/100
                      </p>
                    </div>
                  ))}
                </div>

                {/* Overall strengths */}
                <div className="rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950/30 sm:p-5">
                  <h3 className="font-bold text-green-800 dark:text-green-300">
                    Your Overall Strengths
                  </h3>

                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-green-800 dark:text-green-200">
                    {Array.from(
                      new Set(
                        mockFeedback.flatMap((item) => item.feedback.strengths)
                      )
                    ).map((item, index) => (
                      <li key={index} className="break-words">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Overall improvements */}
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30 sm:p-5">
                  <h3 className="font-bold text-amber-800 dark:text-amber-300">
                    Areas to Improve
                  </h3>

                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-amber-800 dark:text-amber-200">
                    {Array.from(
                      new Set(
                        mockFeedback.flatMap((item) => item.feedback.improvements)
                      )
                    ).map((item, index) => (
                      <li key={index} className="break-words">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Retake */}
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={handleStartMockInterview}
                    className="w-full rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 sm:w-auto"
                  >
                    🔄 Retake Mock Interview
                  </button>
                </div>
              </section>
            )}

            {/* Preparation tips */}
            <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
                Interview Preparation Tips
              </h2>

              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-gray-600 dark:text-gray-400">
                {result.preparationTips.map((tip, index) => (
                  <li key={index} className="break-words">
                    {tip}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </div>
    </main>
  );
};

export default InterviewPreparation;
