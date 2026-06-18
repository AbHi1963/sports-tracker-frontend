import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import MatchDetails from "./pages/MatchDetails";

function App() {
  return (
    <Router>
      <div style={{ background: "#f3f4f6", minHeight: "100vh", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>

        {/* ── Navbar ── */}
        <div style={{
          background: "#1d4ed8",
          color: "#fff",
          padding: "14px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        }}>
          <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: 0.3 }}>
            🏏 Sports Score Tracker
          </span>
          <span style={{ fontSize: 12, opacity: 0.75 }}>
            Powered by CricAPI
          </span>
        </div>

        <Routes>
          <Route path="/"           element={<Home />} />
          <Route path="/match/:id"  element={<MatchDetails />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
