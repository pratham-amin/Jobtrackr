
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import {
  BriefcaseBusiness,
  Activity,
  CalendarCheck,
  Trophy,
  XCircle,
  ChartNoAxesCombined,
  PieChartIcon
} from "lucide-react";

type Application = {
  id: number;
  company: string;
  role: string;
  status: string;
  application_date?: string | null;
};

type AnalyticsProps = {
  applications: Application[];
};



function Analytics({ applications }: AnalyticsProps) {

  
  const totalApplications = applications.length;

  const interviewCount = applications.filter(
    (app) => app.status.toLowerCase() === "interview"
  ).length;

  const offerCount = applications.filter(
    (app) => app.status.toLowerCase() === "offer"
  ).length;

  const interviewRate =
    totalApplications > 0
      ? ((interviewCount / totalApplications) * 100).toFixed(1)
      : "0.0";

  const offerRate =
    totalApplications > 0
      ? ((offerCount / totalApplications) * 100).toFixed(1)
      : "0.0";

  const activeCount = applications.filter((app) =>
  ["saved", "applied", "interview"].includes(app.status.toLowerCase())
).length;

const rejectedCount = applications.filter(
  (app) => app.status.toLowerCase() === "rejected"
).length;

const rejectionRate =
  totalApplications > 0
    ? ((rejectedCount / totalApplications) * 100).toFixed(1)
    : "0.0";

  const statuses = ["Saved", "Applied", "Interview", "Offer", "Rejected"];
  const COLORS = ["#94a3b8", "#3b82f6", "#f59e0b", "#22c55e", "#ef4444"];

  const chartData = statuses.map((status) => ({
    name: status,
    value: applications.filter(
      (app) => app.status.toLowerCase() === status.toLowerCase()
    ).length,
  }));


const monthlyData = applications.reduce(
  (acc, app) => {
    if (!app.application_date) return acc;

    const dateString = app.application_date.slice(0, 10);
    const [year, month] = dateString.split("-").map(Number);

    if (!year || !month || month < 1 || month > 12) return acc;

    const key = `${year}-${String(month).padStart(2, "0")}`;
    const existing = acc.find((item) => item.key === key);

    if (existing) {
      existing.applications += 1;
    } else {
      acc.push({
        key,
        month: new Date(year, month - 1, 1).toLocaleString("en-AU", {
          month: "short",
          year: "numeric",
        }),
        applications: 1,
      });
    }

    return acc;
  },
  [] as { key: string; month: string; applications: number }[]
);

monthlyData.sort((a, b) => a.key.localeCompare(b.key));


const stats = [
  {
    title: "Total Applications",
    value: totalApplications,
    icon: BriefcaseBusiness,
    color: "text-blue-600",
    background: "bg-blue-50 dark:bg-blue-900/30",
  },
  {
    title: "Active Applications",
    value: activeCount,
    icon: Activity,
    color: "text-indigo-600",
    background: "bg-indigo-50 dark:bg-indigo-900/30",
  },
  {
    title: "Interview Rate",
    value: `${interviewRate}%`,
    icon: CalendarCheck,
    color: "text-amber-600",
    background: "bg-amber-50 dark:bg-amber-900/30",
  },
  {
    title: "Offer Rate",
    value: `${offerRate}%`,
    icon: Trophy,
    color: "text-green-600",
    background: "bg-green-50 dark:bg-green-900/30",
  },
  {
    title: "Rejection Rate",
    value: `${rejectionRate}%`,
    icon: XCircle,
    color: "text-rose-600",
    background: "bg-rose-50 dark:bg-rose-900/30",
  },
];

  return (
    <section className="mb-8 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Analytics Overview
        </h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Track your job application progress.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="group rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-800"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className={`rounded-lg p-3 ${stat.background}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>

                <span className={`text-3xl font-bold ${stat.color}`}>
                  {stat.value}
                </span>
              </div>

              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {stat.title}
              </p>
            </div>
          ))}
        </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-2 dark:bg-blue-900/30">
            <PieChartIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>

          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Applications by Status
          </h3>
        </div>

        {totalApplications === 0 ? (
          <p className="py-12 text-center text-gray-500 dark:text-gray-400">
            Add applications to see your analytics.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                    data={chartData.filter((item) => item.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={{ fill: "#94a3b8" }}
                >
                {chartData
                  .filter((item) => item.value > 0)
                  .map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[statuses.indexOf(entry.name)]}
                    />
                  ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "1px solid #475569",
                  borderRadius: "8px",
                  color: "#ffffff",
                }}
                itemStyle={{ color: "#ffffff" }}
              />
              <Legend
                wrapperStyle={{ color: "#cbd5e1" }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-lg bg-indigo-50 p-2 dark:bg-indigo-900/30">
                    <ChartNoAxesCombined className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Application Trends
                  </h3>
                </div>

          {monthlyData.length === 0 ? (
            <p className="py-12 text-center text-gray-500 dark:text-gray-400">
              Add application dates to view your trends.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                            <XAxis dataKey="month" stroke="#94a3b8" />
                            <YAxis allowDecimals={false} stroke="#94a3b8" />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "#1e293b",
                                border: "1px solid #475569",
                                borderRadius: "8px",
                                color: "#ffffff",
                              }}
                            />
                <Bar
                  dataKey="applications"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
    </section>
  );
}



export default Analytics;
