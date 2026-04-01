import React, { useEffect, useState } from "react";

const SessionTimer = () => {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const pad = n => String(n).padStart(2, "0");

  return (
    <div className="timer-value">
      {h > 0 && <>{pad(h)}:</>}{pad(m)}:{pad(s)}
    </div>
  );
};

export default SessionTimer;
