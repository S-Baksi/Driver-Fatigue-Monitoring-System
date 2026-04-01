import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FatigueChart from "./components/FatigueChart";
import EventLog from "./components/EventLog";

const Analytics = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    try {
      setHistory(JSON.parse(localStorage.getItem("fatigueHistory")) || []);
      setEvents(JSON.parse(localStorage.getItem("fatigueEvents")) || []);
    } catch {}
  }, []);

  const avgScore = history.length
    ? (history.reduce((a, b) => a + b, 0) / history.length).toFixed(1)
    : "—";

  const maxScore = history.length ? Math.max(...history) : "—";

  const clearData = () => {
    localStorage.removeItem("fatigueHistory");
    localStorage.removeItem("fatigueEvents");
    setHistory([]); setEvents([]);
  };

  return (
    <>
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="navbar-icon">🚗</div>
          <div>
            <div className="navbar-title">FatigueGuard</div>
            <div className="navbar-subtitle">Driver Safety System</div>
          </div>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-ghost" onClick={() => navigate("/")}>
            ← Live Monitor
          </button>
          <button className="btn btn-danger" onClick={clearData}>
            Clear Data
          </button>
        </div>
      </nav>

      <div className="analytics-page">
        <div className="analytics-page-header">
          <h1>Session Analytics</h1>
          <p>Review fatigue trends and drowsy detection events from your session.</p>
        </div>

        {/* SUMMARY CARDS */}
        <div className="summary-grid">
          <div className="summary-card blue">
            <div className="summary-card-label">Average Score</div>
            <div className="summary-card-value">{avgScore}</div>
            <div className="summary-card-sub">out of 100</div>
          </div>
          <div className="summary-card gold">
            <div className="summary-card-label">Peak Score</div>
            <div className="summary-card-value">{maxScore}</div>
            <div className="summary-card-sub">highest recorded</div>
          </div>
          <div className="summary-card red">
            <div className="summary-card-label">Drowsy Events</div>
            <div className="summary-card-value">{events.length}</div>
            <div className="summary-card-sub">alerts triggered</div>
          </div>
        </div>

        {/* MAIN GRID */}
        <div className="analytics-grid">
          <div className="analytics-card">
            <h3>Fatigue Score Over Time</h3>
            {history.length === 0
              ? <div className="empty-state"><div className="empty-state-icon">📊</div>No data recorded yet</div>
              : <FatigueChart history={history} />
            }
          </div>

          <div className="analytics-card">
            <h3>Detection Log</h3>
            <EventLog events={events} />
          </div>
        </div>
      </div>
    </>
  );
};

export default Analytics;
