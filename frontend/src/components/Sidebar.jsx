import React from "react";
import {
  LayoutDashboard,
  Activity,
  History,
  Cpu,
  Radio,
  Layers,
  ShieldCheck,
  ChevronRight
} from "lucide-react";

export default function Sidebar({ activeTab, setActiveTab, backendStatus }) {
  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      badge: "Overview"
    },
    {
      id: "recognition",
      label: "Activity Recognition",
      icon: Activity,
      badge: "Infer"
    },
    {
      id: "history",
      label: "Prediction History",
      icon: History,
      badge: null
    },
    {
      id: "model",
      label: "About Model",
      icon: Cpu,
      badge: "CNN-LSTM"
    },
  ];

  return (
    <aside className="w-64 bg-[#0B0F17] border-r border-[#1F293D] flex flex-col shrink-0 min-h-screen">
      {/* Brand Header */}
      <div className="p-5 border-b border-[#1F293D] flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E2001A] to-[#8A0010] flex items-center justify-center shadow-lg shadow-red-900/40 border border-red-500/30">
            <Radio className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-extrabold text-sm tracking-wider text-white">BOSCH</span>
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-[#E2001A]/20 text-[#E2001A] border border-[#E2001A]/40">
                MOTION AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">HAR Telemetry Suite</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1.5">
        <div className="px-3 pb-2 text-[10px] font-bold tracking-wider uppercase text-slate-400">
          Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-[#182030] text-white border border-[#2F3E5C] shadow-md shadow-black/40"
                  : "text-slate-400 hover:text-slate-200 hover:bg-[#121824]/60"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? "text-[#E2001A]" : "text-slate-400 group-hover:text-slate-300"
                  }`}
                />
                <span>{item.label}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                {item.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-semibold ${
                      isActive
                        ? "bg-[#E2001A]/20 text-red-300 border border-red-500/30"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                <ChevronRight
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isActive ? "text-white translate-x-0.5" : "text-transparent group-hover:text-slate-400"
                  }`}
                />
              </div>
            </button>
          );
        })}
      </nav>

      {/* Hardware & Model Status Pill */}
      <div className="p-4 border-t border-[#1F293D] bg-[#0E131E]/60">
        <div className="industrial-card rounded-xl p-3 border border-[#1F293D]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-slate-300 flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5 text-[#008ECF]" />
              <span>IMU Pipeline</span>
            </span>
            <span className="text-[10px] font-mono text-emerald-400 font-semibold flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span>75w / 25s</span>
            </span>
          </div>
          <div className="text-[11px] text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Features:</span>
              <span className="font-mono text-slate-300">8 Channels</span>
            </div>
            <div className="flex justify-between">
              <span>Model:</span>
              <span className="font-mono text-slate-300">CNN-LSTM</span>
            </div>
            <div className="flex justify-between">
              <span>Scaler:</span>
              <span className="font-mono text-slate-300">StandardScaler</span>
            </div>
          </div>
        </div>

        {/* Security badge */}
        <div className="mt-3 flex items-center justify-center space-x-1.5 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Industrial Grade Precision</span>
        </div>
      </div>
    </aside>
  );
}

