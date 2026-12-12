import React from "react";
import {
  Cpu,
  Layers,
  Activity,
  Binary,
  Compass,
  Zap,
  CheckCircle2,
  GitBranch,
  ShieldAlert
} from "lucide-react";
import { ACTIVITY_CONFIG } from "../constants/activities";

export default function AboutModel() {
  const pipelineSteps = [
    {
      title: "1. Raw Bosch IMU Telemetry",
      desc: "Captures 6-DOF inertial streams: tri-axial accelerometer (ax, ay, az) and tri-axial gyroscope (gx, gy, gz) in raw integer LSB units.",
      badge: "6 Channels"
    },
    {
      title: "2. Kinematic Magnitude Synthesis",
      desc: "Computes rotation-invariant scalar magnitudes: acc_mag = sqrt(ax² + ay² + az²) and gyro_mag = sqrt(gx² + gy² + gz²).",
      badge: "8 Features Total"
    },
    {
      title: "3. StandardScaler Normalization",
      desc: "Applies offline-fitted StandardScaler parameters (mean & standard deviation) to normalize features to zero mean and unit variance.",
      badge: "z = (x - μ) / σ"
    },
    {
      title: "4. Sliding Window Segmentation",
      desc: "Segments normalized time series into temporal frames of 75 samples with a stride of 25 samples (66.7% temporal overlap).",
      badge: "Shape: (75, 8)"
    },
    {
      title: "5. Spatial 1D-CNN Feature Extraction",
      desc: "Two Conv1D layers (64 & 128 filters with ReLU and BatchNorm) extract localized sensor correlations and peak frequencies.",
      badge: "Conv1D + MaxPool"
    },
    {
      title: "6. Temporal LSTM Sequence Modeling",
      desc: "A 96-unit Long Short-Term Memory layer captures recurrent temporal dependencies and transitional cadence over time.",
      badge: "LSTM (96 units)"
    },
    {
      title: "7. Dense Classification & Softmax",
      desc: "Fully connected dense layers with dropout (0.3 & 0.2) project representations to 6 activity classes with normalized probabilities.",
      badge: "Softmax Output (6)"
    }
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Overview Card */}
      <div className="industrial-card rounded-2xl p-6 sm:p-8 border border-[#1F293D] relative overflow-hidden">
        <div className="flex items-start space-x-5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#E2001A] to-[#005691] flex items-center justify-center text-white shrink-0 shadow-lg shadow-black/50 border border-white/10">
            <Cpu className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs uppercase font-extrabold tracking-widest text-[#E2001A]">
                Model Architecture
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#182030] text-slate-300 border border-[#2F3E5C]">
                Sequential Keras 3.15
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white mt-1">
              Hybrid CNN-LSTM Deep Inertial Classifier
            </h2>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Designed specifically for wearable and industrial Bosch Inertial Measurement Units (IMUs), this hybrid neural network combines 1D Convolutional layers for localized cross-channel pattern detection with recurrent LSTM cells to model temporal movement rhythm and body posture.
            </p>
          </div>
        </div>
      </div>

      {/* Model Spec Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="industrial-card rounded-xl p-4 border border-[#1F293D]">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Input Tensor</span>
          <p className="text-xl font-bold font-mono text-white mt-1">(None, 75, 8)</p>
          <p className="text-[11px] text-slate-400 mt-1">75 steps &times; 8 channels</p>
        </div>
        <div className="industrial-card rounded-xl p-4 border border-[#1F293D]">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Output Classes</span>
          <p className="text-xl font-bold font-mono text-emerald-400 mt-1">6 Activities</p>
          <p className="text-[11px] text-slate-400 mt-1">Softmax probability vector</p>
        </div>
        <div className="industrial-card rounded-xl p-4 border border-[#1F293D]">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Windowing</span>
          <p className="text-xl font-bold font-mono text-[#008ECF] mt-1">75 w / 25 s</p>
          <p className="text-[11px] text-slate-400 mt-1">66.7% sliding overlap</p>
        </div>
        <div className="industrial-card rounded-xl p-4 border border-[#1F293D]">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Scaler Target</span>
          <p className="text-xl font-bold font-mono text-amber-400 mt-1">StandardScaler</p>
          <p className="text-[11px] text-slate-400 mt-1">8 offline fitted parameters</p>
        </div>
      </div>

      {/* Pipeline Steps */}
      <div className="industrial-card rounded-2xl p-6 border border-[#1F293D]">
        <h3 className="text-base font-bold text-white mb-4 flex items-center space-x-2">
          <GitBranch className="w-5 h-5 text-[#E2001A]" />
          <span>End-to-End Processing Pipeline</span>
        </h3>

        <div className="space-y-4">
          {pipelineSteps.map((step, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-[#121824] border border-[#1F293D] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#2F3E5C] transition-colors"
            >
              <div className="space-y-1">
                <div className="text-sm font-bold text-white">{step.title}</div>
                <div className="text-xs text-slate-400">{step.desc}</div>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-[#182030] text-slate-300 border border-[#2F3E5C] shrink-0 self-start sm:self-center font-semibold">
                {step.badge}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recognized Activity Classes */}
      <div className="industrial-card rounded-2xl p-6 border border-[#1F293D]">
        <h3 className="text-base font-bold text-white mb-4 flex items-center space-x-2">
          <Activity className="w-5 h-5 text-emerald-400" />
          <span>Recognized Bosch Activity Classes</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(ACTIVITY_CONFIG).map(([name, conf]) => (
            <div
              key={name}
              className="p-3.5 rounded-xl bg-[#121824] border border-[#1F293D] flex items-center space-x-3"
            >
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${conf.color}20`, color: conf.color }}
              >
                <span className="font-mono font-bold text-xs">#{conf.id}</span>
              </div>
              <div>
                <div className="text-xs font-bold text-white">{name}</div>
                <div className="text-[10px] text-slate-400 font-mono">Class Index: {conf.id}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

