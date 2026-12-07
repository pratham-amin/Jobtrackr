
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import API_URL from "../config/api";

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
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-center dark:bg-slate-950">
        <p className="text-slate-700 dark:text-slate-300">
          Loading application...
        </p>
      </main>
    );
  }

  if (error || !application) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 text-center dark:bg-slate-950">
        <div className="w-full max-w-3xl">
          <p className="mb-4 text-red-600">
            {error || "Application not found."}
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-slate-50 px-3 py-5 text-slate-900 dark:bg-slate-950 dark:text-white sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-5 flex items-center justify-start sm:mb-8">
          <Link
            to="/dashboard"
            className="inline-flex w-full items-center justify-center rounded-lg bg-slate-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 sm:w-auto sm:px-5 sm:py-3 dark:bg-slate-800 dark:hover:bg-slate-700"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8 dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-6 min-w-0">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Application Details
            </p>

            <h1 className="mt-2 break-words text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              {application.role}
            </h1>

            <p className="mt-1 break-words text-base text-slate-600 sm:text-lg dark:text-slate-400">
              {application.company}
            </p>

            <span className="mt-4 inline-block max-w-full break-words rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
              {application.status}
            </span>
          </div>

          <div className="min-w-0 space-y-5 border-t border-slate-200 pt-6 dark:border-slate-700">
            <Detail
              label="Application Date"
              value={application.application_date}
            />
            <Detail
              label="Job Posting URL"
              value={application.job_url}
            />
            <Detail
              label="Description"
              value={application.description}
              vertical
            />
            <Detail
              label="Notes"
              value={application.notes}
              vertical
            />
            <Detail
              label="Created At"
              value={application.created_at}
            />
            <Detail
              label="Last Updated"
              value={application.updated_at}
            />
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
    <div className={`min-w-0 ${vertical ? "space-y-2" : ""}`}>
      <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400">
        {label}
      </h2>

      {label === "Job Posting URL" && value ? (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block max-w-full break-all text-blue-600 hover:underline dark:text-blue-400"
        >
          {value}
        </a>
      ) : (
        <p className="mt-1 whitespace-pre-wrap break-words text-slate-800 dark:text-slate-200">
          {displayValue || "Not provided"}
        </p>
      )}
    </div>
  );
}

export default ApplicationDetails;
