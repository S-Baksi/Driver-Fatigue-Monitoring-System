import React from 'react';
import FatigueGauge from './FatigueGauge';
import FatigueChart from './FatigueChart';
import SessionTimer from './SessionTimer';
import EventLog from './EventLog';

const statusMeta = {
  NORMAL:  { label: 'Alert',    hint: 'Eyes open & attentive',   cls: 'NORMAL' },
  TIRED:   { label: 'Tired',    hint: 'Showing early fatigue',   cls: 'TIRED'  },
  DROWSY:  { label: 'Drowsy',   hint: 'Immediate risk detected', cls: 'DROWSY' },
  NO_FACE: { label: 'No Face',  hint: 'Position face in frame',  cls: 'NO_FACE'},
};

const MetricTile = ({ label, value, sub, accent }) => (
  <div className="metric-tile">
    <div className="metric-tile-label">{label}</div>
    <div className={`metric-tile-value ${accent || ''}`}>{value}</div>
    {sub && <div className="metric-tile-sub">{sub}</div>}
  </div>
);

const Dashboard = ({ status, score, history, events, metrics }) => {
  const meta = statusMeta[status] || statusMeta.NO_FACE;
  const { blink_rate = 0, perclos = 0, eye_closure_frames = 0 } = metrics || {};

  const blinkStatus = blink_rate < 8 ? 'val-danger' : blink_rate < 12 ? 'val-warn' : 'val-ok';
  const perclosStatus = perclos > 60 ? 'val-danger' : perclos > 30 ? 'val-warn' : 'val-ok';

  return (
    <div className="dashboard-panel">

      {/* TOP ROW — Gauge + Status + Timer */}
      <div className="dash-top-row">
        <div className="metric-card gauge-card">
          <div className="metric-card-label">Fatigue Score</div>
          <div className="gauge-wrapper">
            <FatigueGauge score={score} />
          </div>
        </div>

        <div className="metric-card status-card">
          <div className="metric-card-label">Driver Status</div>
          <div className={`status-badge-large ${meta.cls}`}>{meta.label}</div>
          <div className="metric-card-hint">{meta.hint}</div>
        </div>

        <div className="metric-card timer-card">
          <div className="metric-card-label">Session Time</div>
          <SessionTimer />
          <div className="metric-card-hint">active duration</div>
        </div>
      </div>

      {/* METRICS ROW — Blink Rate, PERCLOS, Eye Closure */}
      <div className="metrics-strip">
        <MetricTile
          label="Blink Rate"
          value={blink_rate}
          sub="blinks / min"
          accent={blinkStatus}
        />
        <div className="metrics-strip-divider" />
        <MetricTile
          label="PERCLOS"
          value={`${perclos.toFixed(1)}%`}
          sub="eye closure ratio"
          accent={perclosStatus}
        />
        <div className="metrics-strip-divider" />
        <MetricTile
          label="Eye Closure"
          value={eye_closure_frames}
          sub="consecutive frames"
          accent={eye_closure_frames > 15 ? 'val-danger' : eye_closure_frames > 8 ? 'val-warn' : 'val-ok'}
        />
      </div>

      {/* LIVE CHART */}
      <div className="chart-card">
        <div className="card-header">
          <span className="card-title">Live Fatigue Trend</span>
          <span className="card-badge">Last 100 readings</span>
        </div>
        <FatigueChart history={history} />
      </div>

      {/* RECENT EVENTS */}
      <div className="events-card">
        <div className="card-header">
          <span className="card-title">Recent Detections</span>
          {events.length > 0 && (
            <span className="card-badge danger">{events.length}</span>
          )}
        </div>
        <EventLog events={events} maxItems={5} compact />
      </div>

    </div>
  );
};

export default Dashboard;
