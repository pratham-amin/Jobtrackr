import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import API_URL from '../config/api';

type Application = {
  id: number;
  company: string;
  role: string;
  status: string;
  application_date: string | null;
  job_url: string | null;
  description: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

function ApplicationDetails() {
  const { id } = useParams<{ id: string }>();

  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchApplication() {
      try {
        const response = await fetch(`${API_URL}/applications/${id}`, {
          credentials: "include",
        });

        if (response.status === 401) {
          window.location.href = "/login";
          return;
        }

        if (!response.ok) {
          throw new Error("Application not found.");
        }

        const data: Application = await response.json();
        setApplication(data);
      } catch (err) {
        console.error(err);
        setError("Unable to load application details.");
      } finally {
        setLoading(false);
      }
    }

    void fetchApplication();
  }, [id]);

  if (loading) {
    return <p className="p-8 text-center">Loading application...</p>;
  }

  if (error || !application) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <p className="mb-4 text-red-600">
          {error || "Application not found."}
        </p>
        <Link to="/dashboard" className="text-blue-600 hover:underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 text-slate-900 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 flex items-center justify-between py-2">
        <Link
          to="/dashboard"
          className="absolute right-6 top-6 m-20 mx-8 rounded-lg bg-slate-800 px-4 py-4 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
        >
          ← Back to Dashboard
        </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-6">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Application Details
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
              {application.role}
            </h1>
            <p className="mt-1 text-lg text-slate-600 dark:text-slate-400">
              {application.company}
            </p>
            <span className="mt-4 inline-block rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700 dark:text-slate-800 ">
              {application.status}
            </span>
          </div>

          <div className="space-y-5 border-t border-slate-200 pt-6">
            <Detail label="Application Date" value={application.application_date} />
            <Detail label="Job Posting URL" value={application.job_url} />
            <Detail label="Description" value={application.description} vertical />
            <Detail label="Notes" value={application.notes} vertical />
            <Detail label="Created At" value={application.created_at} />
            <Detail label="Last Updated" value={application.updated_at} />
          </div>
        </div>
      </div>
    </main>
  );
}

function Detail({
  label,
  value,
  vertical = false,
}: {
  label: string;
  value: string | null;
  vertical?: boolean;
}) {
  const displayValue =
    label === "Application Date" && value
      ? value.split("T")[0].split("-").reverse().join("-")
      : value;

  return (
    <div className={vertical ? "space-y-2" : ""}>
      <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400">
        {label}
      </h2>

      {label === "Job Posting URL" && value ? (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block break-all text-blue-600 hover:underline dark:text-blue-400"
        >
          {value}
        </a>
      ) : (
        <p className="mt-1 whitespace-pre-wrap wrap-break-word text-slate-800 dark:text-slate-200">
          {displayValue || "Not provided"}
        </p>
      )}
    </div>
  );
}

export default ApplicationDetails;