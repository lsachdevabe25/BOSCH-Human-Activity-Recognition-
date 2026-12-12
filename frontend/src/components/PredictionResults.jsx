import React, { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Footprints,
  Armchair,
  User,
  Flame,
  Activity,
  CheckCircle2,
  PieChart as PieIcon,
  Table as TableIcon,
  ChevronLeft,
  ChevronRight,
  Filter,
  BarChart2
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";
import { ACTIVITY_CONFIG, ALL_ACTIVITIES } from "../constants/activities";

export default function PredictionResults({ result }) {
  const [activeWindowIndex, setActiveWindowIndex] = useState(0);
  const [tablePage, setTablePage] = useState(1);
  const [filterClass, setFilterClass] = useState("all");
  const pageSize = 8;

  if (!result || !result.summary) {
    return null;
  }

  const { summary, windows, filename } = result;
  const mostFrequentActivity = summary.most_frequent_activity;
  const currentWindow = windows[activeWindowIndex] || windows[0];

  const getActivityIcon = (name) => {
    switch (name) {
      case "Walking Upstairs":
        return TrendingUp;
      case "Walking Downstairs":
        return TrendingDown;
      case "Walking":
        return Footprints;
      case "Sitting":
        return Armchair;
      case "Standing":
        return User;
      case "Jogging":
        return Flame;
      default:
        return Activity;
    }
  };

  const HeroIcon = getActivityIcon(mostFrequentActivity);
  const heroConfig = ACTIVITY_CONFIG[mostFrequentActivity] || {
    color: "#E2001A",
    bgClass: "bg-red-500/10 text-red-400 border-red-500/30",
    description: "Motion telemetry classified by deep neural network."
  };

  // Pie chart data
  const pieData = Object.entries(summary.activity_distribution || {})
    .filter(([_, count]) => count > 0)
    .map(([activity, count]) => ({
      name: activity,
      value: count,
      percentage: summary.activity_percentages?.[activity] || 0,
      color: ACTIVITY_CONFIG[activity]?.color || "#64748B",
    }));

  // Filtered table rows
  const filteredWindows = windows.filter((w) => {
    if (filterClass === "all") return true;
    return w.predicted_activity === filterClass;
  });

  const totalPages = Math.ceil(filteredWindows.length / pageSize) || 1;
  const paginatedWindows = filteredWindows.slice(
    (tablePage - 1) * pageSize,
    tablePage * pageSize
  );

  return (
    <div className="space-y-6">
      {/* Hero: Prominent Detected Activity */}
      <div className="industrial-card rounded-2xl p-6 sm:p-8 border border-[#1F293D] relative overflow-hidden">
        <div
          className="absolute -right-16 -top-16 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: heroConfig.color }}
        ></div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center space-x-5">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center border-2 shadow-xl shadow-black/50 shrink-0"
              style={{
                backgroundColor: `${heroConfig.color}15`,
                borderColor: `${heroConfig.color}50`,
                color: heroConfig.color,
              }}
            >
              <HeroIcon className="w-10 h-10" />
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs uppercase font-extrabold tracking-widest text-slate-400">
                  Dominant Activity
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#182030] text-slate-300 border border-[#2F3E5C]">
                  {filename}
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
                {mostFrequentActivity}
              </h2>
              <p className="text-xs text-slate-400 mt-1 max-w-lg">
                {heroConfig.description}
              </p>
            </div>
          </div>

          <div className="flex md:flex-col items-center md:items-end justify-between w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-[#1F293D]">
            <div className="text-left md:text-right">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Window 1 Confidence
              </span>
              <span className="text-3xl font-extrabold font-mono text-emerald-400">
                {currentWindow.confidence_percentage}%
              </span>
            </div>
            <div className="text-left md:text-right mt-2 text-xs text-slate-400">
              <span>Classified over </span>
              <span className="font-mono text-white font-bold">{summary.total_windows}</span>
              <span> windows</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Probability Bars & Distribution Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 6 Activity Probability Bars (Window-specific) */}
        <div className="lg:col-span-7 industrial-card rounded-2xl p-6 border border-[#1F293D] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <BarChart2 className="w-5 h-5 text-[#008ECF]" />
                <h3 className="font-bold text-white text-base">Class Probabilities (Window #{currentWindow.window_number})</h3>
              </div>

              {/* Window Selector */}
              {windows.length > 1 && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setActiveWindowIndex((prev) => Math.max(0, prev - 1))}
                    disabled={activeWindowIndex === 0}
                    className="p-1 rounded bg-[#182030] border border-[#2F3E5C] text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#222C42]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono text-slate-300">
                    {activeWindowIndex + 1} / {windows.length}
                  </span>
                  <button
                    onClick={() => setActiveWindowIndex((prev) => Math.min(windows.length - 1, prev + 1))}
                    disabled={activeWindowIndex === windows.length - 1}
                    className="p-1 rounded bg-[#182030] border border-[#2F3E5C] text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#222C42]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-3.5">
              {ALL_ACTIVITIES.map((activity) => {
                const prob = currentWindow.probabilities?.[activity] || 0;
                const percent = (prob * 100).toFixed(1);
                const isTop = activity === currentWindow.predicted_activity;
                const cfg = ACTIVITY_CONFIG[activity] || { color: "#64748B" };
                const Icon = getActivityIcon(activity);

                return (
                  <div key={activity} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <Icon className="w-3.5 h-3.5" style={{ color: cfg.color }} />
                        <span className={`font-semibold ${isTop ? "text-white" : "text-slate-400"}`}>
                          {activity}
                        </span>
                        {isTop && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 font-mono font-bold">
                            TOP
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-xs font-bold text-slate-200">
                        {percent}%
                      </span>
                    </div>

                    <div className="w-full bg-[#1F293D] h-2.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${percent}%`,
                          backgroundColor: cfg.color,
                          boxShadow: isTop ? `0 0 10px ${cfg.color}80` : "none",
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#1F293D] flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>Range: Rows [{currentWindow.row_range.start}..{currentWindow.row_range.end}]</span>
            <span>Softmax Activation</span>
          </div>
        </div>

        {/* Right: Activity Distribution Donut Chart */}
        <div className="lg:col-span-5 industrial-card rounded-2xl p-6 border border-[#1F293D] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <PieIcon className="w-5 h-5 text-[#E2001A]" />
              <h3 className="font-bold text-white text-base">Activity Distribution</h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">Across All Windows</span>
          </div>

          <div className="h-60 w-full flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#0B0F17" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#121824",
                      borderColor: "#1F293D",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                      fontFamily: "monospace",
                    }}
                    formatter={(val, name, item) => [`${val} windows (${item.payload.percentage}%)`, name]}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    formatter={(value) => <span className="text-[11px] text-slate-300 font-medium">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-slate-500">No distribution data</div>
            )}
          </div>

          <div className="mt-2 pt-3 border-t border-[#1F293D] flex items-center justify-between text-xs text-slate-400">
            <span>Window Size: 75 samples</span>
            <span>Stride: 25 samples</span>
          </div>
        </div>
      </div>

      {/* Table: Window-by-Window Predictions */}
      <div className="industrial-card rounded-2xl p-6 border border-[#1F293D]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center space-x-2.5">
            <TableIcon className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="font-bold text-white text-base">Window Prediction Breakdown</h3>
              <p className="text-xs text-slate-400">
                Detailed sliding window outputs ({filteredWindows.length} of {windows.length} windows shown)
              </p>
            </div>
          </div>

          {/* Filter Dropdown */}
          <div className="flex items-center space-x-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterClass}
              onChange={(e) => {
                setFilterClass(e.target.value);
                setTablePage(1);
              }}
              className="bg-[#182030] text-xs font-semibold text-slate-300 border border-[#2F3E5C] rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#E2001A]"
            >
              <option value="all">All Activities</option>
              {ALL_ACTIVITIES.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto rounded-xl border border-[#1F293D]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#121824] text-slate-400 uppercase tracking-wider font-semibold border-b border-[#1F293D]">
              <tr>
                <th className="py-3 px-4">Window</th>
                <th className="py-3 px-4">Row Range</th>
                <th className="py-3 px-4">Predicted Activity</th>
                <th className="py-3 px-4">Confidence</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F293D]">
              {paginatedWindows.map((w) => {
                const cfg = ACTIVITY_CONFIG[w.predicted_activity] || { color: "#64748B" };
                const Icon = getActivityIcon(w.predicted_activity);
                const isSelected = w.window_number - 1 === activeWindowIndex;

                return (
                  <tr
                    key={w.window_number}
                    className={`hover:bg-[#182030]/60 transition-colors ${
                      isSelected ? "bg-[#182030] font-semibold" : ""
                    }`}
                  >
                    <td className="py-3 px-4 font-mono font-bold text-white">
                      #{w.window_number}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400">
                      [{w.row_range.start} &rarr; {w.row_range.end}]
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold"
                        style={{
                          backgroundColor: `${cfg.color}15`,
                          borderColor: `${cfg.color}40`,
                          color: cfg.color
                        }}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{w.predicted_activity}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-200">
                      {w.confidence_percentage}%
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setActiveWindowIndex(w.window_number - 1)}
                        className={`text-xs px-2.5 py-1 rounded-md transition-colors ${
                          isSelected
                            ? "bg-[#E2001A] text-white"
                            : "bg-[#1F293D] text-slate-300 hover:bg-[#2F3E5C]"
                        }`}
                      >
                        {isSelected ? "Active" : "Inspect"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Table Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 text-xs text-slate-400">
            <span>
              Page {tablePage} of {totalPages}
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setTablePage((p) => Math.max(1, p - 1))}
                disabled={tablePage === 1}
                className="px-3 py-1.5 rounded-lg bg-[#182030] border border-[#2F3E5C] text-slate-300 disabled:opacity-40 hover:bg-[#222C42]"
              >
                Previous
              </button>
              <button
                onClick={() => setTablePage((p) => Math.min(totalPages, p + 1))}
                disabled={tablePage === totalPages}
                className="px-3 py-1.5 rounded-lg bg-[#182030] border border-[#2F3E5C] text-slate-300 disabled:opacity-40 hover:bg-[#222C42]"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

