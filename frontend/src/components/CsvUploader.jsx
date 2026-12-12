import React, { useState, useRef } from "react";
import {
  UploadCloud,
  FileCheck,
  FileSpreadsheet,
  AlertCircle,
  Play,
  RotateCcw,
  Sparkles,
  Info,
  CheckCircle2
} from "lucide-react";

export default function CsvUploader({
  selectedFile,
  setSelectedFile,
  onPredict,
  isPredicting,
  error,
  setError
}) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    setError(null);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      validateAndSetFile(file);
    }
  };

  const handleFileInputChange = (e) => {
    setError(null);
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      validateAndSetFile(file);
    }
  };

  const validateAndSetFile = (file) => {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Only CSV files (.csv) are accepted. Please choose a valid telemetry file.");
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    setError(null);
  };

  // Sample CSV generator for instant user testing
  const handleLoadSample = (sampleType) => {
    setError(null);
    // Bosch IMU typical values for different activities
    let sampleContent = "ax,ay,az,gx,gy,gz\n";
    const numRows = 100; // >= 75 rows

    for (let i = 0; i < numRows; i++) {
      let ax = 0, ay = 0, az = 0, gx = 0, gy = 0, gz = 0;
      if (sampleType === "jogging") {
        // High magnitude vibrations
        const angle = (i * 0.4);
        ax = Math.round(Math.sin(angle) * 18000 + 1200);
        ay = Math.round(Math.cos(angle) * 22000 + 4000);
        az = Math.round(Math.sin(angle * 2) * 14000 - 3000);
        gx = Math.round(Math.cos(angle) * 8000);
        gy = Math.round(Math.sin(angle) * 9500);
        gz = Math.round(Math.cos(angle * 2) * 6000);
      } else if (sampleType === "sitting") {
        // Static gravitational alignment (1g on vertical axis)
        ax = Math.round(-800 + (Math.random() - 0.5) * 60);
        ay = Math.round(15800 + (Math.random() - 0.5) * 80);
        az = Math.round(-2500 + (Math.random() - 0.5) * 60);
        gx = Math.round((Math.random() - 0.5) * 30);
        gy = Math.round((Math.random() - 0.5) * 30);
        gz = Math.round((Math.random() - 0.5) * 30);
      } else {
        // Walking
        const angle = (i * 0.2);
        ax = Math.round(Math.sin(angle) * 6000 - 1200);
        ay = Math.round(Math.cos(angle) * 8000 + 14000);
        az = Math.round(Math.sin(angle) * 5000 - 6500);
        gx = Math.round(Math.cos(angle) * 2200);
        gy = Math.round(Math.sin(angle) * 1800);
        gz = Math.round(Math.cos(angle) * 3100);
      }
      sampleContent += `${ax},${ay},${az},${gx},${gy},${gz}\n`;
    }

    const blob = new Blob([sampleContent], { type: "text/csv" });
    const sampleFile = new File([blob], `sample_${sampleType}_dataset.csv`, { type: "text/csv" });
    setSelectedFile(sampleFile);
  };

  return (
    <div className="industrial-card rounded-2xl p-6 border border-[#1F293D] space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#E2001A]/10 border border-[#E2001A]/30 flex items-center justify-center text-[#E2001A]">
            <UploadCloud className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">IMU Telemetry Upload</h3>
            <p className="text-xs text-slate-400">
              Provide 6-axis raw sensor readings with window size &ge; 75 rows
            </p>
          </div>
        </div>

        {/* Quick Sample Presets */}
        <div className="flex items-center space-x-2">
          <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">Try Preset:</span>
          <button
            type="button"
            onClick={() => handleLoadSample("walking")}
            className="px-2.5 py-1 rounded-lg bg-[#182030] hover:bg-[#222C42] border border-[#2F3E5C] text-xs font-medium text-slate-300 transition-colors"
          >
            Walking
          </button>
          <button
            type="button"
            onClick={() => handleLoadSample("sitting")}
            className="px-2.5 py-1 rounded-lg bg-[#182030] hover:bg-[#222C42] border border-[#2F3E5C] text-xs font-medium text-slate-300 transition-colors"
          >
            Sitting
          </button>
          <button
            type="button"
            onClick={() => handleLoadSample("jogging")}
            className="px-2.5 py-1 rounded-lg bg-[#182030] hover:bg-[#222C42] border border-[#2F3E5C] text-xs font-medium text-slate-300 transition-colors"
          >
            Jogging
          </button>
        </div>
      </div>

      {/* Drag & Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
          isDragging
            ? "border-[#E2001A] bg-[#E2001A]/10 scale-[1.01]"
            : selectedFile
            ? "border-emerald-500/50 bg-emerald-500/5"
            : "border-[#2F3E5C] hover:border-[#4B5E86] bg-[#0E131E]/60 hover:bg-[#121824]"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileInputChange}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center space-y-3">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform ${
              selectedFile
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 scale-110"
                : "bg-[#182030] text-slate-400 border border-[#2F3E5C]"
            }`}
          >
            {selectedFile ? (
              <FileCheck className="w-7 h-7 text-emerald-400" />
            ) : (
              <FileSpreadsheet className="w-7 h-7 text-slate-400" />
            )}
          </div>

          <div>
            {selectedFile ? (
              <div>
                <p className="text-sm font-bold text-white flex items-center justify-center space-x-1.5">
                  <span>{selectedFile.name}</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </p>
                <p className="text-xs text-slate-400 font-mono mt-1">
                  {(selectedFile.size / 1024).toFixed(2)} KB • Ready for inference
                </p>
              </div>
            ) : (
              <div>
                <p className="text-sm font-semibold text-slate-200">
                  Drag and drop your Bosch IMU CSV here, or <span className="text-[#008ECF] underline">browse files</span>
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Required columns: <code className="text-[#008ECF] font-mono">ax, ay, az, gx, gy, gz</code> (&ge; 75 rows)
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-1">
        <div className="text-xs text-slate-400 flex items-center space-x-1.5">
          <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>Calculates magnitudes &bull; Standardizes &bull; 75-step CNN-LSTM inference</span>
        </div>

        <div className="flex items-center space-x-3">
          {selectedFile && (
            <button
              type="button"
              onClick={() => {
                setSelectedFile(null);
                setError(null);
              }}
              className="px-4 py-2.5 rounded-xl border border-[#2F3E5C] text-xs font-semibold text-slate-400 hover:text-white hover:bg-[#182030] transition-colors flex items-center space-x-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}

          <button
            type="button"
            disabled={!selectedFile || isPredicting}
            onClick={onPredict}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm flex items-center space-x-2 shadow-lg transition-all ${
              !selectedFile || isPredicting
                ? "bg-[#182030] text-slate-500 border border-[#2F3E5C] cursor-not-allowed"
                : "bg-gradient-to-r from-[#E2001A] to-[#B50015] hover:from-[#C00016] hover:to-[#960011] text-white shadow-red-900/40 hover:scale-[1.02]"
            }`}
          >
            {isPredicting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Running Inference...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Predict Activity</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start space-x-3 text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold">Validation Error: </span>
            <span>{error}</span>
          </div>
        </div>
      )}
    </div>
  );
}

