import React from "react";
import {
  Activity,
  Layers,
  Gauge,
  TrendingUp,
  TrendingDown,
  Footprints,
  Armchair,
  User,
  Flame,
  CheckCircle2,
  FileSpreadsheet,
  ArrowRight,
  Zap,
  BarChart3
} from "lucide-react";
import { ACTIVITY_CONFIG } from "../constants/activities";

export default function DashboardOverview({
  latestResult,
  totalPredictionsCount,
  setActiveTab
}) {
  const summary = latestResult?.summary;
  const topActivityName = summary?.most_frequent_activity || "Standing by";
  const firstWindow = latestResult?.windows?.[0];
  const confidence = firstWindow?.confidence_percentage || 0;
  const totalWindows = summary?.total_windows || 0;
  const totalRows = summary?.total_rows || 0;

  const getActivityIcon = (activityName) => {
    switch (activityName) {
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

  const ActivityIcon = getActivityIcon(topActivityName);
  const config = ACTIVITY_CONFIG[topActivityName] || {
    color: "#E2001A",
    bgClass: "bg-red-500/10 text-red-400 border-red-500/30",
  };

  return (
    <div className="space-y-6">
      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Detected Activity */}
        <div className="industrial-card industrial-card-hover rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Detected Motion</span>
            <div className="w-8 h-8 rounded-lg bg-[#182030] flex items-center justify-center text-slate-300">
              <Activity className="w-4 h-4 text-[#E2001A]" />
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center border shadow-md"
              style={{
                backgroundColor: `${config.color}15`,
                borderColor: `${config.color}40`,
                color: config.color,
              }}
            >
              <ActivityIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-lg font-bold text-white leading-tight">
                {topActivityName}
              </div>
              <div className="text-xs text-slate-400 font-mono mt-0.5">
                {summary ? "Top Modal Class" : "Awaiting Telemetry"}
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#1F293D] flex items-center justify-between text-xs text-slate-400">
            <span>Window Classification</span>
            <span className="font-mono text-emerald-400 font-semibold">Active</span>
          </div>
        </div>

        {/* Card 2: Confidence Score */}
        <div className="industrial-card industrial-card-hover rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Model Confidence</span>
            <div className="w-8 h-8 rounded-lg bg-[#182030] flex items-center justify-center text-slate-300">
              <Gauge className="w-4 h-4 text-[#008ECF]" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white font-mono">
              {summary ? `${confidence.toFixed(1)}%` : "0.0%"}
            </span>
            <span className="text-xs font-semibold text-emerald-400">
              {summary ? (confidence > 80 ? "High Fidelity" : "Moderate") : "Idle"}
            </span>
          </div>
          <div className="w-full bg-[#1F293D] h-2 rounded-full overflow-hidden mt-3">
            <div
              className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-emerald-500 to-[#008ECF]"
              style={{ width: `${confidence}%` }}
            ></div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#1F293D] flex items-center justify-between text-xs text-slate-400">
            <span>Softmax Probability</span>
            <span className="font-mono text-slate-300">{summary ? `Window 1` : "N/A"}</span>
          </div>
        </div>

        {/* Card 3: Windows Processed */}
        <div className="industrial-card industrial-card-hover rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Windows Processed</span>
            <div className="w-8 h-8 rounded-lg bg-[#182030] flex items-center justify-center text-slate-300">
              <Layers className="w-4 h-4 text-amber-400" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white font-mono">
              {totalWindows}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              windows
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Derived from <span className="font-mono text-slate-200 font-semibold">{totalRows}</span> raw sensor samples.
          </p>
          <div className="mt-4 pt-3 border-t border-[#1F293D] flex items-center justify-between text-xs text-slate-400">
            <span>Stride Parameter</span>
            <span className="font-mono text-slate-300">25 rows</span>
          </div>
        </div>

        {/* Card 4: Total Prediction Sessions */}
        <div className="industrial-card industrial-card-hover rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Inference Sessions</span>
            <div className="w-8 h-8 rounded-lg bg-[#182030] flex items-center justify-center text-slate-300">
              <Zap className="w-4 h-4 text-purple-400" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white font-mono">
              {totalPredictionsCount}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              batches
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Full batch inference executed with zero data loss.
          </p>
          <div className="mt-4 pt-3 border-t border-[#1F293D] flex items-center justify-between text-xs text-slate-400">
            <span>Hardware Target</span>
            <span className="font-mono text-slate-300">Bosch IMU 6-DOF</span>
          </div>
        </div>
      </div>

      {/* Main Banner / Quick Start */}
      {!latestResult ? (
        <div className="industrial-card rounded-2xl p-8 border border-[#1F293D] text-center relative overflow-hidden">
          <div className="max-w-xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#E2001A]/20 to-[#005691]/20 border border-[#E2001A]/30 flex items-center justify-center mx-auto text-[#E2001A]">
              <FileSpreadsheet className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-white">
              Ready for IMU Telemetry Classification
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Upload your Bosch IMU accelerometer (<code className="text-[#008ECF]">ax, ay, az</code>) and gyroscope (<code className="text-[#008ECF]">gx, gy, gz</code>) CSV data. The CNN-LSTM network will calculate magnitude features, apply StandardScaler normalization, and generate windowed activity predictions.
            </p>
            <div className="pt-2">
              <button
                onClick={() => setActiveTab("recognition")}
                className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#E2001A] to-[#B50015] hover:from-[#C00016] hover:to-[#960011] text-white font-semibold text-sm shadow-lg shadow-red-900/30 transition-all transform hover:scale-[1.02]"
              >
                <span>Upload CSV Dataset</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="industrial-card rounded-2xl p-6 border border-[#1F293D]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2.5">
              <BarChart3 className="w-5 h-5 text-[#E2001A]" />
              <h3 className="font-bold text-white text-base">Latest Batch Summary: {latestResult.filename}</h3>
            </div>
            <button
              onClick={() => setActiveTab("recognition")}
              className="text-xs font-semibold text-[#008ECF] hover:underline flex items-center space-x-1"
            >
              <span>View Full Analytics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Object.entries(summary?.activity_distribution || {}).map(([act, count]) => {
              const cfg = ACTIVITY_CONFIG[act] || { color: "#64748B" };
              const percent = summary?.activity_percentages?.[act] || 0;
              return (
                <div key={act} className="bg-[#121824] p-3.5 rounded-xl border border-[#1F293D]">
                  <div className="text-[11px] text-slate-400 font-medium truncate">{act}</div>
                  <div className="text-lg font-bold text-white font-mono mt-1">{count} <span className="text-xs text-slate-500 font-normal">w</span></div>
                  <div className="text-xs font-semibold mt-0.5" style={{ color: cfg.color }}>
                    {percent}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

