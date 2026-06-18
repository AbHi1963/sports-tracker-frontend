import React from "react";

const shimmer = {
  background: "linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%)",
  backgroundSize: "200% 100%",
  animation: "shimmer 1.4s infinite",
  borderRadius: 8,
};

export function SkeletonCard() {
  return (
    <div style={{
      border: "1px solid #e5e7eb", padding: "16px 20px",
      marginBottom: 16, borderRadius: 14, background: "#fff",
    }}>
      <div style={{ ...shimmer, height: 16, width: "60%", margin: "0 auto 16px" }} />
      <div style={{ display: "flex", justifyContent: "space-around", marginBottom: 12 }}>
        {[0, 1].map(i => (
          <div key={i} style={{ textAlign: "center" }}>
            <div style={{ ...shimmer, width: 40, height: 40, borderRadius: "50%", margin: "0 auto 6px" }} />
            <div style={{ ...shimmer, height: 12, width: 30, margin: "0 auto" }} />
          </div>
        ))}
      </div>
      <div style={{ ...shimmer, height: 12, width: "40%", margin: "8px auto" }} />
      <div style={{ ...shimmer, height: 12, width: "30%", margin: "6px auto 0" }} />
    </div>
  );
}
