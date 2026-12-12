import React from "react";
import {
  Server,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Layers,
  Sparkles
} from "lucide-react";

export default function Header({
  activeTab,
  backendStatus,
  isCheckingHealth,
  onRefreshHealth
}) {
  const titles = {
    dashboard: "Operations & Analytics Dashboard",
    recognition: "Human Activity Recognition (HAR)",
    history: "Inference History & Session Logs",
    model: "CNN-LSTM Neural Network Architecture"
  };

  const subtitles = {
    dashboard: "Real-time sensor telemetry synthesis, activity detection, and motion analytics",
    recognition: "Upload raw Bosch IMU tri-axial accelerometer and gyroscope data for sliding-window inference",
    history: "Review past batch inference sessions and window distribution logs",
    model: "Deep dive into model hyperparameters, spatial 1D-CNN filters, and temporal LSTM recurrent cells"
  };

  return (
    <header className="h-20 bg-[#0B0F17]/90 backdrop-blur-md border-b border-[#1F293D] px-8 flex items-center justify-between sticky top-0 z-30">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center space-x-2.5">
          <span>{titles[activeTab] || "Bosch Motion AI"}</span>
          <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-[#1F293D] text-slate-300 border border-[#2F3E5C]">
            v2.16
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          {subtitles[activeTab]}
        </p>
      </div>

      <div className="flex items-center space-x-4">
        {/* Backend Connectivity Status Pill */}
        <div className="flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full bg-[#121824] border border-[#1F293D] shadow-inner">
          <div className="flex items-center space-x-2">
            <span className="relative flex h-2.5 w-2.5">
              {backendStatus.connected ? (
                <>
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </>
              ) : (
                <>
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                </>
              )}
            </span>
            <span className="text-xs font-medium text-slate-300">
              {backendStatus.connected ? "FastAPI Live" : "Backend Offline"}
            </span>
          </div>

          <span className="text-slate-600">|</span>

          <span className="text-[11px] font-mono text-slate-400">
            127.0.0.1:8000
          </span>

          <button
            onClick={onRefreshHealth}
            disabled={isCheckingHealth}
            title="Refresh backend status"
            className="p-1 text-slate-400 hover:text-white rounded hover:bg-[#1F293D] transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isCheckingHealth ? "animate-spin text-[#E2001A]" : ""}`} />
          </button>
        </div>

        {/* Status Info Chips */}
        {backendStatus.connected && backendStatus.data?.details && (
          <div className="hidden lg:flex items-center space-x-2">
            <div className="px-2.5 py-1 rounded-lg bg-[#182030] border border-[#2F3E5C] text-[11px] font-mono text-slate-300 flex items-center space-x-1.5">
              <Cpu className="w-3.5 h-3.5 text-[#008ECF]" />
              <span>{backendStatus.data.details.model_name || "sequential_2"}</span>
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-[#182030] border border-[#2F3E5C] text-[11px] font-mono text-slate-300 flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>6 Classes</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

