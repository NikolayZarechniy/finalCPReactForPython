import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  PRIORITY_LABELS,
  PRIORITY_ORDER,
  STATUS_LABELS,
  STATUS_ORDER,
} from '../constants.js';
import { useRealtime } from '../realtime.jsx';

export default function NewTaskPage() {
  const navigate = useNavigate();
  const { name, createTask } = useRealtime();

  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    assignee: name,
  });
  const [formError, setFormError] = useState('');
  const [pending, setPending] = useState(false);

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const title = form.title.trim();
    if (title.length < 3) {
      setFormError('Название должно содержать минимум 3 символа');
      return;
    }

    setFormError('');
    setPending(true);
    const task = await createTask({
      title,
      description: form.description.trim(),
      status: form.status,
      priority: form.priority,
      assignee: form.assignee.trim(),
    });
    setPending(false);

    if (task) navigate('/');
  };

  return (
    <section className="page narrow">
      <Link to="/" className="back-link">
        ← Назад к доске
      </Link>

      <div className="page-head">
        <div>
          <h1>Новая задача</h1>
          <p className="page-subtitle">
            Задача сразу появится на доске у всех, кто открыл приложение.
          </p>
        </div>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <label className="field">
          <span>Название</span>
          <input
            value={form.title}
            onChange={update('title')}
            placeholder="Например, проверить WebSocket"
            maxLength={100}
            autoFocus
          />
        </label>

        <label className="field">
          <span>Описание</span>
          <textarea
            value={form.description}
            onChange={update('description')}
            placeholder="Что нужно сделать"
            rows={4}
            maxLength={1000}
          />
        </label>

        <div className="form-row">
          <label className="field">
            <span>Статус</span>
            <select value={form.status} onChange={update('status')}>
              {STATUS_ORDER.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Приоритет</span>
            <select value={form.priority} onChange={update('priority')}>
              {PRIORITY_ORDER.map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_LABELS[priority]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span>Исполнитель</span>
          <input
            value={form.assignee}
            onChange={update('assignee')}
            placeholder="Имя исполнителя"
            maxLength={50}
          />
        </label>

        {formError && <p className="form-error">{formError}</p>}

        <div className="form-actions">
          <button type="submit" className="button" disabled={pending}>
            {pending ? 'Сохраняем…' : 'Создать задачу'}
          </button>
          <Link className="button ghost" to="/">
            Отмена
          </Link>
        </div>
      </form>
    </section>
  );
}
