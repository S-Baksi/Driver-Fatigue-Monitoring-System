# 🚀 Real-time Driver Fatigue Monitoring System using AI and Full-Stack Architecture

This project detects driver drowsiness using computer vision and provides live monitoring via a dashboard.

A real-time driver fatigue detection system using facial landmark analysis, with a FastAPI backend and React frontend.

## Features

- Real-time eye closure detection (PERCLOS)
- Yawn detection
- Head drop detection
- Fatigue score dashboard with live charts and alerts

## Tech Stack

- **Backend:** FastAPI, MediaPipe, OpenCV, WebSockets
- **Frontend:** React, Chart.js, Recharts

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app & WebSocket endpoint
│   │   ├── fatigue_engine.py # Core detection logic
│   │   ├── config.py         # Thresholds & tuning parameters
│   │   └── utils.py
│   ├── face_landmarker.task  # MediaPipe model file
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/       # Dashboard, CameraFeed, Charts, etc.
    │   └── pages/            # Monitoring, Analytics
    └── package.json
```

## Getting Started

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

> The backend requires `face_landmarker.task` (MediaPipe model) in the `backend/` directory.

### Frontend

```bash
cd frontend
npm install
npm start
```

The frontend runs on `http://localhost:3000` and connects to the backend WebSocket at `ws://localhost:8000/ws`.

## Configuration

Fatigue detection thresholds can be tuned in `backend/app/config.py`:

| Parameter | Default | Description |
|---|---|---|
| `PERCLOS_WINDOW` | 900 frames | Sliding window for eye closure ratio |
| `EYE_AR_CONSEC_FRAMES` | 15 | Consecutive frames to trigger eye closure alert |
| `YAWN_DETECTION_THRESHOLD` | 0.4 | Mouth aspect ratio threshold for yawn |
| `HEAD_DROP_DETECTION_THRESHOLD` | 0.5 | Head pitch threshold for head drop |


## Demo

🎬 Video Demo: https://youtu.be/tz0du9sfm7w
