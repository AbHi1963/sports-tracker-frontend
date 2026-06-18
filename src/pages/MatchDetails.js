import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import {
  ResponsiveContainer,
  BarChart, Bar,
  LineChart, Line,
  XAxis, YAxis, Tooltip,
  CartesianGrid, Legend, Cell,
} from "recharts";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const TEAM_COLORS = ["#2563eb", "#ef4444"];

function StatBox({ label, value, sub }) {
  return (
    <div style={{
      background: "#f9fafb", borderRadius: 12, padding: "14px 18px",
      border: "1px solid #e5e7eb", flex: 1, minWidth: 100,
    }}>
      <p style={{ margin: 0, fontSize: 11, color: "#6b7280", textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</p>
      <p style={{ margin: "4px 0 0", fontSize: 22, fontWeight: 700, color: "#111827" }}>{value ?? "—"}</p>
      {sub && <p style={{ margin: "2px 0 0", fontSize: 11, color: "#9ca3af" }}>{sub}</p>}
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <h3 style={{ fontSize: 14, fontWeight: 600, color: "#374151", margin: "28px 0 12px",
      textTransform: "uppercase", letterSpacing: 0.6, borderBottom: "1px solid #e5e7eb", paddingBottom: 8 }}>
      {children}
    </h3>
  );
}

export default function MatchDetails() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const location   = useLocation();

  const [match, setMatch] = useState(location.state?.match || null);
  const [error, setError] = useState(null);
  const [tab, setTab]     = useState("overview");

  useEffect(() => {
    if (match) return;
    axios.get(`${API_URL}/matches/${id}`)
      .then(res => setMatch(res.data))
      .catch(() => setError("Could not load match details."));
  }, [id, match]);

  if (error) return (
    <div style={{ padding: 24 }}>
      <button onClick={() => navigate("/")} style={backBtn}>⬅ Back</button>
      <p style={{ color: "#dc2626", marginTop: 16 }}>{error}</p>
    </div>
  );

  if (!match) return (
    <div style={{ padding: 24 }}>
      <button onClick={() => navigate("/")} style={backBtn}>⬅ Back</button>
      <div style={{ marginTop: 32, textAlign: "center", color: "#9ca3af" }}>Loading…</div>
    </div>
  );

  const isLive = match.matchStarted && !match.matchEnded;

  // ── Derived chart data ────────────────────────────────────────────────────

  // Bar chart: runs + wickets per inning
  const inningBarData = (match.score || []).map((s, i) => ({
    name: s.inning
      ? s.inning.replace(" Inning", "").replace("nings", "")
      : `Inn ${i + 1}`,
    Runs: s.r || 0,
    Wickets: s.w || 0,
    Overs: parseFloat(s.o) || 0,
  }));

  // Run rate per inning
  const runRateData = inningBarData.map(d => ({
    name: d.name,
    "Run Rate": d.Overs > 0 ? parseFloat((d.Runs / d.Overs).toFixed(2)) : 0,
  }));

  // Stats
  const totalRuns     = inningBarData.reduce((a, d) => a + d.Runs, 0);
  const totalWickets  = inningBarData.reduce((a, d) => a + d.Wickets, 0);
  const highestScore  = inningBarData.length > 0
    ? inningBarData.reduce((a, d) => d.Runs > a.Runs ? d : a, inningBarData[0])
    : null;
  const avgRunRate    = runRateData.length > 0
    ? (runRateData.reduce((a, d) => a + d["Run Rate"], 0) / runRateData.length).toFixed(2)
    : null;

  const hasScoreData = inningBarData.length > 0;

  return (
    <div style={{ padding: "24px 20px", maxWidth: 720, margin: "0 auto" }}>

      <button onClick={() => navigate("/")} style={backBtn}>⬅ Back</button>

      {/* Live badge */}
      {isLive && (
        <div style={{ margin: "16px 0 4px" }}>
          <span style={{ background: "#fef2f2", color: "#dc2626", padding: "3px 12px",
            borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
            🔴 LIVE
          </span>
        </div>
      )}

      {/* Title */}
      <h2 style={{ margin: "12px 0 6px", fontSize: 20, fontWeight: 700, color: "#111827" }}>
        {match.name}
      </h2>
      <p style={{ margin: "0 0 4px", fontSize: 14, color: "#4b5563" }}>{match.status}</p>
      <p style={{ margin: "0 0 4px", fontSize: 13, color: "#6b7280" }}>📍 {match.venue}</p>
      {match.matchType && (
        <p style={{ margin: "0 0 4px", fontSize: 13, color: "#6b7280" }}>
          🏷 {match.matchType.toUpperCase()}
        </p>
      )}
      {match.dateTimeGMT && (
        <p style={{ margin: "0 0 16px", fontSize: 13, color: "#6b7280" }}>
          🕐 {new Date(match.dateTimeGMT).toLocaleString()}
        </p>
      )}

      {/* Teams row */}
      {match.teamInfo?.length > 0 && (
        <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
          {match.teamInfo.map((team, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 10,
              background: "#f9fafb", borderRadius: 10, padding: "8px 14px",
              border: `2px solid ${TEAM_COLORS[i] || "#e5e7eb"}`,
            }}>
              {team.img && (
                <img src={team.img} alt={team.name}
                  style={{ width: 28, height: 28, borderRadius: "50%" }}
                  onError={e => { e.target.style.display = "none"; }} />
              )}
              <span style={{ fontWeight: 600, fontSize: 14 }}>{team.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20, borderBottom: "1px solid #e5e7eb" }}>
        {["overview", "analysis"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: "8px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer",
            border: "none", background: "none", textTransform: "capitalize",
            color: tab === t ? "#2563eb" : "#6b7280",
            borderBottom: tab === t ? "2px solid #2563eb" : "2px solid transparent",
            marginBottom: -1,
          }}>
            {t}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW TAB ── */}
      {tab === "overview" && (
        <>
          {/* Stat boxes */}
          {hasScoreData && (
            <>
              <SectionTitle>Match Summary</SectionTitle>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 8 }}>
                <StatBox label="Total Runs" value={totalRuns} />
                <StatBox label="Total Wickets" value={totalWickets} />
                <StatBox label="Avg Run Rate" value={avgRunRate} sub="runs/over" />
                {highestScore && (
                  <StatBox
                    label="Top Score"
                    value={`${highestScore.Runs}/${highestScore.Wickets}`}
                    sub={highestScore.name}
                  />
                )}
              </div>
            </>
          )}

          {/* Scorecard */}
          {hasScoreData && (
            <>
              <SectionTitle>Scorecard</SectionTitle>
              <div style={{ background: "#f9fafb", borderRadius: 12, padding: "4px 0",
                border: "1px solid #e5e7eb", overflow: "hidden" }}>
                {inningBarData.map((s, i) => (
                  <div key={i} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "12px 20px",
                    borderBottom: i < inningBarData.length - 1 ? "1px solid #e5e7eb" : "none",
                    borderLeft: `4px solid ${TEAM_COLORS[i] || "#d1d5db"}`,
                  }}>
                    <span style={{ fontSize: 14, color: "#374151" }}>{s.name}</span>
                    <span style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>
                      {match.score[i].r}/{match.score[i].w}
                      <span style={{ fontWeight: 400, fontSize: 13, color: "#6b7280" }}>
                        {" "}({match.score[i].o} ov)
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}

          {!hasScoreData && (
            <div style={{ textAlign: "center", color: "#9ca3af", padding: "48px 0", fontSize: 14 }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🏏</div>
              No score data available yet.
            </div>
          )}
        </>
      )}

      {/* ── ANALYSIS TAB ── */}
      {tab === "analysis" && (
        <>
          {hasScoreData ? (
            <>
              {/* Runs vs Wickets Bar Chart */}
              <SectionTitle>Runs &amp; Wickets by Innings</SectionTitle>
              <div style={{ background: "#f9fafb", borderRadius: 12, padding: "16px 8px",
                border: "1px solid #e5e7eb", marginBottom: 8 }}>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={inningBarData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="Runs" radius={[4, 4, 0, 0]}>
                      {inningBarData.map((_, i) => (
                        <Cell key={i} fill={TEAM_COLORS[i] || "#6b7280"} />
                      ))}
                    </Bar>
                    <Bar dataKey="Wickets" fill="#fbbf24" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Run Rate Line Chart */}
              <SectionTitle>Run Rate by Innings</SectionTitle>
              <div style={{ background: "#f9fafb", borderRadius: 12, padding: "16px 8px",
                border: "1px solid #e5e7eb" }}>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={runRateData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={v => [`${v} rpo`, "Run Rate"]} />
                    <Line
                      type="monotone" dataKey="Run Rate"
                      stroke="#2563eb" strokeWidth={2.5}
                      dot={{ r: 5, fill: "#2563eb" }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
                <p style={{ textAlign: "center", fontSize: 12, color: "#9ca3af", margin: "8px 0 0" }}>
                  runs per over
                </p>
              </div>

              {/* Insight cards */}
              <SectionTitle>Key Insights</SectionTitle>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {highestScore && (
                  <InsightCard
                    icon="🏆"
                    text={`${highestScore.name} posted the highest score of ${highestScore.Runs}/${highestScore.Wickets}`}
                  />
                )}
                {avgRunRate && (
                  <InsightCard
                    icon="📈"
                    text={`Average run rate across innings: ${avgRunRate} runs per over`}
                  />
                )}
                {inningBarData.length > 1 && (() => {
                  const diff = inningBarData[0].Runs - inningBarData[1].Runs;
                  if (diff === 0) return <InsightCard icon="🤝" text="Scores are tied across both innings" />;
                  const leader = diff > 0 ? inningBarData[0].name : inningBarData[1].name;
                  return (
                    <InsightCard
                      icon="⚡"
                      text={`${leader} leads by ${Math.abs(diff)} runs`}
                    />
                  );
                })()}
              </div>
            </>
          ) : (
            <div style={{ textAlign: "center", color: "#9ca3af", padding: "48px 0", fontSize: 14 }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📊</div>
              Analysis will be available once the match begins.
            </div>
          )}
        </>
      )}
    </div>
  );
}

function InsightCard({ icon, text }) {
  return (
    <div style={{
      display: "flex", alignItems: "flex-start", gap: 12,
      background: "#eff6ff", borderRadius: 10, padding: "12px 16px",
      border: "1px solid #bfdbfe",
    }}>
      <span style={{ fontSize: 18 }}>{icon}</span>
      <span style={{ fontSize: 14, color: "#1e40af", lineHeight: 1.5 }}>{text}</span>
    </div>
  );
}

const backBtn = {
  background: "none", border: "1px solid #d1d5db",
  borderRadius: 8, padding: "6px 14px",
  cursor: "pointer", fontSize: 14, color: "#374151",
};
