from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator

TaskStatus = Literal["todo", "in_progress", "done"]
TaskPriority = Literal["low", "medium", "high"]


class TaskBase(BaseModel):
    title: str = Field(max_length=100)
    description: str = Field(default="", max_length=1000)
    status: TaskStatus = "todo"
    priority: TaskPriority = "medium"
    assignee: str = Field(default="", max_length=50)

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 3:
            raise ValueError("Название должно содержать минимум 3 символа")
        return value

    @field_validator("description", "assignee")
    @classmethod
    def strip_text(cls, value: str) -> str:
        return value.strip()


class TaskCreate(TaskBase):
    """Данные для создания задачи."""


class TaskUpdate(BaseModel):
    """Частичное обновление: любое поле можно не передавать."""

    title: str | None = None
    description: str | None = None
    status: TaskStatus | None = None
    priority: TaskPriority | None = None
    assignee: str | None = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str | None) -> str | None:
        if value is None:
            return value
        value = value.strip()
        if len(value) < 3:
            raise ValueError("Название должно содержать минимум 3 символа")
        return value

    @field_validator("description", "assignee")
    @classmethod
    def strip_text(cls, value: str | None) -> str | None:
        if value is None:
            return value
        return value.strip()


class Task(TaskBase):
    id: int
    created_at: datetime
    updated_at: datetime
