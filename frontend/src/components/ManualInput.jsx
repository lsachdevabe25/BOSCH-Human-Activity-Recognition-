/**
 * ManualInput.jsx
 * Manual IMU Sensor Input component for BOSCH MOTION AI
 * Replaces CSV upload on the Activity Recognition page.
 * Sends readings to POST /api/predict/manual
 */
import React, { useState, useRef } from "react";
import {
  PlusCircle,
  Trash2,
  Play,
  RotateCcw,
  AlertCircle,
  Info,
  Cpu,
  Activity,
  ChevronRight,
} from "lucide-react";

// ── Constants ────────────────────────────────────────────────────
const WINDOW_SIZE = 75; // must match backend WINDOW_SIZE

const COLS = ["ax", "ay", "az", "gx", "gy", "gz"];

const COL_META = {
  ax: { label: "AX", hint: "Accel X", unit: "m/s²" },
  ay: { label: "AY", hint: "Accel Y", unit: "m/s²" },
  az: { label: "AZ", hint: "Accel Z", unit: "m/s²" },
  gx: { label: "GX", hint: "Gyro X",  unit: "°/s" },
  gy: { label: "GY", hint: "Gyro Y",  unit: "°/s" },
  gz: { label: "GZ", hint: "Gyro Z",  unit: "°/s" },
};

const BLANK = { ax: "", ay: "", az: "", gx: "", gy: "", gz: "" };

// ── Component ────────────────────────────────────────────────────
export default function ManualInput({ onPredict, isPredicting, error, setError }) {
  const [row,       setRow]       = useState({ ...BLANK });
  const [readings,  setReadings]  = useState([]);
  const [autoPad,   setAutoPad]   = useState(false);
  const [fieldErrs, setFieldErrs] = useState({});

  const firstRef = useRef(null);

  // ── Validation ───────────────────────────────────────────────
  function validateRow(r) {
    const errs = {};
    COLS.forEach((c) => {
      const v = r[c];
      if (v === "" || v === null || v === undefined) errs[c] = "Required";
      else if (Number.isNaN(Number(v)))              errs[c] = "Not a number";
      else if (!Number.isFinite(Number(v)))          errs[c] = "Infinite";
    });
    return errs;
  }

  // ── Handlers ─────────────────────────────────────────────────
  function onChange(col, val) {
    setRow((prev) => ({ ...prev, [col]: val }));
    if (fieldErrs[col]) setFieldErrs((prev) => ({ ...prev, [col]: undefined }));
  }

  function onKeyDown(e, idx) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (idx < COLS.length - 1) {
        document.getElementById(`mic-${COLS[idx + 1]}`)?.focus();
      } else {
        addReading();
      }
    }
  }

  function addReading() {
    const errs = validateRow(row);
    if (Object.keys(errs).length) { setFieldErrs(errs); return; }
    setFieldErrs({});
    setError(null);

    const numeric = {};
    COLS.forEach((c) => { numeric[c] = Number(row[c]); });
    setReadings((prev) => [...prev, numeric]);
    setRow({ ...BLANK });
    setTimeout(() => firstRef.current?.focus(), 40);
  }

  function deleteRow(i) {
    setReadings((prev) => prev.filter((_, idx) => idx !== i));
  }

  function clearAll() {
    setReadings([]);
    setRow({ ...BLANK });
    setFieldErrs({});
    setError(null);
  }

  function predict() {
    if (!readings.length) {
      setError("No readings added yet. Enter values and click ADD READING first.");
      return;
    }
    if (!autoPad && readings.length < WINDOW_SIZE) {
      setError(
        `The CNN-LSTM model needs ${WINDOW_SIZE} readings (you have ${readings.length}). ` +
        `Add ${WINDOW_SIZE - readings.length} more, or toggle "Repeat to 75" for static postures.`
      );
      return;
    }
    setError(null);
    onPredict(readings, autoPad);
  }

  // ── Derived state ─────────────────────────────────────────────
  const pct        = Math.min((readings.length / WINDOW_SIZE) * 100, 100);
  const need       = Math.max(0, WINDOW_SIZE - readings.length);
  const readyColor = readings.length >= WINDOW_SIZE ? "#10B981" : "#F59E0B";
  const canPredict = autoPad ? readings.length > 0 : readings.length >= WINDOW_SIZE;

  // ── Render ────────────────────────────────────────────────────
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

      {/* ═══ HEADER CARD ════════════════════════════════════════ */}
      <div
        className="rounded-2xl p-6 border border-[#1F293D]"
        style={{ background: "linear-gradient(135deg,#0D1420 0%,#111928 100%)" }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          {/* Title */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: 40, height: 40, borderRadius: 12,
                background: "rgba(226,0,26,0.12)", border: "1px solid rgba(226,0,26,0.35)",
                display: "flex", alignItems: "center", justifyContent: "center", color: "#E2001A",
              }}
            >
              <Activity size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#fff", letterSpacing: "0.02em" }}>
                Manual IMU Sensor Input
              </h3>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "#64748B" }}>
                Enter 6-axis raw readings · Window: {WINDOW_SIZE} rows · Stride: 25
              </p>
            </div>
          </div>

          {/* Model pill */}
          <div
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "6px 12px", borderRadius: 8,
              background: "#182030", border: "1px solid #2F3E5C",
              fontSize: 11, color: "#64748B",
            }}
          >
            <Cpu size={13} color="#008ECF" />
            <span>CNN-LSTM · sequential_2 · (None, 75, 8)</span>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ marginTop: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
            <span style={{ color: "#94A3B8" }}>
              Readings:&nbsp;
              <strong style={{ color: readyColor }}>{readings.length}</strong>
              <span style={{ color: "#475569" }}> / {WINDOW_SIZE}</span>
            </span>
            {readings.length >= WINDOW_SIZE
              ? <span style={{ color: "#10B981", fontWeight: 600 }}>✓ Ready to predict</span>
              : !autoPad && <span style={{ color: "#64748B" }}>{need} more needed</span>
            }
            {autoPad && readings.length > 0 && readings.length < WINDOW_SIZE
              && <span style={{ color: "#F59E0B", fontWeight: 600 }}>Auto-repeat enabled</span>
            }
          </div>
          <div style={{ height: 6, background: "#182030", borderRadius: 99, overflow: "hidden" }}>
            <div
              style={{
                height: "100%", borderRadius: 99,
                width: `${pct}%`,
                background: readings.length >= WINDOW_SIZE
                  ? "#10B981"
                  : "linear-gradient(90deg,#E2001A,#F59E0B)",
                transition: "width 0.3s ease",
              }}
            />
          </div>
        </div>
      </div>

      {/* ═══ INPUT FORM ══════════════════════════════════════════ */}
      <div
        className="rounded-2xl p-6 border border-[#1F293D]"
        style={{ background: "#0D1420" }}
      >
        <p style={{ margin: "0 0 16px", fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em" }}>
          Enter Sensor Reading
        </p>

        {/* Six input columns */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(6, 1fr)",
            gap: 10,
            marginBottom: 16,
          }}
        >
          {COLS.map((col, idx) => {
            const hasErr = !!fieldErrs[col];
            return (
              <div key={col} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label
                  htmlFor={`mic-${col}`}
                  style={{
                    textAlign: "center", fontSize: 11, fontWeight: 700,
                    color: hasErr ? "#F87171" : "#94A3B8",
                    textTransform: "uppercase", letterSpacing: "0.1em",
                  }}
                >
                  {COL_META[col].label}
                </label>
                <input
                  id={`mic-${col}`}
                  ref={idx === 0 ? firstRef : undefined}
                  type="number"
                  step="any"
                  placeholder={COL_META[col].hint}
                  value={row[col]}
                  onChange={(e) => onChange(col, e.target.value)}
                  onKeyDown={(e) => onKeyDown(e, idx)}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    textAlign: "center",
                    background: "#0A0F18",
                    border: `1px solid ${hasErr ? "#EF4444" : "#2F3E5C"}`,
                    borderRadius: 8,
                    padding: "10px 6px",
                    fontSize: 13,
                    fontFamily: "monospace",
                    color: "#F1F5F9",
                    outline: "none",
                    transition: "border-color 0.2s",
                  }}
                  onFocus={(e) => { e.target.style.borderColor = hasErr ? "#EF4444" : "#008ECF"; }}
                  onBlur={(e) => { e.target.style.borderColor = hasErr ? "#EF4444" : "#2F3E5C"; }}
                />
                {hasErr && (
                  <span style={{ fontSize: 10, color: "#F87171", textAlign: "center" }}>
                    {fieldErrs[col]}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Button row */}
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          {/* ADD READING */}
          <button
            type="button"
            onClick={addReading}
            style={{
              display: "flex", alignItems: "center", gap: 7,
              padding: "10px 20px", borderRadius: 10,
              background: "rgba(0,142,207,0.15)", border: "1px solid rgba(0,142,207,0.4)",
              color: "#008ECF", fontWeight: 700, fontSize: 13, cursor: "pointer",
              transition: "background 0.2s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,142,207,0.25)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(0,142,207,0.15)"; }}
          >
            <PlusCircle size={16} />
            ADD READING
          </button>

          {/* CLEAR */}
          <button
            type="button"
            onClick={clearAll}
            style={{
              display: "flex", alignItems: "center", gap: 7,
              padding: "10px 18px", borderRadius: 10,
              background: "#182030", border: "1px solid #2F3E5C",
              color: "#94A3B8", fontWeight: 600, fontSize: 13, cursor: "pointer",
              transition: "background 0.2s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#1D2740"; e.currentTarget.style.color = "#F1F5F9"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "#182030"; e.currentTarget.style.color = "#94A3B8"; }}
          >
            <RotateCcw size={15} />
            CLEAR
          </button>

          {/* Auto-pad toggle */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto", cursor: "pointer" }}
            onClick={() => { setAutoPad((p) => !p); setError(null); }}>
            <div
              style={{
                width: 38, height: 20, borderRadius: 99, position: "relative",
                background: autoPad ? "rgba(245,158,11,0.3)" : "#182030",
                border: `1px solid ${autoPad ? "rgba(245,158,11,0.5)" : "#2F3E5C"}`,
                transition: "all 0.2s",
              }}
            >
              <div
                style={{
                  position: "absolute", top: 2, left: autoPad ? 18 : 2,
                  width: 16, height: 16, borderRadius: "50%",
                  background: autoPad ? "#F59E0B" : "#475569",
                  transition: "left 0.2s",
                }}
              />
            </div>
            <span style={{ fontSize: 12, color: "#64748B", userSelect: "none" }}>
              Repeat to {WINDOW_SIZE} samples
              <span style={{ color: "#334155", fontSize: 11 }}> (static postures)</span>
            </span>
          </div>
        </div>

        <p style={{ marginTop: 10, fontSize: 11, color: "#334155" }}>
          Tip: Press <code style={{ background: "#182030", padding: "1px 5px", borderRadius: 4, border: "1px solid #2F3E5C", color: "#64748B" }}>Enter</code> to advance fields · Enter on GZ to add row
        </p>
      </div>

      {/* ═══ READINGS TABLE ══════════════════════════════════════ */}
      {readings.length > 0 && (
        <div
          className="rounded-2xl border border-[#1F293D]"
          style={{ background: "#0D1420", overflow: "hidden" }}
        >
          {/* Table header */}
          <div
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "14px 20px", borderBottom: "1px solid #1F293D",
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 700, color: "#F1F5F9" }}>
              Accumulated Readings
              <span style={{ color: "#475569", fontWeight: 400, marginLeft: 6 }}>
                ({readings.length} row{readings.length !== 1 ? "s" : ""})
              </span>
            </span>
            <button
              onClick={clearAll}
              style={{
                display: "flex", alignItems: "center", gap: 5,
                fontSize: 12, color: "#F87171", background: "none", border: "none",
                cursor: "pointer", padding: 0,
              }}
            >
              <Trash2 size={13} />
              Clear all
            </button>
          </div>

          {/* Scrollable table */}
          <div style={{ overflowY: "auto", maxHeight: 280 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead style={{ position: "sticky", top: 0, background: "#0A0F18" }}>
                <tr style={{ borderBottom: "1px solid #1F293D" }}>
                  <th style={{ padding: "10px 12px", color: "#475569", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", width: 36 }}>#</th>
                  {COLS.map((c) => (
                    <th key={c} style={{ padding: "10px 12px", color: "#94A3B8", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", textAlign: "center" }}>
                      {COL_META[c].label}
                    </th>
                  ))}
                  <th style={{ width: 36 }} />
                </tr>
              </thead>
              <tbody>
                {readings.map((r, i) => (
                  <tr
                    key={i}
                    style={{
                      borderBottom: "1px solid #141C2A",
                      background: i % 2 === 0 ? "#0A0F18" : "#0D1520",
                    }}
                  >
                    <td style={{ padding: "8px 12px", color: "#334155", fontFamily: "monospace", textAlign: "center" }}>
                      {i + 1}
                    </td>
                    {COLS.map((c) => (
                      <td key={c} style={{ padding: "8px 12px", color: "#CBD5E1", fontFamily: "monospace", textAlign: "center" }}>
                        {r[c]}
                      </td>
                    ))}
                    <td style={{ padding: "8px 12px", textAlign: "center" }}>
                      <button
                        onClick={() => deleteRow(i)}
                        style={{ background: "none", border: "none", cursor: "pointer", color: "#334155", padding: 0, lineHeight: 0 }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = "#F87171"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = "#334155"; }}
                      >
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

      {/* ═══ ERROR BANNER ════════════════════════════════════════ */}
      {error && (
        <div
          style={{
            display: "flex", alignItems: "flex-start", gap: 12,
            padding: "14px 18px", borderRadius: 12,
            background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
            color: "#FCA5A5", fontSize: 13,
          }}
        >
          <AlertCircle size={18} style={{ color: "#F87171", flexShrink: 0, marginTop: 1 }} />
          <p style={{ margin: 0 }}>{error}</p>
        </div>
      )}

      {/* ═══ INFO BANNER (not enough rows) ══════════════════════ */}
      {readings.length > 0 && readings.length < WINDOW_SIZE && !autoPad && !error && (
        <div
          style={{
            display: "flex", alignItems: "flex-start", gap: 12,
            padding: "14px 18px", borderRadius: 12,
            background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)",
            color: "#FCD34D", fontSize: 13,
          }}
        >
          <Info size={18} style={{ color: "#F59E0B", flexShrink: 0, marginTop: 1 }} />
          <p style={{ margin: 0 }}>
            CNN-LSTM requires{" "}
            <strong style={{ color: "#FDE68A" }}>{WINDOW_SIZE} consecutive readings</strong> for one
            inference window. You have <strong style={{ color: "#FDE68A" }}>{readings.length}</strong>.{" "}
            Add <strong style={{ color: "#FDE68A" }}>{need}</strong> more, or enable{" "}
            <em>"Repeat to {WINDOW_SIZE} samples"</em> for static postures (Sitting / Standing).
          </p>
        </div>
      )}

      {/* ═══ PREDICT BUTTON ══════════════════════════════════════ */}
      <button
        type="button"
        onClick={predict}
        disabled={isPredicting || readings.length === 0}
        style={{
          width: "100%",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
          padding: "16px 24px", borderRadius: 16, border: "none",
          fontWeight: 700, fontSize: 15, letterSpacing: "0.06em",
          cursor: isPredicting || readings.length === 0 ? "not-allowed" : "pointer",
          background: (canPredict && !isPredicting)
            ? "linear-gradient(135deg,#E2001A,#B50016)"
            : "#182030",
          color: (canPredict && !isPredicting) ? "#fff" : "#475569",
          boxShadow: (canPredict && !isPredicting) ? "0 8px 32px rgba(226,0,26,0.25)" : "none",
          transition: "all 0.2s",
          transform: "scale(1)",
        }}
        onMouseEnter={(e) => {
          if (canPredict && !isPredicting) e.currentTarget.style.transform = "scale(0.99)";
        }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
      >
        {isPredicting ? (
          <>
            <svg
              style={{ animation: "spin 1s linear infinite", width: 20, height: 20 }}
              viewBox="0 0 24 24" fill="none"
            >
              <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" strokeDasharray="30 60" />
            </svg>
            Running CNN-LSTM Inference…
          </>
        ) : (
          <>
            <Play size={20} />
            PREDICT ACTIVITY
          </>
        )}
      </button>
    </div>
  );
}
