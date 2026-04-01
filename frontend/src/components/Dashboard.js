import React from "react";
import FatigueGauge from "./FatigueGauge";
import FatigueChart from "./FatigueChart";
import SessionTimer from "./SessionTimer";

const Dashboard = ({ status, score, history }) => {
  const statusLabel = { NORMAL: "Alert", DROWSY: "Drowsy", NO_FACE: "No Face" };

  return (
    <div className="dashboard-panel">
      {/* TOP METRICS */}
      <div className="metrics-row">
        <div className="metric-card">
          <div className="metric-card-label">Fatigue Score</div>
          <div className="gauge-wrapper">
            <FatigueGauge score={score} />
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-card-label">Driver Status</div>
          <div className={`metric-card-value ${status}`}>
            {statusLabel[status] || status}
          </div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 6 }}>
            {status === "NORMAL" && "Eyes open & alert"}
            {status === "DROWSY" && "Fatigue detected!"}
            {status === "NO_FACE" && "Face not detected"}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-card-label">Session Time</div>
          <SessionTimer />
        </div>
      </div>

      {/* LIVE CHART */}
      <div className="chart-card">
        <div className="card-title">Live Fatigue Trend</div>
        <FatigueChart history={history} />
      </div>
    </div>
  );
};

export default Dashboard;
