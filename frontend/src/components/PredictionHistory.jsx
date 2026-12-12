import React from "react";
import {
  History,
  Trash2,
  Calendar,
  FileSpreadsheet,
  CheckCircle2,
  ExternalLink,
  Layers,
  ArrowRight
} from "lucide-react";
import { ACTIVITY_CONFIG } from "../constants/activities";

export default function PredictionHistory({
  history,
  onSelectRun,
  onClearHistory,
  setActiveTab
}) {
  if (!history || history.length === 0) {
    return (
      <div className="industrial-card rounded-2xl p-12 text-center border border-[#1F293D] max-w-xl mx-auto space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#182030] flex items-center justify-center mx-auto text-slate-400 border border-[#2F3E5C]">
          <History className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-white">No Prediction History Yet</h3>
        <p className="text-xs text-slate-400">
          Inference sessions will be automatically logged here. Upload an IMU CSV dataset to classify your first batch.
        </p>
        <div>
          <button
            onClick={() => setActiveTab("recognition")}
            className="px-4 py-2 rounded-xl bg-[#E2001A] text-white text-xs font-semibold hover:bg-[#C00016] transition-colors"
          >
            Go to Activity Recognition
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <History className="w-5 h-5 text-[#E2001A]" />
            <span>Session Logs ({history.length})</span>
          </h2>
          <p className="text-xs text-slate-400">
            Past CSV classifications and detected motion states
          </p>
        </div>

        <button
          onClick={onClearHistory}
          className="px-3 py-1.5 rounded-lg border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 text-xs font-semibold flex items-center space-x-1.5 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Logs</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {history.map((item, idx) => {
          const topActivity = item.result?.summary?.most_frequent_activity || "Unknown";
          const cfg = ACTIVITY_CONFIG[topActivity] || { color: "#64748B" };
          const firstConf = item.result?.windows?.[0]?.confidence_percentage || 0;
          const windowsCount = item.result?.summary?.total_windows || 0;
          const rowsCount = item.result?.summary?.total_rows || 0;

          return (
            <div
              key={item.id || idx}
              className="industrial-card industrial-card-hover rounded-2xl p-5 border border-[#1F293D] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span className="flex items-center space-x-1 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                  </span>
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#182030] text-slate-300">
                    {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center space-x-2 mb-3">
                  <FileSpreadsheet className="w-4 h-4 text-[#008ECF] shrink-0" />
                  <span className="text-sm font-bold text-white truncate" title={item.filename}>
                    {item.filename}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#121824] border border-[#1F293D] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Predicted Motion:</span>
                    <span className="font-bold text-xs" style={{ color: cfg.color }}>
                      {topActivity}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Confidence (w1):</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {firstConf}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Windows / Rows:</span>
                    <span className="font-mono text-slate-300">
                      {windowsCount} w / {rowsCount} r
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#1F293D] flex justify-end">
                <button
                  onClick={() => {
                    onSelectRun(item.result);
                    setActiveTab("recognition");
                  }}
                  className="text-xs font-semibold text-[#008ECF] hover:text-[#00A3EC] flex items-center space-x-1"
                >
                  <span>Load Results</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

