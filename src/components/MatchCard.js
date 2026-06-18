import React from "react";

function TeamAvatar({ team }) {
  return (
    <div style={{ textAlign: "center", minWidth: 60 }}>
      {team.img ? (
        <img
          src={team.img}
          alt={team.name}
          style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }}
          onError={(e) => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }}
        />
      ) : null}
      <div
        style={{
          display: team.img ? "none" : "flex",
          width: 40, height: 40, borderRadius: "50%",
          background: "#e0e7ff", color: "#3730a3",
          alignItems: "center", justifyContent: "center",
          fontWeight: 700, fontSize: 13, margin: "0 auto",
        }}
      >
        {team.shortname || "??"}
      </div>
      <p style={{ margin: "6px 0 0", fontSize: 13, fontWeight: 600, color: "#374151" }}>
        {team.shortname}
      </p>
    </div>
  );
}

function ScoreLine({ score }) {
  if (!score || score.length === 0) return null;
  return (
    <div style={{ marginTop: 8 }}>
      {score.map((s, i) => (
        <p key={i} style={{ margin: "2px 0", fontSize: 13, color: "#374151", textAlign: "center" }}>
          <strong>{s.inning}:</strong> {s.r}/{s.w} ({s.o} ov)
        </p>
      ))}
    </div>
  );
}

export function MatchCard({ match, onClick }) {
  const isLive = match.matchStarted && !match.matchEnded;

  return (
    <div
      onClick={onClick}
      style={{
        border: isLive ? "1.5px solid #ef4444" : "1px solid #e5e7eb",
        padding: "16px 20px",
        marginBottom: 16,
        borderRadius: 14,
        cursor: "pointer",
        background: "#fff",
        boxShadow: isLive
          ? "0 0 0 3px rgba(239,68,68,0.08), 0 2px 8px rgba(0,0,0,0.06)"
          : "0 2px 8px rgba(0,0,0,0.05)",
        transition: "transform 0.15s, box-shadow 0.15s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = isLive
          ? "0 0 0 3px rgba(239,68,68,0.08), 0 2px 8px rgba(0,0,0,0.06)"
          : "0 2px 8px rgba(0,0,0,0.05)";
      }}
    >
      {/* Live badge */}
      {isLive && (
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
          <span style={{
            background: "#fef2f2", color: "#dc2626",
            padding: "2px 10px", borderRadius: 999,
            fontSize: 12, fontWeight: 700, letterSpacing: 0.5,
            display: "inline-flex", alignItems: "center", gap: 5,
          }}>
            <span style={{
              width: 7, height: 7, borderRadius: "50%",
              background: "#dc2626", display: "inline-block",
              animation: "pulse 1.2s ease-in-out infinite",
            }} />
            LIVE
          </span>
        </div>
      )}

      {/* Match name */}
      <h3 style={{ textAlign: "center", margin: "0 0 12px", fontSize: 15, fontWeight: 600, color: "#111827" }}>
        {match.name}
      </h3>

      {/* Teams */}
      {match.teamInfo?.length > 0 && (
        <div style={{ display: "flex", justifyContent: "space-around", margin: "0 0 10px" }}>
          {match.teamInfo.map((team, i) => (
            <TeamAvatar key={i} team={team} />
          ))}
        </div>
      )}

      {/* Score */}
      <ScoreLine score={match.score} />

      {/* Status */}
      {!isLive && (
        <p style={{ textAlign: "center", fontSize: 13, color: "#6b7280", margin: "8px 0 4px" }}>
          {match.status}
        </p>
      )}

      {/* Venue */}
      <p style={{ fontSize: 12, color: "#9ca3af", margin: "6px 0 0" }}>
        📍 {match.venue}
      </p>
    </div>
  );
}
