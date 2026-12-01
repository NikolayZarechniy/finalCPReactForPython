from datetime import datetime, timezone
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from storage import tasks_db
from ws_manager import manager

router = APIRouter(tags=["websocket"])

@router.websocket("/ws")
async def task_board_socket(websocket: WebSocket, name: str = "Гость"):
    client_name = (name or "").strip()[:30] or "Гость"
    await manager.connect(websocket, client_name)

    try:
        await websocket.send_json(
            {
                "type": "snapshot",
                "tasks": [task.model_dump(mode="json") for task in tasks_db],
                "users": manager.users(),
                "server_time": datetime.now(timezone.utc).isoformat(),
            }
        )
        await manager.broadcast({"type": "presence", "users": manager.users()})

        while True:
            message = await websocket.receive_json()
            if message.get("type") == "ping":
                await websocket.send_json({"type": "pong"})
    except WebSocketDisconnect:
        pass
    finally:
        manager.disconnect(websocket)
        await manager.broadcast({"type": "presence", "users": manager.users()})
