
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import API_URL from "../config/api";
import { CheckCircle } from "lucide-react";

interface FollowUpEmail {
  subject: string;
  body: string;
  requestId: string;
}

export default function FollowUpAssistant() {
  const location = useLocation();

  const [formData, setFormData] = useState({
    name: "",
    jobTitle: "",
    company: "",
    recruiterName: "",
    situation: "application_follow_up",
    additionalContext: "",
    tone: "professional",
  });

  const [email, setEmail] = useState<FollowUpEmail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [recipientEmail, setRecipientEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sendMessage, setSendMessage] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  const [hasSent, setHasSent] = useState(false);
  const [requestId, setRequestId] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const saved = location.state?.email;

    if (saved) {
      setFormData({
        name: saved.candidate_name || "",
        jobTitle: saved.job_title || "",
        company: saved.company || "",
        recruiterName: saved.recruiter_name || "",
        situation: saved.situation || "application_follow_up",
        additionalContext: saved.additional_context || "",
        tone: saved.tone || "professional",
      });

      setEmail({
        subject: saved.subject || "",
        body: saved.message || "",
        requestId: saved.request_id || "",
      });

      setRequestId(saved.request_id || "");
      setHasSent(false);
      setRecipientEmail("");
      setError("");
      setSendMessage("");
      setCopyMessage("");
    }
  }, [location.state]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleGenerate = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSendMessage("");
    setCopyMessage("");
    setEmail(null);
    setHasSent(false);
    setRequestId("");
    setSuccessMessage("");

    try {
      const response = await fetch(`${API_URL}/follow-Up/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      setSuccessMessage("Follow-up email generated successfully!");

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to generate follow-up email."
        );
      }

      setEmail(data);
      setRequestId(data.requestId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!email || sending || hasSent) return;

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(recipientEmail.trim())) {
      setSendMessage("Please enter a valid email address.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to send this email to ${recipientEmail.trim()}?`
    );

    if (!confirmed) return;

    setSending(true);
    setSendMessage("");

    try {
      const response = await fetch(`${API_URL}/follow-Up/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          requestId,
          recipientEmail: recipientEmail.trim(),
          subject: email.subject,
          message: email.body,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to send email.");
      }

      setSendMessage("Email sent successfully!");
      setHasSent(true);
    } catch (err) {
      setSendMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSending(false);
    }
  };

  const handleCopy = async () => {
    if (!email) return;

    try {
      await navigator.clipboard.writeText(
        `Subject: ${email.subject}\n\n${email.body}`
      );

      setCopyMessage("Email copied successfully!");

      window.setTimeout(() => {
        setCopyMessage("");
      }, 3000);
    } catch {
      setCopyMessage("Unable to copy email. Please try again.");
    }
  };

  const handleClear = () => {
    setFormData({
      name: "",
      jobTitle: "",
      company: "",
      recruiterName: "",
      situation: "application_follow_up",
      additionalContext: "",
      tone: "professional",
    });

    setRecipientEmail("");
    setEmail(null);
    setError("");
    setSendMessage("");
    setCopyMessage("");
    setHasSent(false);
    setRequestId("");
  };

  const inputClass =
    "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300";

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-slate-50 px-3 py-5 text-slate-900 transition-colors dark:bg-slate-950 dark:text-white sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full max-w-5xl space-y-6 sm:space-y-8">

        {/* Navigation */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            to="/ai-assistant"
            className="inline-flex w-full items-center justify-center rounded-lg bg-gray-100 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 sm:w-auto"
          >
            ← Back to AI Assistant
          </Link>

          <Link
            to="/follow-up-history"
            className="inline-flex w-full items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 hover:text-blue-700 dark:text-blue-400 dark:hover:bg-blue-950/30 sm:w-auto"
          >
            View Sent Email History →
          </Link>
        </div>

        {/* Hero */}
        <section className="relative mt-4 mb-6 overflow-hidden rounded-2xl bg-linear-to-br from-violet-600 via-indigo-600 to-blue-600 p-5 text-white shadow-xl shadow-indigo-500/10 sm:mt-8 sm:mb-8 sm:rounded-3xl sm:p-8 lg:p-10">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-purple-400/20 blur-3xl" />

          <div className="relative z-10">
            <span className="mb-4 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold backdrop-blur sm:text-sm">
              ✦ AI Powered Career Tool
            </span>

            <h1 className="mb-3 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
              AI Follow-up Assistant
            </h1>

            <p className="max-w-2xl text-sm leading-6 text-indigo-100 sm:text-base sm:leading-7">
              Create personalised, professional follow-up emails for your job
              applications and interviews with the help of AI.
            </p>
          </div>
        </section>

        {/* Email details form */}
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl sm:p-6 lg:p-8">
          <div className="mb-6 sm:mb-7">
            <h2 className="text-lg font-bold sm:text-xl">
              Email Details
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Enter the job and recruiter details to generate your email.
            </p>
          </div>

          <form
            id="follow-up-form"
            onSubmit={handleGenerate}
            className="space-y-5 sm:space-y-6"
          >
            <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="name" className={labelClass}>
                  Your Name *
                </label>

                <input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="jobTitle" className={labelClass}>
                  Job Title *
                </label>

                <input
                  id="jobTitle"
                  name="jobTitle"
                  value={formData.jobTitle}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. Software Developer"
                  required
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="company" className={labelClass}>
                  Company *
                </label>

                <input
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter company name"
                  required
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="recruiterName" className={labelClass}>
                  Recruiter Name
                </label>

                <input
                  id="recruiterName"
                  name="recruiterName"
                  value={formData.recruiterName}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Optional"
                />
              </div>
            </div>

            <div>
              <label htmlFor="situation" className={labelClass}>
                Follow-up Situation *
              </label>

              <select
                id="situation"
                name="situation"
                value={formData.situation}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="application_follow_up">
                  Following up on a job application
                </option>
                <option value="after_interview">
                  Following up after an interview
                </option>
                <option value="after_no_response">
                  No response from the recruiter
                </option>
                <option value="thank_you">
                  Sending a thank-you email
                </option>
              </select>
            </div>

            <div>
              <label htmlFor="additionalContext" className={labelClass}>
                Additional Context
              </label>

              <textarea
                id="additionalContext"
                name="additionalContext"
                value={formData.additionalContext}
                onChange={handleChange}
                className={inputClass}
                rows={4}
                placeholder="Add details such as interview date, previous communication, or anything you'd like the email to mention..."
              />
            </div>

            <div>
              <label htmlFor="tone" className={labelClass}>
                Email Tone
              </label>

              <select
                id="tone"
                name="tone"
                value={formData.tone}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="professional">Professional</option>
                <option value="friendly">Friendly</option>
                <option value="confident">Confident</option>
              </select>
            </div>

            {error && (
              <p
                role="alert"
                className="break-words rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              )}

              {loading ? "Generating Email..." : "Generate Follow-up Email"}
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
        </section>

        {/* Generated email */}
        {email && (
          <section className="mt-6 min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:mt-8 sm:rounded-3xl sm:p-6 lg:p-8">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2 className="text-lg font-bold sm:text-xl">
                  Generated Email
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Review and edit your AI-generated email before sending.
                </p>
              </div>

              <span className="inline-flex w-fit shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                Generated
              </span>
            </div>

            <div className="space-y-5">
              {/* Recipient */}
              <div>
                <label htmlFor="recipientEmail" className={labelClass}>
                  Recipient Email *
                </label>

                <input
                  id="recipientEmail"
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => {
                    setRecipientEmail(e.target.value);
                    setSendMessage("");
                  }}
                  className={inputClass}
                  placeholder="Enter recruiter email address"
                  required
                />

                <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  The email will be sent from the Gmail account configured in
                  JobTrackr.
                </p>
              </div>

              {/* Subject */}
              <div>
                <label htmlFor="emailSubject" className={labelClass}>
                  Email Subject
                </label>

                <input
                  id="emailSubject"
                  value={email.subject}
                  onChange={(e) => {
                    setEmail({ ...email, subject: e.target.value });
                    setHasSent(false);
                    setSendMessage("");
                  }}
                  className={inputClass}
                />
              </div>

              {/* Message */}
              <div>
                <label htmlFor="emailBody" className={labelClass}>
                  Email Message
                </label>

                <textarea
                  id="emailBody"
                  value={email.body}
                  onChange={(e) => {
                    setEmail({ ...email, body: e.target.value });
                    setHasSent(false);
                    setSendMessage("");
                  }}
                  className={`${inputClass} resize-y leading-7`}
                  rows={12}
                />
              </div>

              {/* Actions */}
              <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
                <button
                  type="submit"
                  form="follow-up-form"
                  disabled={loading || sending}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 px-5 py-3 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-indigo-800 dark:text-indigo-400 dark:hover:bg-indigo-950 sm:w-auto"
                >
                  {loading && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-300 border-t-indigo-600" />
                  )}

                  {loading ? "Regenerating..." : "Regenerate Email"}
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 sm:w-auto"
                >
                  Copy Email
                </button>

                <button
                  type="button"
                  onClick={handleSend}
                  disabled={sending || hasSent}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {sending && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  )}

                  {sending
                    ? "Sending..."
                    : hasSent
                      ? "Email Sent"
                      : "Send Email"}
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  disabled={sending}
                  className="w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 sm:w-auto"
                >
                  Start New Email
                </button>
              </div>

              {/* Status messages */}
              {sendMessage && (
                <p
                  role="status"
                  className={`break-words rounded-lg p-3 text-sm font-medium ${
                    sendMessage === "Email sent successfully!"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
                      : "bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400"
                  }`}
                >
                  {sendMessage}
                </p>
              )}

              {copyMessage && (
                <p
                  role="status"
                  className="break-words rounded-lg bg-indigo-50 p-3 text-sm font-medium text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400"
                >
                  {copyMessage}
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
