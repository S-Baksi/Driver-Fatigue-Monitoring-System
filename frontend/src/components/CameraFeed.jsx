import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Dashboard from './Dashboard';

const CameraFeed = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const socketRef = useRef(null);
  const intervalRef = useRef(null);
  const alarmRef = useRef(null);
  const alertCooldownRef = useRef(0);

  const [status, setStatus] = useState('NO_FACE');
  const [score, setScore] = useState(0);
  const [connected, setConnected] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [metrics, setMetrics] = useState({ blink_rate: 0, perclos: 0, eye_closure_frames: 0 });
  const [yawnDetected, setYawnDetected] = useState(false);
  const [headDropDetected, setHeadDropDetected] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('fatigueHistory')) || []; }
    catch { return []; }
  });

  const [events, setEvents] = useState(() => {
    try { return JSON.parse(localStorage.getItem('fatigueEvents')) || []; }
    catch { return []; }
  });

  const handleMessage = useCallback((event) => {
    const data = JSON.parse(event.data);
    const newScore = data.fatigue_score ?? 0;
    const newStatus = data.status ?? 'NO_FACE';

    setStatus(newStatus);
    setScore(newScore);
    setMetrics(data.metrics ?? { blink_rate: 0, perclos: 0, eye_closure_frames: 0 });
    setYawnDetected(data.yawn_detected ?? false);
    setHeadDropDetected(data.head_drop_detected ?? false);

    setHistory(prev => {
      const updated = [...prev, newScore].slice(-100);
      localStorage.setItem('fatigueHistory', JSON.stringify(updated));
      return updated;
    });

    if (newStatus === 'DROWSY') {
      const now = Date.now();
      if (now - alertCooldownRef.current > 8000) {
        alertCooldownRef.current = now;
        alarmRef.current?.play().catch(() => {});
        setShowAlert(true);
        setTimeout(() => setShowAlert(false), 4000);

        const newEvent = {
          time: new Date().toLocaleTimeString(),
          message: 'Drowsiness Detected',
          type: 'drowsy',
        };
        setEvents(prev => {
          const updated = [newEvent, ...prev].slice(0, 100);
          localStorage.setItem('fatigueEvents', JSON.stringify(updated));
          return updated;
        });
      }
    }

    if (data.yawn_detected) {
      const newEvent = {
        time: new Date().toLocaleTimeString(),
        message: 'Yawn Detected',
        type: 'yawn',
      };
      setEvents(prev => {
        const updated = [newEvent, ...prev].slice(0, 100);
        localStorage.setItem('fatigueEvents', JSON.stringify(updated));
        return updated;
      });
    }

    if (data.head_drop_detected) {
      const newEvent = {
        time: new Date().toLocaleTimeString(),
        message: 'Head Drop Detected',
        type: 'head',
      };
      setEvents(prev => {
        const updated = [newEvent, ...prev].slice(0, 100);
        localStorage.setItem('fatigueEvents', JSON.stringify(updated));
        return updated;
      });
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const videoElement = videoRef.current;

    alarmRef.current = new Audio(process.env.PUBLIC_URL + '/alarm.wav');
    alarmRef.current.preload = 'auto';
    alarmRef.current.volume = 1.0;

    const unlockAudio = () => {
      alarmRef.current.play().then(() => {
        alarmRef.current.pause();
        alarmRef.current.currentTime = 0;
      }).catch(() => {});
      window.removeEventListener('click', unlockAudio);
    };
    window.addEventListener('click', unlockAudio);

    navigator.mediaDevices
      .getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' } })
      .then(stream => { if (videoElement) videoElement.srcObject = stream; })
      .catch(err => console.error('Camera error:', err));

    const socket = new WebSocket('ws://localhost:8000/ws');
    socketRef.current = socket;

    socket.onopen = () => {
      if (!isMounted) return;
      setConnected(true);
      intervalRef.current = setInterval(() => {
        if (videoRef.current && canvasRef.current && socket.readyState === WebSocket.OPEN) {
          const canvas = canvasRef.current;
          const ctx = canvas.getContext('2d');
          canvas.width = 640;
          canvas.height = 480;
          ctx.drawImage(videoRef.current, 0, 0, 640, 480);
          socket.send(canvas.toDataURL('image/jpeg', 0.6));
        }
      }, 150);
    };

    socket.onmessage = handleMessage;
    socket.onerror = () => { if (isMounted) setConnected(false); };
    socket.onclose = () => { if (isMounted) setConnected(false); };

    return () => {
      isMounted = false;
      clearInterval(intervalRef.current);
      if (socketRef.current?.readyState <= 1) socketRef.current.close();
      videoElement?.srcObject?.getTracks().forEach(t => t.stop());
    };
  }, [handleMessage]);

  const statusLabel = { NORMAL: 'Alert', TIRED: 'Tired', DROWSY: 'Drowsy', NO_FACE: 'No Face' };

  return (
    <>
      <Navbar location={location} navigate={navigate}>
        <div className={`conn-badge ${connected ? 'connected' : 'disconnected'}`}>
          <span className="dot" />
          {connected ? 'Live' : 'Offline'}
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/analytics')}>
          Analytics
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </Navbar>

      {showAlert && (
        <div className="alert-banner" role="alert">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          DROWSINESS DETECTED — Pull over safely!
        </div>
      )}

      <div className="monitoring-layout">
        <div className={`camera-panel ${status === 'DROWSY' ? 'panel-danger' : ''}`}>
          <div className="camera-panel-header">
            <div className="camera-panel-title-group">
              <span className="camera-panel-title">Live Camera Feed</span>
              {(yawnDetected || headDropDetected) && (
                <div className="detection-pills">
                  {yawnDetected && <span className="pill pill-warn">Yawn</span>}
                  {headDropDetected && <span className="pill pill-warn">Head Drop</span>}
                </div>
              )}
            </div>
            <div className="camera-panel-indicator">
              <span className="rec-dot" />
              REC
            </div>
          </div>
          <div className="camera-video-wrapper">
            <video ref={videoRef} autoPlay playsInline muted className="video-feed" />
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            <div className="video-overlay" />
            <div className={`status-overlay-badge ${status}`}>
              {statusLabel[status] || status}
            </div>
          </div>
        </div>

        <Dashboard
          status={status}
          score={score}
          history={history}
          events={events}
          metrics={metrics}
        />
      </div>
    </>
  );
};

export default CameraFeed;
