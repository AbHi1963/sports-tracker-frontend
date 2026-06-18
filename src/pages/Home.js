import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useMatches } from "../hooks/useMatches";
import { MatchCard } from "../components/MatchCard";
import { SkeletonCard } from "../components/SkeletonCard";

const TEAMS = ["India", "Australia", "Pakistan", "Bangladesh", "England", "South Africa", "New Zealand", "Sri Lanka"];

const SOURCE_LABELS = {
  api:           { text: "Live data",        color: "#16a34a", bg: "#f0fdf4" },
  cache:         { text: "Cached",           color: "#2563eb", bg: "#eff6ff" },
  "stale-cache": { text: "Stale cache",      color: "#d97706", bg: "#fffbeb" },
  fallback:      { text: "Demo data",        color: "#6b7280", bg: "#f9fafb" },
};

export default function Home() {
  const navigate = useNavigate();
  const { matches, loading, error, source, lastUpdated, refetch } = useMatches();

  const [filter, setFilter]           = useState("all");
  const [favoriteTeam, setFavoriteTeam] = useState("");
  const [search, setSearch]           = useState("");

  const filtered = useMemo(() => {
    return matches.filter((match) => {
      if (filter === "live"     && !(match.matchStarted && !match.matchEnded)) return false;
      if (filter === "finished" && !match.matchEnded)                           return false;
      if (filter === "upcoming" && (match.matchStarted || match.matchEnded))   return false;
      if (favoriteTeam && !match.teams?.includes(favoriteTeam))                return false;
      if (search && !match.name.toLowerCase().includes(search.toLowerCase()))  return false;
      return true;
    });
  }, [matches, filter, favoriteTeam, search]);

  const liveCount = matches.filter(m => m.matchStarted && !m.matchEnded).length;
  const src = SOURCE_LABELS[source] || SOURCE_LABELS.api;

  return (
    <div style={{ padding: "24px 20px", maxWidth: 860, margin: "0 auto" }}>

      {/* ── Header ── */}
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: "#111827" }}>
          🏏 Cricket Score Tracker
        </h1>
        <p style={{ margin: "6px 0 0", fontSize: 13, color: "#6b7280" }}>
          Live · Recent · Upcoming matches
        </p>
      </div>

      {/* ── Status bar ── */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "#f9fafb", borderRadius: 10, padding: "10px 16px", marginBottom: 20,
        border: "1px solid #e5e7eb", flexWrap: "wrap", gap: 8,
      }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          {liveCount > 0 && (
            <span style={{ background: "#fef2f2", color: "#dc2626", padding: "2px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
              🔴 {liveCount} LIVE
            </span>
          )}
          <span style={{ background: src.bg, color: src.color, padding: "2px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
            {src.text}
          </span>
          {lastUpdated && (
            <span style={{ fontSize: 12, color: "#9ca3af" }}>
              Updated {lastUpdated.toLocaleTimeString()}
            </span>
          )}
        </div>
        <button
          onClick={refetch}
          style={{ fontSize: 12, color: "#2563eb", background: "none", border: "none", cursor: "pointer", padding: 0, fontWeight: 600 }}
        >
          ↻ Refresh
        </button>
      </div>

      {/* ── Search ── */}
      <input
        type="text"
        placeholder="Search matches…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: "100%", padding: "10px 14px", borderRadius: 10,
          border: "1px solid #d1d5db", fontSize: 14, marginBottom: 16,
          outline: "none", boxSizing: "border-box",
        }}
      />

      {/* ── Filters ── */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {["all", "live", "upcoming", "finished"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: "7px 16px", borderRadius: 999, fontSize: 13,
              border: "1px solid",
              borderColor: filter === f ? "#2563eb" : "#d1d5db",
              background: filter === f ? "#2563eb" : "#fff",
              color: filter === f ? "#fff" : "#374151",
              cursor: "pointer", fontWeight: 500, textTransform: "capitalize",
              transition: "all 0.15s",
            }}
          >
            {f}
          </button>
        ))}

        <select
          value={favoriteTeam}
          onChange={(e) => setFavoriteTeam(e.target.value)}
          style={{
            padding: "7px 14px", borderRadius: 999, fontSize: 13,
            border: "1px solid #d1d5db", background: "#fff",
            color: "#374151", cursor: "pointer", marginLeft: "auto",
          }}
        >
          <option value="">All Teams</option>
          {TEAMS.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      {/* ── Error ── */}
      {error && (
        <div style={{
          background: "#fef2f2", border: "1px solid #fca5a5",
          color: "#dc2626", padding: "12px 16px", borderRadius: 10,
          marginBottom: 16, fontSize: 14,
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* ── Skeletons ── */}
      {loading && [0,1,2,3].map(i => <SkeletonCard key={i} />)}

      {/* ── Empty state ── */}
      {!loading && filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#9ca3af" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🏏</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: "#6b7280" }}>No matches found</p>
          <p style={{ fontSize: 14 }}>Try changing your filters or search term.</p>
        </div>
      )}

      {/* ── Match cards ── */}
      {!loading && filtered.map((match) => (
        <MatchCard
          key={match.id}
          match={match}
          onClick={() => navigate(`/match/${match.id}`, { state: { match } })}
        />
      ))}

      {/* ── Shimmer keyframe ── */}
      <style>{`
        @keyframes shimmer { from { background-position: 200% 0 } to { background-position: -200% 0 } }
        @keyframes pulse   { 0%,100%{opacity:1} 50%{opacity:0.4} }
      `}</style>
    </div>
  );
}
