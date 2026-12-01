from datetime import datetime, timezone
from urllib.parse import unquote
from fastapi import APIRouter, Header, HTTPException
from fastapi import status as http_status
from models import Task, TaskCreate, TaskStatus, TaskUpdate
from storage import next_task_id, seed_tasks, tasks_db
from ws_manager import manager

router = APIRouter(prefix="/tasks", tags=["tasks"])

seed_tasks()


def actor_name(value: str | None) -> str:
    # Имя приходит из заголовка X-Client-Name в percent-encoded виде,
    # потому что HTTP-заголовки не поддерживают кириллицу напрямую.
    value = unquote(value or "").strip()
    return value[:30] or "Гость"


def serialize(task: Task) -> dict:
    return task.model_dump(mode="json")


def find_task(task_id: int) -> Task:
    for task in tasks_db:
        if task.id == task_id:
            return task
    raise HTTPException(
        status_code=http_status.HTTP_404_NOT_FOUND,
        detail="Задача не найдена",
    )


@router.get("/", response_model=list[Task])
def list_tasks(status: TaskStatus | None = None):
    if status is None:
        return tasks_db
    return [task for task in tasks_db if task.status == status]


@router.get("/{task_id}", response_model=Task)
def get_task(task_id: int):
    return find_task(task_id)


@router.post("/", response_model=Task, status_code=http_status.HTTP_201_CREATED)
async def create_task(
    payload: TaskCreate,
    x_client_name: str | None = Header(default=None),
):
    now = datetime.now(timezone.utc)
    task = Task(
        id=next_task_id(),
        created_at=now,
        updated_at=now,
        **payload.model_dump(),
    )
    tasks_db.append(task)

    await manager.broadcast(
        {
            "type": "task_created",
            "task": serialize(task),
            "actor": actor_name(x_client_name),
        }
    )
    return task


@router.patch("/{task_id}", response_model=Task)
async def update_task(
    task_id: int,
    payload: TaskUpdate,
    x_client_name: str | None = Header(default=None),
):
    task = find_task(task_id)

    changes = {
        key: value
        for key, value in payload.model_dump(exclude_unset=True).items()
        if value is not None
    }
    if not changes:
        return task

    for key, value in changes.items():
        setattr(task, key, value)
    task.updated_at = datetime.now(timezone.utc)

    await manager.broadcast(
        {
            "type": "task_updated",
            "task": serialize(task),
            "changed": sorted(changes),
            "actor": actor_name(x_client_name),
        }
    )
    return task


@router.delete("/{task_id}", status_code=http_status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: int,
    x_client_name: str | None = Header(default=None),
):
    task = find_task(task_id)
    tasks_db.remove(task)

    await manager.broadcast(
        {
            "type": "task_deleted",
            "task_id": task.id,
            "title": task.title,
            "actor": actor_name(x_client_name),
        }
    )
