import React from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

const FatigueGauge = ({ score }) => {
  const color =
    score < 30 ? "#10b981" :
    score < 60 ? "#f59e0b" :
                 "#ef4444";

  return (
    <CircularProgressbar
      value={score}
      text={`${Math.round(score)}`}
      styles={buildStyles({
        pathColor: color,
        textColor: "#f0f6ff",
        trailColor: "rgba(255,255,255,0.06)",
        textSize: "26px",
        pathTransitionDuration: 0.4,
      })}
    />
  );
};

export default FatigueGauge;
