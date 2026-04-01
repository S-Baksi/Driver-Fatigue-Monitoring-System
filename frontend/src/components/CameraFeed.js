import React, { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Dashboard from "./Dashboard";

const CameraFeed = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const socketRef = useRef(null);
  const intervalRef = useRef(null);
  const alarmRef = useRef(null);
  const alertCooldownRef = useRef(0);

  const [status, setStatus] = useState("NO_FACE");
  const [score, setScore] = useState(0);
  const [connected, setConnected] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const navigate = useNavigate();

  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fatigueHistory")) || []; }
    catch { return []; }
  });

  const [events, setEvents] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fatigueEvents")) || []; }
    catch { return []; }
  });

  useEffect(() => {
    let isMounted = true;
    const videoElement = videoRef.current;

    alarmRef.current = new Audio(process.env.PUBLIC_URL + "/alarm.wav");
    alarmRef.current.preload = "auto";
    alarmRef.current.volume = 1.0;

    const unlockAudio = () => {
      alarmRef.current.play().then(() => {
        alarmRef.current.pause();
        alarmRef.current.currentTime = 0;
      }).catch(() => {});
      window.removeEventListener("click", unlockAudio);
    };
    window.addEventListener("click", unlockAudio);

    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: "user" } })
      .then(stream => { if (videoElement) videoElement.srcObject = stream; })
      .catch(err => console.error("Camera error:", err));

    const socket = new WebSocket("ws://localhost:8000/ws");
    socketRef.current = socket;

    socket.onopen = () => {
      if (!isMounted) return;
      setConnected(true);
      intervalRef.current = setInterval(() => {
        if (videoRef.current && canvasRef.current && socket.readyState === WebSocket.OPEN) {
          const canvas = canvasRef.current;
          const ctx = canvas.getContext("2d");
          canvas.width = 640; canvas.height = 480;
          ctx.drawImage(videoRef.current, 0, 0, 640, 480);
          socket.send(canvas.toDataURL("image/jpeg", 0.6));
        }
      }, 150);
    };

    socket.onmessage = (event) => {
      if (!isMounted) return;
      const data = JSON.parse(event.data);
      const newScore = data.fatigue_score || 0;
      const newStatus = data.status || "NORMAL";

      setStatus(newStatus);
      setScore(newScore);

      setHistory(prev => {
        const updated = [...prev, newScore].slice(-50);
        localStorage.setItem("fatigueHistory", JSON.stringify(updated));
        return updated;
      });

      if (newStatus === "DROWSY") {
        const now = Date.now();
        if (now - alertCooldownRef.current > 8000) {
          alertCooldownRef.current = now;
          alarmRef.current?.play().catch(() => {});

          setShowAlert(true);
          setTimeout(() => setShowAlert(false), 4000);

          const newEvent = { time: new Date().toLocaleTimeString(), message: "Drowsy Detected" };
          setEvents(prev => {
            const updated = [newEvent, ...prev].slice(0, 50);
            localStorage.setItem("fatigueEvents", JSON.stringify(updated));
            return updated;
          });
        }
      }
    };

    socket.onerror = () => setConnected(false);
    socket.onclose = () => { if (isMounted) setConnected(false); };

    return () => {
      isMounted = false;
      clearInterval(intervalRef.current);
      if (socketRef.current?.readyState <= 1) socketRef.current.close();
      videoElement?.srcObject?.getTracks().forEach(t => t.stop());
    };
  }, []);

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
          <div className={`conn-badge ${connected ? "connected" : "disconnected"}`}>
            <span className="dot" />
            {connected ? "Live" : "Offline"}
          </div>
          <button className="btn btn-primary" onClick={() => navigate("/analytics")}>
            Analytics →
          </button>
        </div>
      </nav>

      {/* DROWSY ALERT BANNER */}
      {showAlert && (
        <div className="alert-banner">
          ⚠️ DROWSINESS DETECTED — Please pull over safely!
        </div>
      )}

      {/* MAIN LAYOUT */}
      <div className="monitoring-layout">
        {/* CAMERA PANEL */}
        <div className="camera-panel">
          <div className="camera-panel-header">
            <span className="camera-panel-title">Live Camera Feed</span>
          </div>
          <div className="camera-video-wrapper">
            <video ref={videoRef} autoPlay playsInline muted className="video-feed" />
            <canvas ref={canvasRef} style={{ display: "none" }} />
            <div className="video-overlay" />
            <div className={`status-overlay-badge ${status}`}>{status.replace("_", " ")}</div>
          </div>
        </div>

        {/* DASHBOARD */}
        <Dashboard status={status} score={score} history={history} events={events} />
      </div>
    </>
  );
};

export default CameraFeed;
