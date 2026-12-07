
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import API_URL from "../config/api";
import {CheckCircle} from "lucide-react";

interface CoverLetterResponse {
  message: string;
  coverLetter: string;
  error?: string;
}

interface CoverLetterHistoryItem {
  id: number;
  job_title: string;
  company: string;
  tone: string;
  content: string;
  created_at: string;
}

export default function CoverLetter() {
  const [formData, setFormData] = useState({
    jobTitle: "",
    company: "",
    jobDescription: "",
    skills: "",
    experience: "",
    tone: "professional",
  });

  const navigate = useNavigate();

  const [coverLetter, setCoverLetter] = useState("");
  const [selectedHistoryLetter, setSelectedHistoryLetter] =
    useState<CoverLetterHistoryItem | null>(null);

  const [isEditingHistoryLetter, setIsEditingHistoryLetter] = useState(false);
  const [editedCoverLetter, setEditedCoverLetter] = useState("");

  const hasUnsavedChanges =
    isEditingHistoryLetter && editedCoverLetter !== coverLetter;

  const [savingHistoryChanges, setSavingHistoryChanges] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<CoverLetterHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [historySearch, setHistorySearch] = useState("");
  const [historySort, setHistorySort] = useState("newest");
  const [historyTone, setHistoryTone] = useState("all");

  const [activeHistoryDownloadId, setActiveHistoryDownloadId] =
    useState<number | null>(null);

  const [showDownloadOptions, setShowDownloadOptions] = useState(false);

  const historyDownloadRef = useRef<HTMLDivElement>(null);
  const downloadMenuRef = useRef<HTMLDivElement>(null);
  const [successMessage, setSuccessMessage] = useState("");

  // Load saved professional details
  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          credentials: "include",
        });

        if (!response.ok) return;

        const data = await response.json();

        setFormData((prev) => ({
          ...prev,
          skills: data.user.skills || "",
          experience: data.user.experience || "",
        }));
      } catch (err) {
        console.error("Unable to load professional profile:", err);
      }
    }

    void loadProfile();
  }, []);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasUnsavedChanges]);

  // Close history download menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        historyDownloadRef.current &&
        !historyDownloadRef.current.contains(event.target as Node)
      ) {
        setActiveHistoryDownloadId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close generated letter download menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        downloadMenuRef.current &&
        !downloadMenuRef.current.contains(event.target as Node)
      ) {
        setShowDownloadOptions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleOpenHistory = async () => {
    setShowHistory(true);
    setHistoryLoading(true);
    setHistoryError("");

    try {
      const response = await fetch(
        `${API_URL}/ai/cover-letter/history`,
        {
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load history.");
      }

      setHistory(data.history || []);
    } catch (err) {
      setHistoryError(
        err instanceof Error ? err.message : "Unable to load history."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleDeleteHistory = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this cover letter? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/ai/cover-letter/history/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete cover letter.");
      }

      setHistory((previousHistory) =>
        previousHistory.filter((item) => item.id !== id)
      );

      if (selectedHistoryLetter?.id === id) {
        setSelectedHistoryLetter(null);
        setCoverLetter("");
        setIsEditingHistoryLetter(false);
        setEditedCoverLetter("");
      }
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Unable to delete cover letter."
      );
    }
  };

  const handleSaveHistoryChanges = async () => {
    if (!selectedHistoryLetter) return;

    setSavingHistoryChanges(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/ai/cover-letter/history/${selectedHistoryLetter.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            content: editedCoverLetter,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save changes.");
      }

      const updatedLetter = data.historyItem;

      setCoverLetter(updatedLetter.content);
      setEditedCoverLetter(updatedLetter.content);
      setSelectedHistoryLetter(updatedLetter);

      setHistory((previousHistory) =>
        previousHistory.map((item) =>
          item.id === updatedLetter.id ? updatedLetter : item
        )
      );

      setIsEditingHistoryLetter(false);
      alert("Cover letter updated successfully!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save changes."
      );
    } finally {
      setSavingHistoryChanges(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  setLoading(true);
  setError("");
  setSuccessMessage("");
  setCoverLetter("");

  try {
    const response = await fetch(`${API_URL}/ai/cover-letter`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(formData),
    });

    const data: CoverLetterResponse = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to generate cover letter.");
    }

    setCoverLetter(data.coverLetter);
    setSuccessMessage("Your cover letter has been generated successfully!");

    setSelectedHistoryLetter(null);
    setIsEditingHistoryLetter(false);
    setEditedCoverLetter("");
    setShowDownloadOptions(false);

    if (showHistory) {
      const historyResponse = await fetch(
        `${API_URL}/ai/cover-letter/history`,
        {
          credentials: "include",
        }
      );

      const historyData = await historyResponse.json();

      if (historyResponse.ok) {
        setHistory(historyData.history || []);
      }
    }
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Something went wrong."
    );
    setSuccessMessage("");
  } finally {
    setLoading(false);
  }
};

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(coverLetter);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy. Please select and copy the text manually.");
    }
  };

  const handleDownload = () => {
    const blob = new Blob([coverLetter], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Cover_Letter_${formData.company.replace(/\s+/g, "_")}.txt`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - margin * 2;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Cover Letter", margin, 25);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    const lines = doc.splitTextToSize(coverLetter, maxWidth);

    let y = 40;
    const pageHeight = doc.internal.pageSize.getHeight();

    lines.forEach((line: string) => {
      if (y > pageHeight - 20) {
        doc.addPage();
        y = 20;
      }

      doc.text(line, margin, y);
      y += 7;
    });

    const companyName = formData.company.replace(/\s+/g, "_");

    doc.save(`Cover_Letter_${companyName}.pdf`);
  };

  const handleHistoryDownloadPDF = (item: CoverLetterHistoryItem) => {
    const doc = new jsPDF();

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - margin * 2;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Cover Letter", margin, 25);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    const lines = doc.splitTextToSize(item.content, maxWidth);

    let y = 40;
    const pageHeight = doc.internal.pageSize.getHeight();

    lines.forEach((line: string) => {
      if (y > pageHeight - 20) {
        doc.addPage();
        y = 20;
      }

      doc.text(line, margin, y);
      y += 7;
    });

    const companyName = item.company.replace(/\s+/g, "_");

    doc.save(`Cover_Letter_${companyName}.pdf`);
  };

  const handleBack = () => {
    if (hasUnsavedChanges) {
      const confirmLeave = window.confirm(
        "You have unsaved changes. Are you sure you want to leave without saving?"
      );

      if (!confirmLeave) return;
    }

    navigate("/ai-assistant");
  };

  const inputClass =
    "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300";

  const filteredHistory = history
    .filter((item) => {
      const search = historySearch.toLowerCase().trim();

      const matchesSearch =
        item.job_title.toLowerCase().includes(search) ||
        item.company.toLowerCase().includes(search);

      const matchesTone =
        historyTone === "all" || item.tone === historyTone;

      return matchesSearch && matchesTone;
    })
    .sort((a, b) => {
      if (historySort === "all") return 0;

      if (historySort === "oldest") {
        return (
          new Date(a.created_at).getTime() -
          new Date(b.created_at).getTime()
        );
      }

      if (historySort === "company") {
        return a.company.localeCompare(b.company);
      }

      return (
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
      );
    });

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-slate-50 px-3 py-5 text-slate-900 transition-colors sm:px-6 sm:py-8 lg:px-8 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto w-full max-w-5xl">
        {/* Back and History Buttons */}
        <div className="mb-5 grid grid-cols-1 gap-3 sm:mb-6 sm:flex sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={handleBack}
            className="w-full rounded-lg bg-gray-100 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-200 sm:w-auto dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            ← Back to AI Assistant
          </button>

          <button
            type="button"
            onClick={handleOpenHistory}
            className="w-full rounded-lg bg-gray-100 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-200 sm:w-auto dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Cover Letter History
          </button>
        </div>

        {/* Cover Letter History */}
        {showHistory && (
          <section className="mb-6 min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:mb-8 sm:p-6 dark:border-gray-800 dark:bg-slate-800">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-gray-900 sm:text-xl dark:text-white">
                  Cover Letter History
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Your previously generated cover letters.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="shrink-0 rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                Close
              </button>
            </div>

            {historyLoading && (
              <p className="text-sm text-gray-500">
                Loading your cover letters...
              </p>
            )}

            {historyError && (
              <p className="text-sm text-red-600">{historyError}</p>
            )}

            {!historyLoading && !historyError && history.length === 0 && (
              <p className="text-sm text-gray-500">
                No saved cover letters yet. Generate a cover letter to see it
                here.
              </p>
            )}

            {!historyLoading && history.length > 0 && (
              <div className="min-w-0 space-y-3">
                {/* History Filters */}
                <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder="Search by job title or company..."
                    className="w-full min-w-0 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500/20"
                  />

                  <select
                    value={historySort}
                    onChange={(e) => setHistorySort(e.target.value)}
                    className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="all">Default Order</option>
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="company">Company A–Z</option>
                  </select>

                  <select
                    value={historyTone}
                    onChange={(e) => setHistoryTone(e.target.value)}
                    className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-700 dark:text-white sm:col-span-2 lg:col-span-1"
                  >
                    <option value="all">All Tones</option>
                    <option value="professional">Professional</option>
                    <option value="confident">Confident</option>
                    <option value="enthusiastic">Enthusiastic</option>
                  </select>
                </div>

                {/* History Items */}
                {filteredHistory.map((item) => (
                  <div
                    key={item.id}
                    className="flex min-w-0 flex-col gap-4 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-700"
                  >
                    <div className="min-w-0">
                      <h3 className="break-words font-medium text-gray-900 dark:text-white">
                        {item.job_title}
                      </h3>

                      <p className="break-words text-sm text-gray-600 dark:text-gray-300">
                        {item.company}
                      </p>

                      <p className="mt-1 text-xs text-gray-400 dark:text-gray-400">
                        {new Date(item.created_at).toLocaleDateString()} ·{" "}
                        {item.tone}
                      </p>
                    </div>

                    <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:flex sm:flex-wrap sm:justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          if (hasUnsavedChanges) {
                            const confirmSwitch = window.confirm(
                              "You have unsaved changes. Are you sure you want to switch to another letter?"
                            );

                            if (!confirmSwitch) return;
                          }

                          setIsEditingHistoryLetter(false);
                          setEditedCoverLetter(item.content);
                          setCoverLetter(item.content);
                          setSelectedHistoryLetter(item);
                          setShowHistory(false);

                          setTimeout(() => {
                            document
                              .getElementById("cover-letter-preview")
                              ?.scrollIntoView({
                                behavior: "smooth",
                                block: "start",
                              });
                          }, 100);
                        }}
                        className="rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 sm:px-4"
                      >
                        View
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(item.content);
                            alert("Cover letter copied successfully!");
                          } catch {
                            alert("Unable to copy cover letter.");
                          }
                        }}
                        className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 sm:px-4"
                      >
                        Copy
                      </button>

                      <div
                        className="relative col-span-2 sm:col-span-1"
                        ref={
                          activeHistoryDownloadId === item.id
                            ? historyDownloadRef
                            : null
                        }
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setActiveHistoryDownloadId(
                              activeHistoryDownloadId === item.id
                                ? null
                                : item.id
                            )
                          }
                          className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 sm:px-4"
                        >
                          ↓ Download
                          <span>
                            {activeHistoryDownloadId === item.id ? "▲" : "▼"}
                          </span>
                        </button>

                        {activeHistoryDownloadId === item.id && (
                          <div className="absolute right-0 z-30 mt-2 w-52 max-w-[calc(100vw-48px)] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800">
                            <button
                              type="button"
                              onClick={() => {
                                const blob = new Blob([item.content], {
                                  type: "text/plain;charset=utf-8",
                                });

                                const url = URL.createObjectURL(blob);
                                const link = document.createElement("a");

                                link.href = url;
                                link.download = `${item.job_title.replace(
                                  /[^a-z0-9]/gi,
                                  "_"
                                )}_Cover_Letter.txt`;

                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                                URL.revokeObjectURL(url);

                                setActiveHistoryDownloadId(null);
                              }}
                              className="w-full px-4 py-3 text-left text-sm text-gray-700 transition hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
                            >
                              📄 Download as TXT
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                handleHistoryDownloadPDF(item);
                                setActiveHistoryDownloadId(null);
                              }}
                              className="w-full border-t border-gray-200 px-4 py-3 text-left text-sm text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700"
                            >
                              📕 Download as PDF
                            </button>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteHistory(item.id)}
                        className="rounded-lg border border-red-200 px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:border-red-700 dark:bg-red-700 dark:text-red-100 dark:hover:bg-red-600 sm:px-4"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}

                {filteredHistory.length === 0 && (
                  <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                    {historyTone !== "all" && historySearch.trim()
                      ? `No cover letters found matching "${historySearch}" with the ${historyTone} tone.`
                      : historyTone !== "all"
                        ? `No cover letters found with the ${historyTone} tone.`
                        : `No cover letters found matching "${historySearch}".`}
                  </p>
                )}
              </div>
            )}
          </section>
        )}

        {/* Hero Section */}
        <section className="relative mb-6 overflow-hidden rounded-2xl bg-linear-to-br from-violet-600 via-indigo-600 to-blue-600 p-5 text-white shadow-xl shadow-indigo-500/10 sm:mb-8 sm:rounded-3xl sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-purple-400/20 blur-3xl" />

          <div className="relative z-10">
            <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium backdrop-blur sm:px-4 sm:text-sm">
              <span>✦</span>
              AI Powered Career Tool
            </div>

            <h1 className="break-words text-2xl font-bold tracking-tight sm:text-4xl">
              AI Cover Letter Generator
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-100 sm:text-base sm:leading-7">
              Create personalised, professional cover letters tailored to
              your skills, experience, and the job you're applying for.
            </p>
          </div>
        </section>

        {/* Form */}
        <form
          onSubmit={handleGenerate}
          className="min-w-0 space-y-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:space-y-7 sm:rounded-3xl sm:p-8 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
              Application Information
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Provide the job details so AI can personalise your letter.
            </p>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
            <div className="min-w-0">
              <label htmlFor="jobTitle" className={labelClass}>
                Job Title
              </label>
              <input
                id="jobTitle"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleChange}
                required
                placeholder="e.g. Frontend Developer"
                className={inputClass}
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="company" className={labelClass}>
                Company
              </label>
              <input
                id="company"
                name="company"
                value={formData.company}
                onChange={handleChange}
                required
                placeholder="Company name"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="jobDescription" className={labelClass}>
              Job Description
            </label>
            <textarea
              id="jobDescription"
              name="jobDescription"
              value={formData.jobDescription}
              onChange={handleChange}
              required
              rows={5}
              placeholder="Paste the job description here..."
              className={`${inputClass} resize-y`}
            />
          </div>

          <div>
            <label htmlFor="skills" className={labelClass}>
              Your Skills
            </label>
            <textarea
              id="skills"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              rows={3}
              placeholder="React, TypeScript, Node.js..."
              className={`${inputClass} resize-y`}
            />
          </div>

          <div>
            <label htmlFor="experience" className={labelClass}>
              Your Experience
            </label>
            <textarea
              id="experience"
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              rows={3}
              placeholder="Describe your relevant experience..."
              className={`${inputClass} resize-y`}
            />
          </div>

          <div>
            <label htmlFor="tone" className={labelClass}>
              Writing Tone
            </label>
            <select
              id="tone"
              name="tone"
              value={formData.tone}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="professional">Professional</option>
              <option value="confident">Confident</option>
              <option value="enthusiastic">Enthusiastic</option>
            </select>
          </div>

          {error && (
            <div className="break-words rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-linear-to-r from-violet-600 via-indigo-600 to-blue-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition duration-200 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "✦ Generating your cover letter..."
              : "✦ Generate Cover Letter"}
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

          <p className="text-center text-xs leading-5 text-slate-400 dark:text-slate-500">
            AI-generated content should be reviewed before submitting your
            application.
          </p>
        </form>

        {/* Generated Cover Letter */}
        {coverLetter && (
          <section
            id="cover-letter-preview"
            className="mt-6 min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:mt-8 sm:rounded-3xl dark:border-slate-800 dark:bg-slate-900"
          >
            {/* Preview Header */}
            <div className="flex min-w-0 flex-col gap-4 border-b border-slate-200 p-4 sm:p-6 dark:border-slate-800">
              <div className="min-w-0">
                <h2 className="break-words text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
                  {selectedHistoryLetter
                    ? `${selectedHistoryLetter.job_title} — ${selectedHistoryLetter.company}`
                    : "Your Generated Cover Letter"}
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Review and customise it before sending.
                </p>
              </div>

              {/* Preview Actions */}
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {selectedHistoryLetter && !isEditingHistoryLetter && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditedCoverLetter(coverLetter);
                      setIsEditingHistoryLetter(true);
                    }}
                    className="rounded-xl bg-amber-500 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600 sm:px-5"
                  >
                    ✏️ Edit Letter
                  </button>
                )}

                {selectedHistoryLetter && isEditingHistoryLetter && (
                  <>
                    <button
                      type="button"
                      onClick={handleSaveHistoryChanges}
                      disabled={savingHistoryChanges || !hasUnsavedChanges}
                      className="rounded-xl bg-green-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60 sm:px-5"
                    >
                      {savingHistoryChanges ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditedCoverLetter(coverLetter);
                        setIsEditingHistoryLetter(false);
                      }}
                      disabled={savingHistoryChanges}
                      className="rounded-xl border border-gray-300 px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-60 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 sm:px-5"
                    >
                      Cancel
                    </button>

                    {hasUnsavedChanges && (
                      <span className="col-span-2 flex items-center justify-center rounded-full bg-amber-100 px-3 py-2 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 sm:col-span-1">
                        Unsaved changes
                      </span>
                    )}
                  </>
                )}

                <button
                  type="button"
                  onClick={handleCopy}
                  className="rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 sm:px-5"
                >
                  {copied ? "✓ Copied!" : "Copy Letter"}
                </button>

                <div className="relative min-w-0" ref={downloadMenuRef}>
                  <button
                    type="button"
                    onClick={() =>
                      setShowDownloadOptions(!showDownloadOptions)
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 sm:px-5"
                  >
                    ↓ Download
                    <span>{showDownloadOptions ? "▲" : "▼"}</span>
                  </button>

                  {showDownloadOptions && (
                    <div className="absolute right-0 z-20 mt-2 w-52 max-w-[calc(100vw-48px)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          handleDownload();
                          setShowDownloadOptions(false);
                        }}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        📄 Download as TXT
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (selectedHistoryLetter) {
                            handleHistoryDownloadPDF(selectedHistoryLetter);
                          } else {
                            handleDownloadPDF();
                          }

                          setShowDownloadOptions(false);
                        }}
                        className="flex w-full items-center gap-3 border-t border-slate-200 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        📕 Download as PDF
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Letter Document */}
            <div className="min-w-0 bg-slate-100 p-2 sm:p-8 dark:bg-slate-950">
              <div className="mx-auto min-h-[700px] w-full max-w-[800px] rounded-sm bg-white px-5 py-8 shadow-lg sm:px-14 sm:py-16">
                <div className="mb-8 border-b border-slate-200 pb-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
                    Cover Letter
                  </p>
                </div>

                {isEditingHistoryLetter ? (
                  <textarea
                    value={editedCoverLetter}
                    onChange={(e) => setEditedCoverLetter(e.target.value)}
                    rows={22}
                    className="min-h-[550px] w-full resize-y border-0 bg-white font-serif text-sm leading-7 text-slate-800 outline-none sm:text-[15px] sm:leading-8"
                    placeholder="Edit your cover letter here..."
                  />
                ) : (
                  <p className="whitespace-pre-wrap break-words font-serif text-sm leading-7 text-slate-800 sm:text-[15px] sm:leading-8">
                    {coverLetter}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
