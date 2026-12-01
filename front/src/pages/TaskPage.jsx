import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { PRIORITY_LABELS, PRIORITY_ORDER, STATUS_LABELS, STATUS_ORDER } from '../constants.js';
import { formatDateTime, formatRelative } from '../format.js';
import { useRealtime } from '../realtime.jsx';

export default function TaskPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, loaded, updateTask, removeTask } = useRealtime();

  const taskId = Number(id);
  const task = tasks.find((item) => item.id === taskId);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [formError, setFormError] = useState('');
  const [pending, setPending] = useState(false);

  if (!loaded) {
    return <div className="loading">Подключаемся к серверу…</div>;
  }

  if (!task) {
    return (
      <section className="page narrow">
        <div className="empty-state">
          <h1>Задача не найдена</h1>
          <p className="muted">
            Возможно, её удалили из другой вкладки или ссылка устарела.
          </p>
          <Link className="button" to="/">
            Вернуться на доску
          </Link>
        </div>
      </section>
    );
  }

  const changeStatus = (status) => {
    if (status !== task.status) {
      updateTask(task.id, { status });
    }
  };

  const startEditing = () => {
    setDraft({
      title: task.title,
      description: task.description,
      priority: task.priority,
      assignee: task.assignee,
    });
    setFormError('');
    setEditing(true);
  };

  const cancelEditing = () => {
    setDraft(null);
    setFormError('');
    setEditing(false);
  };

  const update = (field) => (event) => {
    setDraft((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const save = async (event) => {
    event.preventDefault();

    const title = draft.title.trim();
    if (title.length < 3) {
      setFormError('Название должно содержать минимум 3 символа');
      return;
    }

    setFormError('');
    setPending(true);
    const updated = await updateTask(task.id, {
      title,
      description: draft.description.trim(),
      priority: draft.priority,
      assignee: draft.assignee.trim(),
    });
    setPending(false);

    if (updated) {
      setDraft(null);
      setEditing(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Удалить задачу «${task.title}»?`)) return;
    const removed = await removeTask(task.id);
    if (removed) navigate('/');
  };

  return (
    <section className="page narrow">
      <Link to="/" className="back-link">
        ← Назад к доске
      </Link>

      <article className="detail">
        <div className="detail-head">
          <div>
            <p className="eyebrow">Задача #{task.id}</p>
            <h1>{task.title}</h1>
          </div>
          <span className={`pill status-${task.status}`}>{STATUS_LABELS[task.status]}</span>
        </div>

        {editing ? (
          <form className="edit-form" onSubmit={save}>
            <label className="field">
              <span>Название</span>
              <input value={draft.title} onChange={update('title')} maxLength={100} />
            </label>

            <label className="field">
              <span>Описание</span>
              <textarea
                value={draft.description}
                onChange={update('description')}
                rows={5}
                maxLength={1000}
              />
            </label>

            <div className="form-row">
              <label className="field">
                <span>Приоритет</span>
                <select value={draft.priority} onChange={update('priority')}>
                  {PRIORITY_ORDER.map((priority) => (
                    <option key={priority} value={priority}>
                      {PRIORITY_LABELS[priority]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Исполнитель</span>
                <input value={draft.assignee} onChange={update('assignee')} maxLength={50} />
              </label>
            </div>

            {formError && <p className="form-error">{formError}</p>}

            <div className="form-actions">
              <button type="submit" className="button" disabled={pending}>
                {pending ? 'Сохраняем…' : 'Сохранить'}
              </button>
              <button type="button" className="button ghost" onClick={cancelEditing}>
                Отмена
              </button>
            </div>
          </form>
        ) : (
          <>
            <p className="detail-description">{task.description || 'Описание не заполнено.'}</p>

            <dl className="meta-grid">
              <div>
                <dt>Приоритет</dt>
                <dd>
                  <span className={`pill priority-${task.priority}`}>
                    {PRIORITY_LABELS[task.priority]}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Исполнитель</dt>
                <dd>{task.assignee || 'Не назначен'}</dd>
              </div>
              <div>
                <dt>Создана</dt>
                <dd>{formatDateTime(task.created_at)}</dd>
              </div>
              <div>
                <dt>Обновлена</dt>
                <dd>{formatRelative(task.updated_at)}</dd>
              </div>
            </dl>
          </>
        )}

        <div className="detail-section">
          <h2>Статус</h2>
          <div className="status-control">
            {STATUS_ORDER.map((status) => (
              <button
                key={status}
                type="button"
                className={`status-option${task.status === status ? ' active' : ''}`}
                onClick={() => changeStatus(status)}
                disabled={editing}
              >
                {STATUS_LABELS[status]}
              </button>
            ))}
          </div>
          <p className="muted small">
            Смена статуса видна во всех вкладках сразу — без перезагрузки страницы.
          </p>
        </div>

        <div className="detail-actions">
          {!editing && (
            <button type="button" className="button ghost" onClick={startEditing}>
              Редактировать
            </button>
          )}
          <button type="button" className="button danger" onClick={remove}>
            Удалить
          </button>
        </div>
      </article>
    </section>
  );
}
