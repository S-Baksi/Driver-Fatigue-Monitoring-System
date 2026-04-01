import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import FatigueChart from '../components/FatigueChart';
import EventLog from '../components/EventLog';

const Analytics = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [history, setHistory] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    try {
      setHistory(JSON.parse(localStorage.getItem('fatigueHistory')) || []);
      setEvents(JSON.parse(localStorage.getItem('fatigueEvents')) || []);
    } catch {}
  }, []);

  const avgScore = history.length
    ? (history.reduce((a, b) => a + b, 0) / history.length).toFixed(1)
    : '—';

  const maxScore = history.length ? Math.max(...history).toFixed(0) : '—';

  const safeReadings = history.filter(s => s < 30).length;
  const safePct = history.length
    ? Math.round((safeReadings / history.length) * 100)
    : '—';

  const clearData = () => {
    localStorage.removeItem('fatigueHistory');
    localStorage.removeItem('fatigueEvents');
    setHistory([]);
    setEvents([]);
  };

  return (
    <>
      <Navbar location={location} navigate={navigate}>
        <button className="btn btn-ghost" onClick={() => navigate('/')}>
          ← Live Monitor
        </button>
        <button className="btn btn-danger" onClick={clearData}>
          Clear Data
        </button>
      </Navbar>

      <div className="analytics-page">
        <div className="analytics-header">
          <div className="analytics-header-text">
            <h1>Session Analytics</h1>
            <p>Review fatigue trends and drowsy detection events from your monitoring session.</p>
          </div>
          <div className="analytics-header-meta">
            {history.length > 0 && (
              <span className="readings-badge">{history.length} readings recorded</span>
            )}
          </div>
        </div>

        <div className="summary-grid">
          <div className="summary-card blue">
            <div className="summary-card-icon-wrap blue">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            </div>
            <div className="summary-card-label">Average Score</div>
            <div className="summary-card-value">{avgScore}</div>
            <div className="summary-card-sub">out of 100</div>
          </div>

          <div className="summary-card gold">
            <div className="summary-card-icon-wrap gold">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            </div>
            <div className="summary-card-label">Peak Score</div>
            <div className="summary-card-value">{maxScore}</div>
            <div className="summary-card-sub">highest recorded</div>
          </div>

          <div className="summary-card red">
            <div className="summary-card-icon-wrap red">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            </div>
            <div className="summary-card-label">Drowsy Events</div>
            <div className="summary-card-value">{events.length}</div>
            <div className="summary-card-sub">alerts triggered</div>
          </div>

          <div className="summary-card green">
            <div className="summary-card-icon-wrap green">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
            <div className="summary-card-label">Safe Driving</div>
            <div className="summary-card-value">{typeof safePct === 'number' ? `${safePct}%` : safePct}</div>
            <div className="summary-card-sub">of session time</div>
          </div>
        </div>

        <div className="analytics-grid">
          <div className="analytics-card">
            <div className="analytics-card-header">
              <div>
                <h3>Fatigue Score Over Time</h3>
                <p className="analytics-card-desc">Smoothed fatigue index across the session</p>
              </div>
              <span className="card-badge">{history.length} readings</span>
            </div>
            {history.length === 0
              ? (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                  </div>
                  <span>No data recorded yet</span>
                  <p>Start a monitoring session to see your fatigue trend.</p>
                </div>
              )
              : <FatigueChart history={history} />
            }
          </div>

          <div className="analytics-card">
            <div className="analytics-card-header">
              <div>
                <h3>Detection Log</h3>
                <p className="analytics-card-desc">Drowsiness alerts from this session</p>
              </div>
              {events.length > 0 && (
                <span className="card-badge danger">{events.length} events</span>
              )}
            </div>
            <EventLog events={events} />
          </div>
        </div>
      </div>
    </>
  );
};

export default Analytics;
