from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import FRONTEND_URL
from routers import tasks_router, ws_router

app = FastAPI(
    title="Доска задач в реальном времени",
    description="Финальный проект: FastAPI + WebSocket + React",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tasks_router)
app.include_router(ws_router)

@app.get("/", tags=["health"])
def health():
    return {"status": "ok", "docs": "/docs", "websocket": "/ws"}
