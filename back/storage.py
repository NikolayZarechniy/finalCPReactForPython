from datetime import datetime, timedelta, timezone

from models import Task

tasks_db: list[Task] = []


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def next_task_id() -> int:
    return max((task.id for task in tasks_db), default=0) + 1
