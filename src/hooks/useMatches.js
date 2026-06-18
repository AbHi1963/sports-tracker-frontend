import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const POLL_INTERVAL = 60 * 1000; // refresh every 60s

export function useMatches() {
  const [matches, setMatches]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [source, setSource]     = useState(null); // "api" | "cache" | "stale-cache" | "fallback"
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchMatches = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/matches`);
      const body = res.data;

      // Backend now returns { source, data }
      const data = Array.isArray(body) ? body : (body.data || []);
      setMatches(data);
      setSource(body.source || "api");
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError("Could not load matches. Check your connection or try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  // Live polling
  useEffect(() => {
    const interval = setInterval(fetchMatches, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchMatches]);

  return { matches, loading, error, source, lastUpdated, refetch: fetchMatches };
}
