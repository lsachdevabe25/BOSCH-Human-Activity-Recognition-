/**
 * BOSCH MOTION AI — App.jsx
 * Activity Recognition uses inline Manual Sensor Input (no CSV upload).
 */
import React, { useState, useEffect, useCallback, useRef } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import DashboardOverview from "./components/DashboardOverview";
import PredictionResults from "./components/PredictionResults";
import PredictionHistory from "./components/PredictionHistory";
import AboutModel from "./components/AboutModel";
import { checkBackendHealth } from "./services/api";
import { WifiOff, PlusCircle, Trash2, Play, RotateCcw, AlertCircle, Info, Cpu, Activity } from "lucide-react";

// ─── Constants matching backend ───────────────────────────────────────────────
const BACKEND = "http://127.0.0.1:8000";
const WINDOW_SIZE = 75;
const HISTORY_KEY = "bosch_har_prediction_history";
const COLS = [
  { key: "ax", label: "AX", hint: "Accel X" },
  { key: "ay", label: "AY", hint: "Accel Y" },
  { key: "az", label: "AZ", hint: "Accel Z" },
  { key: "gx", label: "GX", hint: "Gyro X"  },
  { key: "gy", label: "GY", hint: "Gyro Y"  },
  { key: "gz", label: "GZ", hint: "Gyro Z"  },
];
const BLANK = { ax: "", ay: "", az: "", gx: "", gy: "", gz: "" };

// ─── Inline Manual Sensor Input Panel ────────────────────────────────────────
function ManualSensorPanel({ onResult }) {
  const [row,       setRow]       = useState({ ...BLANK });
  const [readings,  setReadings]  = useState([]);
  const [autoPad,   setAutoPad]   = useState(false);
  const [errs,      setErrs]      = useState({});
  const [predErr,   setPredErr]   = useState(null);
  const [predicting,setPredicting]= useState(false);
  const firstRef = useRef(null);

  useEffect(() => { firstRef.current?.focus(); }, []);

  function validateRow(r) {
    const e = {};
    COLS.forEach(({ key }) => {
      const v = r[key];
      if (v === "" || v == null) e[key] = "Required";
      else if (Number.isNaN(Number(v))) e[key] = "Not a number";
      else if (!Number.isFinite(Number(v))) e[key] = "Infinite";
    });
    return e;
  }

  function changeField(key, val) {
    setRow(prev => ({ ...prev, [key]: val }));
    if (errs[key]) setErrs(prev => ({ ...prev, [key]: undefined }));
  }

  function keyDown(e, idx) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (idx < COLS.length - 1) {
        document.getElementById(`si-${COLS[idx + 1].key}`)?.focus();
      } else { addRow(); }
    }
  }

  function addRow() {
    const e = validateRow(row);
    if (Object.keys(e).length) { setErrs(e); return; }
    setErrs({});
    setPredErr(null);
    const num = {};
    COLS.forEach(({ key }) => { num[key] = Number(row[key]); });
    setReadings(prev => [...prev, num]);
    setRow({ ...BLANK });
    setTimeout(() => firstRef.current?.focus(), 40);
  }

  function deleteRow(i) {
    setReadings(prev => prev.filter((_, idx) => idx !== i));
  }

  function clearAll() {
    setReadings([]);
    setRow({ ...BLANK });
    setErrs({});
    setPredErr(null);
  }

  async function predict() {
    if (!readings.length) {
      setPredErr("No readings added yet. Enter values and click ADD READING.");
      return;
    }
    if (!autoPad && readings.length < WINDOW_SIZE) {
      setPredErr(
        `Need ${WINDOW_SIZE} readings (you have ${readings.length}). ` +
        `Add ${WINDOW_SIZE - readings.length} more, or toggle "Repeat to 75" for static postures.`
      );
      return;
    }
    setPredErr(null);
    setPredicting(true);
    try {
      const res = await fetch(`${BACKEND}/api/predict/manual`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ readings, auto_pad: autoPad }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || `HTTP ${res.status}`);
      onResult(data, readings.length);
    } catch (err) {
      setPredErr(err.message || "Prediction failed. Is the backend running?");
    } finally {
      setPredicting(false);
    }
  }

  const pct = Math.min((readings.length / WINDOW_SIZE) * 100, 100);
  const need = Math.max(0, WINDOW_SIZE - readings.length);
  const ready = autoPad ? readings.length > 0 : readings.length >= WINDOW_SIZE;
  const barColor = readings.length >= WINDOW_SIZE ? "#10B981" : "linear-gradient(90deg,#E2001A,#F59E0B)";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── Header ── */}
      <div style={{ background: "linear-gradient(135deg,#0D1420,#111928)", border: "1px solid #1F293D", borderRadius: 16, padding: 24 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(226,0,26,0.12)", border: "1px solid rgba(226,0,26,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Activity size={20} color="#E2001A" />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#fff", margin: 0 }}>Manual IMU Sensor Input</div>
              <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>6-axis raw readings · Window: {WINDOW_SIZE} rows · Stride: 25</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 8, background: "#182030", border: "1px solid #2F3E5C", fontSize: 11, color: "#64748B" }}>
            <Cpu size={13} color="#008ECF" />
            <span>CNN-LSTM · sequential_2 · Input (None, 75, 8)</span>
          </div>
        </div>

        {/* Progress */}
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
          <span style={{ color: "#94A3B8" }}>
            Readings:&nbsp;
            <strong style={{ color: readings.length >= WINDOW_SIZE ? "#10B981" : "#F59E0B" }}>{readings.length}</strong>
            <span style={{ color: "#475569" }}> / {WINDOW_SIZE}</span>
          </span>
          {readings.length >= WINDOW_SIZE
            ? <span style={{ color: "#10B981", fontWeight: 600 }}>✓ Ready to predict</span>
            : autoPad && readings.length > 0
              ? <span style={{ color: "#F59E0B", fontWeight: 600 }}>Auto-repeat on</span>
              : <span style={{ color: "#64748B" }}>{need} more needed</span>
          }
        </div>
        <div style={{ height: 6, background: "#182030", borderRadius: 99, overflow: "hidden" }}>
          <div style={{ height: "100%", borderRadius: 99, width: `${pct}%`, background: barColor, transition: "width 0.3s" }} />
        </div>
      </div>

      {/* ── Input Fields ── */}
      <div style={{ background: "#0D1420", border: "1px solid #1F293D", borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14 }}>
          Enter Sensor Reading
        </div>

        {/* 6 columns */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 10, marginBottom: 14 }}>
          {COLS.map(({ key, label, hint }, idx) => (
            <div key={key} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <label htmlFor={`si-${key}`} style={{ textAlign: "center", fontSize: 11, fontWeight: 700, color: errs[key] ? "#F87171" : "#94A3B8", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                {label}
              </label>
              <input
                id={`si-${key}`}
                ref={idx === 0 ? firstRef : undefined}
                type="number"
                step="any"
                placeholder={hint}
                value={row[key]}
                onChange={e => changeField(key, e.target.value)}
                onKeyDown={e => keyDown(e, idx)}
                style={{
                  width: "100%", boxSizing: "border-box", textAlign: "center",
                  background: "#0A0F18",
                  border: `1.5px solid ${errs[key] ? "#EF4444" : "#2F3E5C"}`,
                  borderRadius: 8, padding: "9px 4px", fontSize: 13,
                  fontFamily: "monospace", color: "#F1F5F9", outline: "none",
                }}
                onFocus={e => { e.target.style.borderColor = errs[key] ? "#EF4444" : "#008ECF"; }}
                onBlur={e => { e.target.style.borderColor = errs[key] ? "#EF4444" : "#2F3E5C"; }}
              />
              {errs[key] && <span style={{ fontSize: 10, color: "#F87171", textAlign: "center" }}>{errs[key]}</span>}
            </div>
          ))}
        </div>

        {/* Buttons row */}
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <button onClick={addRow} style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 20px", borderRadius: 10, background: "rgba(0,142,207,0.15)", border: "1px solid rgba(0,142,207,0.4)", color: "#008ECF", fontWeight: 700, fontSize: 13, cursor: "pointer" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(0,142,207,0.28)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(0,142,207,0.15)"}>
            <PlusCircle size={16} /> ADD READING
          </button>
          <button onClick={clearAll} style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 18px", borderRadius: 10, background: "#182030", border: "1px solid #2F3E5C", color: "#94A3B8", fontWeight: 600, fontSize: 13, cursor: "pointer" }}
            onMouseEnter={e => { e.currentTarget.style.background = "#1D2740"; e.currentTarget.style.color = "#F1F5F9"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "#182030"; e.currentTarget.style.color = "#94A3B8"; }}>
            <RotateCcw size={15} /> CLEAR
          </button>

          {/* Auto-pad toggle */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto", cursor: "pointer" }}
            onClick={() => { setAutoPad(p => !p); setPredErr(null); }}>
            <div style={{ width: 38, height: 20, borderRadius: 99, position: "relative", background: autoPad ? "rgba(245,158,11,0.3)" : "#182030", border: `1px solid ${autoPad ? "rgba(245,158,11,0.5)" : "#2F3E5C"}`, transition: "all 0.2s" }}>
              <div style={{ position: "absolute", top: 2, left: autoPad ? 18 : 2, width: 16, height: 16, borderRadius: "50%", background: autoPad ? "#F59E0B" : "#475569", transition: "left 0.2s" }} />
            </div>
            <span style={{ fontSize: 12, color: "#64748B", userSelect: "none" }}>Repeat to {WINDOW_SIZE} samples <span style={{ color: "#334155" }}>(static postures)</span></span>
          </div>
        </div>

        <p style={{ marginTop: 10, fontSize: 11, color: "#334155", marginBottom: 0 }}>
          Tip: Press <code style={{ background: "#182030", padding: "1px 5px", borderRadius: 4, border: "1px solid #2F3E5C", color: "#64748B" }}>Enter</code> to advance fields · Enter on GZ to add row
        </p>
      </div>

      {/* ── Readings Table ── */}
      {readings.length > 0 && (
        <div style={{ background: "#0D1420", border: "1px solid #1F293D", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderBottom: "1px solid #1F293D" }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#F1F5F9" }}>
              Accumulated Readings <span style={{ color: "#475569", fontWeight: 400 }}>({readings.length} rows)</span>
            </span>
            <button onClick={clearAll} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#F87171", background: "none", border: "none", cursor: "pointer" }}>
              <Trash2 size={13} /> Clear all
            </button>
          </div>
          <div style={{ overflowY: "auto", maxHeight: 260 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead style={{ position: "sticky", top: 0, background: "#0A0F18" }}>
                <tr style={{ borderBottom: "1px solid #1F293D" }}>
                  <th style={{ padding: "9px 12px", color: "#475569", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", width: 36, textAlign: "center" }}>#</th>
                  {COLS.map(({ key, label }) => (
                    <th key={key} style={{ padding: "9px 12px", color: "#94A3B8", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", textAlign: "center" }}>{label}</th>
                  ))}
                  <th style={{ width: 36 }} />
                </tr>
              </thead>
              <tbody>
                {readings.map((r, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #141C2A", background: i % 2 === 0 ? "#0A0F18" : "#0D1520" }}>
                    <td style={{ padding: "7px 12px", color: "#334155", fontFamily: "monospace", textAlign: "center" }}>{i + 1}</td>
                    {COLS.map(({ key }) => (
                      <td key={key} style={{ padding: "7px 12px", color: "#CBD5E1", fontFamily: "monospace", textAlign: "center" }}>{r[key]}</td>
                    ))}
                    <td style={{ padding: "7px 12px", textAlign: "center" }}>
                      <button onClick={() => deleteRow(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#334155", lineHeight: 0, padding: 0 }}
                        onMouseEnter={e => e.currentTarget.style.color = "#F87171"}
                        onMouseLeave={e => e.currentTarget.style.color = "#334155"}>
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Error banner ── */}
      {predErr && (
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "14px 18px", borderRadius: 12, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#FCA5A5", fontSize: 13 }}>
          <AlertCircle size={18} color="#F87171" style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ margin: 0 }}>{predErr}</p>
        </div>
      )}

      {/* ── Info banner (not enough rows, no autoPad) ── */}
      {readings.length > 0 && readings.length < WINDOW_SIZE && !autoPad && !predErr && (
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "14px 18px", borderRadius: 12, background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", color: "#FCD34D", fontSize: 13 }}>
          <Info size={18} color="#F59E0B" style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ margin: 0 }}>
            CNN-LSTM needs <strong style={{ color: "#FDE68A" }}>{WINDOW_SIZE} consecutive readings</strong> for one inference window.
            You have <strong style={{ color: "#FDE68A" }}>{readings.length}</strong> — add <strong style={{ color: "#FDE68A" }}>{need}</strong> more,
            or toggle <em>"Repeat to {WINDOW_SIZE} samples"</em> for static postures (Sitting / Standing).
          </p>
        </div>
      )}

      {/* ── Predict button ── */}
      <button
        onClick={predict}
        disabled={predicting || readings.length === 0}
        style={{
          width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
          padding: "16px 24px", borderRadius: 16, border: "none",
          fontWeight: 700, fontSize: 15, letterSpacing: "0.06em",
          cursor: (predicting || readings.length === 0) ? "not-allowed" : "pointer",
          background: (ready && !predicting) ? "linear-gradient(135deg,#E2001A,#B50016)" : "#182030",
          color: (ready && !predicting) ? "#fff" : "#475569",
          boxShadow: (ready && !predicting) ? "0 8px 32px rgba(226,0,26,0.25)" : "none",
          transition: "all 0.2s",
        }}
      >
        {predicting ? (
          <>
            <svg style={{ animation: "spin 1s linear infinite", width: 20, height: 20 }} viewBox="0 0 24 24" fill="none">
              <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" strokeDasharray="30 60" />
            </svg>
            Running CNN-LSTM Inference…
          </>
        ) : (
          <><Play size={20} /> PREDICT ACTIVITY</>
        )}
      </button>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab,       setActiveTab]       = useState("dashboard");
  const [backendStatus,   setBackendStatus]   = useState({ connected: false, data: null, error: null });
  const [isCheckingHealth,setIsCheckingHealth] = useState(false);
  const [predictionResult,setPredictionResult] = useState(null);
  const [history,         setHistory]         = useState([]);

  // Load history
  useEffect(() => {
    try {
      const s = localStorage.getItem(HISTORY_KEY);
      if (s) setHistory(JSON.parse(s));
    } catch {}
  }, []);

  function saveToHistory(result, rowCount) {
    try {
      const item = { id: Date.now().toString(), timestamp: new Date().toISOString(), filename: `manual_${rowCount}rows`, result };
      const updated = [item, ...history].slice(0, 30);
      setHistory(updated);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch {}
  }

  function handleClearHistory() {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  }

  const pollHealth = useCallback(async () => {
    setIsCheckingHealth(true);
    const res = await checkBackendHealth();
    setBackendStatus(res);
    setIsCheckingHealth(false);
  }, []);

  useEffect(() => {
    pollHealth();
    const id = setInterval(pollHealth, 10000);
    return () => clearInterval(id);
  }, [pollHealth]);

  function handlePredictionResult(data, rowCount) {
    setPredictionResult(data);
    saveToHistory(data, rowCount);
    // scroll into view
    setTimeout(() => document.getElementById("har-results")?.scrollIntoView({ behavior: "smooth" }), 100);
  }

  return (
    <div className="flex h-screen bg-[#0B0F17] text-slate-100 overflow-hidden font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} backendStatus={backendStatus} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header activeTab={activeTab} backendStatus={backendStatus} isCheckingHealth={isCheckingHealth} onRefreshHealth={pollHealth} />

        {/* Offline banner */}
        {!backendStatus.connected && (
          <div className="bg-rose-500/15 border-b border-rose-500/30 px-8 py-3 flex items-center justify-between text-xs text-rose-300">
            <div className="flex items-center space-x-2.5">
              <WifiOff className="w-4 h-4 text-rose-400 shrink-0" />
              <span>
                <strong className="font-semibold">Backend Unreachable: </strong>
                FastAPI not found at <code className="font-mono bg-rose-950/60 px-1.5 py-0.5 rounded text-rose-200">http://127.0.0.1:8000</code>.
                Start it with <code className="font-mono bg-rose-950/60 px-1.5 py-0.5 rounded text-rose-200">.\.venv\Scripts\uvicorn.exe backend.app.main:app --host 127.0.0.1 --port 8000 --reload</code>
              </span>
            </div>
            <button onClick={pollHealth} disabled={isCheckingHealth}
              className="px-3 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-semibold border border-rose-500/40 transition-colors">
              {isCheckingHealth ? "Connecting…" : "Retry"}
            </button>
          </div>
        )}

        <main className="flex-1 overflow-y-auto px-6 sm:px-8 py-8 space-y-8">

          {/* ── DASHBOARD ── */}
          {activeTab === "dashboard" && (
            <DashboardOverview latestResult={predictionResult} totalPredictionsCount={history.length} setActiveTab={setActiveTab} />
          )}

          {/* ── ACTIVITY RECOGNITION ── */}
          {activeTab === "recognition" && (
            <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", flexDirection: "column", gap: 32 }}>
              <ManualSensorPanel onResult={handlePredictionResult} />
              {predictionResult && (
                <div id="har-results">
                  <PredictionResults result={predictionResult} />
                </div>
              )}
            </div>
          )}

          {/* ── HISTORY ── */}
          {activeTab === "history" && (
            <div className="max-w-6xl mx-auto">
              <PredictionHistory
                history={history}
                onSelectRun={res => { setPredictionResult(res); setActiveTab("recognition"); }}
                onClearHistory={handleClearHistory}
                setActiveTab={setActiveTab}
              />
            </div>
          )}

          {/* ── ABOUT MODEL ── */}
          {activeTab === "model" && <AboutModel />}
        </main>
      </div>
    </div>
  );
}
