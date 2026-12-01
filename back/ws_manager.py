from datetime import datetime, timezone
from fastapi import WebSocket

class ConnectionManager:

    def __init__(self) -> None:
        self.active: dict[WebSocket, str] = {}

    async def connect(self, websocket: WebSocket, name: str) -> None:
        await websocket.accept()
        self.active[websocket] = name

    def disconnect(self, websocket: WebSocket) -> None:
        self.active.pop(websocket, None)

    def users(self) -> list[str]:
        return sorted(set(self.active.values()))

    async def broadcast(self, message: dict) -> None:
        if "at" not in message:
            message = {**message, "at": datetime.now(timezone.utc).isoformat()}

        for websocket in list(self.active):
            try:
                await websocket.send_json(message)
            except Exception:
                self.disconnect(websocket)


manager = ConnectionManager()
