import { Link } from 'react-router-dom';

import { CARD_ACTIONS, PRIORITY_LABELS } from '../constants.js';
import { formatTime } from '../format.js';
import { useRealtime } from '../realtime.jsx';

export default function TaskCard({ task }) {
  const { updateTask } = useRealtime();
  const actions = CARD_ACTIONS[task.status] || [];

  return (
    <article className="card">
      <Link to={`/tasks/${task.id}`} className="card-link">
        <div className="card-top">
          <span className={`pill priority-${task.priority}`}>{PRIORITY_LABELS[task.priority]}</span>
          <span className="card-id">#{task.id}</span>
        </div>
        <h3 className="card-title">{task.title}</h3>
        {task.description && <p className="card-desc">{task.description}</p>}
      </Link>

      <div className="card-meta">
        <span className="card-assignee">{task.assignee || 'Без исполнителя'}</span>
        <time dateTime={task.updated_at}>{formatTime(task.updated_at)}</time>
      </div>

      <div className="card-actions">
        {actions.map((action) => (
          <button
            key={action.status}
            type="button"
            className="btn-mini"
            onClick={() => updateTask(task.id, { status: action.status })}
          >
            {action.label}
          </button>
        ))}
      </div>
    </article>
  );
}
