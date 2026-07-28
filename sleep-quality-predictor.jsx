import React, { useState, useMemo } from "react";
import { Moon, Clock, Coffee, Activity, Smartphone, Gauge, Heart, RotateCcw, Sparkles, TrendingUp } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const CAFFEINE_SCORE = { None: 10, Low: 6, Moderate: 0, High: -12 };
const MOOD_SCORE = { Happy: 8, Neutral: 2, Sad: -6, Anxious: -10 };

function computeScore(inputs) {
  const { duration, screenTime, exercise, stress, caffeine, mood, interrupted } = inputs;

  let score = 50;

  // Sleep duration: ideal 7-9 hours
  if (duration >= 7 && duration <= 9) score += 20;
  else if (duration >= 6 && duration < 7) score += 8;
  else if (duration > 9 && duration <= 10) score += 8;
  else score -= 15;

  // Screen time before bed (minutes) — less is better
  if (screenTime <= 15) score += 12;
  else if (screenTime <= 45) score += 4;
  else if (screenTime <= 90) score -= 6;
  else score -= 16;

  // Exercise (minutes) — moderate/high is good, diminishing beyond ~60
  if (exercise >= 20 && exercise <= 60) score += 12;
  else if (exercise > 60 && exercise <= 90) score += 6;
  else if (exercise > 0 && exercise < 20) score += 2;
  else score -= 4;

  // Stress level 0-10 — lower is better
  score += (5 - stress) * 3;

  // Caffeine
  score += CAFFEINE_SCORE[caffeine] ?? 0;

  // Mood
  score += MOOD_SCORE[mood] ?? 0;

  // Interruptions
  if (interrupted === "Yes") score -= 12;
  else score += 6;

  return Math.max(0, Math.min(100, Math.round(score)));
}

function classify(score) {
  if (score >= 75) return "Good";
  if (score >= 45) return "Average";
  return "Poor";
}

function buildTips(inputs, score) {
  const tips = [];
  if (inputs.duration < 7) tips.push("Aim for 7–9 hours in bed — you're running short on total sleep.");
  if (inputs.duration > 9.5) tips.push("Oversleeping can leave you groggy too — try trimming toward 8–9 hours.");
  if (inputs.screenTime > 45) tips.push(`Cut screen time before bed by ${Math.min(inputs.screenTime - 15, 45)} minutes — the blue light is working against you.`);
  if (inputs.exercise < 20) tips.push("Even a brisk 20-minute walk during the day can improve sleep depth.");
  if (inputs.stress >= 6) tips.push("Try a 5-minute wind-down — breathing exercises or journaling — to lower stress before bed.");
  if (inputs.caffeine === "High" || inputs.caffeine === "Moderate") tips.push("Shift your last caffeine intake earlier in the day, or scale it back.");
  if (inputs.mood === "Sad" || inputs.mood === "Anxious") tips.push("A calming pre-sleep routine (reading, light stretching) may ease an anxious mind.");
  if (inputs.interrupted === "Yes") tips.push("Check your sleep environment — noise, light, or temperature could be causing interruptions.");
  if (tips.length === 0) tips.push("Your habits are well balanced — keep this routine consistent.");
  return tips.slice(0, 4);
}

const scoreColor = (score) => {
  if (score >= 75) return "#C9B6F2";
  if (score >= 45) return "#7C8FE0";
  return "#4A4E9E";
};

function MoonDial({ score, quality }) {
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = scoreColor(score);

  return (
    <div style={{ position: "relative", width: 200, height: 200, margin: "0 auto" }}>
      <svg width="200" height="200" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r={radius} fill="none" stroke="#2A2A55" strokeWidth="14" />
        <circle
          cx="100" cy="100" r={radius} fill="none"
          stroke={color} strokeWidth="14" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          transform="rotate(-90 100 100)"
          style={{ transition: "stroke-dashoffset 0.9s cubic-bezier(.4,0,.2,1), stroke 0.6s" }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 2
      }}>
        <Moon size={26} color={color} fill={score >= 45 ? color : "none"} strokeWidth={1.5} />
        <div style={{ fontSize: 34, fontWeight: 700, color: "#F1EFFC", fontFamily: "Poppins, sans-serif" }}>{score}</div>
        <div style={{ fontSize: 12, color: "#A8A6D9", letterSpacing: 1, textTransform: "uppercase" }}>{quality}</div>
      </div>
    </div>
  );
}

function Field({ label, icon, children }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{
        display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 600,
        color: "#8D8BC4", textTransform: "uppercase", letterSpacing: 0.6, fontFamily: "Roboto, sans-serif"
      }}>
        {icon}{label}
      </span>
      {children}
    </label>
  );
}

const inputStyle = {
  background: "#232352",
  border: "1px solid #35356A",
  borderRadius: 10,
  padding: "10px 12px",
  color: "#F1EFFC",
  fontSize: 14.5,
  fontFamily: "Roboto, sans-serif",
  outline: "none",
};

const DEFAULT_INPUTS = {
  duration: 7.5,
  bedtime: "23:00",
  wake: "07:00",
  caffeine: "Low",
  exercise: 30,
  screenTime: 30,
  stress: 4,
  mood: "Neutral",
  interrupted: "No",
};

export default function SleepQualityPredictor() {
  const [inputs, setInputs] = useState(DEFAULT_INPUTS);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  const update = (key) => (e) => {
    const val = e && e.target ? e.target.value : e;
    setInputs((prev) => ({ ...prev, [key]: val }));
  };

  const handlePredict = () => {
    const score = computeScore(inputs);
    const quality = classify(score);
    const tips = buildTips(inputs, score);
    setResult({ score, quality, tips });
    setHistory((prev) => [
      ...prev,
      { day: `Day ${prev.length + 1}`, score },
    ].slice(-10));
  };

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS);
    setResult(null);
  };

  const qualityColor = useMemo(() => (result ? scoreColor(result.score) : "#7C8FE0"), [result]);

  return (
    <div style={{
      minHeight: "100%",
      background: "radial-gradient(ellipse at top, #1E1E48 0%, #14142E 60%, #0E0E22 100%)",
      fontFamily: "Roboto, sans-serif",
      color: "#F1EFFC",
      padding: "32px 16px 56px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&family=Roboto:wght@400;500;600&display=swap');
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none; width: 18px; height: 18px; border-radius: 50%;
          background: #C9B6F2; cursor: pointer; margin-top: -7px;
          box-shadow: 0 0 8px rgba(201,182,242,0.6);
        }
        input[type=range] { -webkit-appearance: none; height: 4px; border-radius: 2px; background: #35356A; }
        input[type=time]::-webkit-calendar-picker-indicator { filter: invert(1); opacity: 0.6; }
        .sqp-btn { transition: transform 0.15s ease, box-shadow 0.15s ease; }
        .sqp-btn:hover { transform: translateY(-1px); }
        .sqp-radio { accent-color: #C9B6F2; }
      `}</style>

      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        {/* Hero */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px",
            background: "rgba(124,143,224,0.12)", border: "1px solid rgba(124,143,224,0.3)",
            borderRadius: 999, fontSize: 12, color: "#A8A6D9", marginBottom: 16, letterSpacing: 0.5
          }}>
            <Sparkles size={13} /> ML-STYLE SLEEP INSIGHT
          </div>
          <h1 style={{
            fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 32,
            margin: "0 0 8px", color: "#F8F7FF"
          }}>
            Sleep Quality Predictor
          </h1>
          <p style={{ color: "#9694C9", fontSize: 15, margin: 0 }}>
            A smart way to monitor and improve your sleep
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr", gap: 24 }}>
          {/* Input Panel */}
          <div style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 20, padding: 24, backdropFilter: "blur(10px)"
          }}>
            <h2 style={{ fontFamily: "Poppins, sans-serif", fontSize: 16, fontWeight: 600, margin: "0 0 18px", color: "#E4E2FA" }}>
              Today's Data
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Field label="Sleep Duration (hrs)" icon={<Clock size={13} />}>
                <input type="number" step="0.5" min="0" max="14" style={inputStyle}
                  value={inputs.duration} onChange={update("duration")} />
              </Field>

              <Field label="Caffeine Intake" icon={<Coffee size={13} />}>
                <select style={inputStyle} value={inputs.caffeine} onChange={update("caffeine")}>
                  {Object.keys(CAFFEINE_SCORE).map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </Field>

              <Field label="Bedtime" icon={<Moon size={13} />}>
                <input type="time" style={inputStyle} value={inputs.bedtime} onChange={update("bedtime")} />
              </Field>

              <Field label="Wake-up Time" icon={<Clock size={13} />}>
                <input type="time" style={inputStyle} value={inputs.wake} onChange={update("wake")} />
              </Field>

              <Field label="Exercise (min)" icon={<Activity size={13} />}>
                <input type="number" min="0" max="240" style={inputStyle}
                  value={inputs.exercise} onChange={update("exercise")} />
              </Field>

              <Field label="Screen Time Before Bed (min)" icon={<Smartphone size={13} />}>
                <input type="number" min="0" max="300" style={inputStyle}
                  value={inputs.screenTime} onChange={update("screenTime")} />
              </Field>

              <Field label="Mood Before Sleep" icon={<Heart size={13} />}>
                <select style={inputStyle} value={inputs.mood} onChange={update("mood")}>
                  {Object.keys(MOOD_SCORE).map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </Field>

              <Field label="Sleep Interruptions" icon={<Gauge size={13} />}>
                <div style={{ display: "flex", gap: 16, alignItems: "center", height: 40 }}>
                  {["No", "Yes"].map((v) => (
                    <label key={v} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 14 }}>
                      <input type="radio" className="sqp-radio" name="interrupted" value={v}
                        checked={inputs.interrupted === v}
                        onChange={() => setInputs((p) => ({ ...p, interrupted: v }))} />
                      {v}
                    </label>
                  ))}
                </div>
              </Field>
            </div>

            <div style={{ marginTop: 18 }}>
              <Field label={`Stress Level — ${inputs.stress}/10`} icon={<Gauge size={13} />}>
                <input type="range" min="0" max="10" value={inputs.stress}
                  onChange={update("stress")} style={{ width: "100%" }} />
              </Field>
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
              <button onClick={handlePredict} className="sqp-btn" style={{
                flex: 1, background: "linear-gradient(135deg, #7C8FE0, #C9B6F2)", border: "none",
                borderRadius: 12, padding: "12px 18px", color: "#171736", fontWeight: 600,
                fontSize: 14.5, cursor: "pointer", fontFamily: "Poppins, sans-serif",
                boxShadow: "0 8px 20px rgba(124,143,224,0.25)"
              }}>
                Predict Sleep Quality
              </button>
              <button onClick={handleReset} className="sqp-btn" style={{
                background: "transparent", border: "1px solid #3B3B72", borderRadius: 12,
                padding: "12px 16px", color: "#B4B2E0", cursor: "pointer", display: "flex",
                alignItems: "center", gap: 6, fontSize: 14, fontFamily: "Roboto, sans-serif"
              }}>
                <RotateCcw size={15} /> Reset
              </button>
            </div>
          </div>

          {/* Output Panel */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{
              background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 20, padding: 24, textAlign: "center"
            }}>
              {result ? (
                <>
                  <MoonDial score={result.score} quality={result.quality} />
                  <div style={{ marginTop: 18, textAlign: "left" }}>
                    <h3 style={{
                      fontFamily: "Poppins, sans-serif", fontSize: 14, fontWeight: 600,
                      color: "#E4E2FA", margin: "0 0 10px", display: "flex", alignItems: "center", gap: 6
                    }}>
                      <Sparkles size={14} color={qualityColor} /> Suggestions
                    </h3>
                    <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
                      {result.tips.map((tip, i) => (
                        <li key={i} style={{
                          fontSize: 13.5, color: "#B4B2E0", padding: "9px 12px",
                          background: "rgba(124,143,224,0.08)", borderRadius: 10,
                          borderLeft: `3px solid ${qualityColor}`
                        }}>
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : (
                <div style={{ padding: "36px 8px", color: "#7A78AE" }}>
                  <Moon size={34} style={{ marginBottom: 10, opacity: 0.6 }} />
                  <div style={{ fontSize: 14 }}>Enter today's data and predict to see your sleep score.</div>
                </div>
              )}
            </div>

            {history.length > 0 && (
              <div style={{
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 20, padding: "20px 20px 8px"
              }}>
                <h3 style={{
                  fontFamily: "Poppins, sans-serif", fontSize: 14, fontWeight: 600,
                  color: "#E4E2FA", margin: "0 0 12px", display: "flex", alignItems: "center", gap: 6
                }}>
                  <TrendingUp size={14} /> Past Predictions
                </h3>
                <ResponsiveContainer width="100%" height={140}>
                  <LineChart data={history} margin={{ left: -20, right: 10 }}>
                    <CartesianGrid stroke="#26264F" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="day" stroke="#7A78AE" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis domain={[0, 100]} stroke="#7A78AE" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: "#1E1E48", border: "1px solid #35356A", borderRadius: 8, fontSize: 12 }} />
                    <Line type="monotone" dataKey="score" stroke="#C9B6F2" strokeWidth={2.5} dot={{ r: 3, fill: "#7C8FE0" }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
