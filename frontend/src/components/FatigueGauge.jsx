import React from 'react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

const FatigueGauge = ({ score }) => {
  const color =
    score < 30 ? '#10b981' :
    score < 60 ? '#f59e0b' :
                 '#ef4444';

  const glow =
    score < 30 ? 'rgba(16,185,129,0.5)' :
    score < 60 ? 'rgba(245,158,11,0.5)' :
                 'rgba(239,68,68,0.6)';

  const label =
    score < 30 ? 'Alert' :
    score < 60 ? 'Tired' :
                 'Drowsy';

  return (
    <div className="gauge-container">
      <div className="gauge-glow" style={{ boxShadow: `0 0 28px ${glow}` }} />
      <CircularProgressbar
        value={score}
        text={`${Math.round(score)}`}
        styles={buildStyles({
          pathColor: color,
          textColor: '#eef4ff',
          trailColor: 'rgba(255,255,255,0.05)',
          textSize: '26px',
          pathTransitionDuration: 0.4,
          strokeLinecap: 'round',
        })}
      />
      <div className="gauge-label" style={{ color }}>{label}</div>
    </div>
  );
};

export default FatigueGauge;
