from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from .fatigue_engine import FatigueEngine
from .utils import base64_to_frame

app = FastAPI()

engine = FatigueEngine("face_landmarker.task")


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("WebSocket connected")

    try:
        while True:
            data = await websocket.receive_text()

            frame = base64_to_frame(data)
            result = engine.process_frame(frame)

            await websocket.send_json(result)

    except WebSocketDisconnect:
        print("Client disconnected safely")

    except Exception as e:
        print("Unexpected WebSocket error:", e)