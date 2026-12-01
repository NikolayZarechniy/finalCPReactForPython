import { Link } from 'react-router-dom';

import ActivityFeed from '../components/ActivityFeed.jsx';
import TaskCard from '../components/TaskCard.jsx';
import { STATUS_LABELS, STATUS_ORDER } from '../constants.js';
import { useRealtime } from '../realtime.jsx';

export default function BoardPage() {
  const { tasks, loaded, activity } = useRealtime();

  if (!loaded) {
    return <div className="loading">Подключаемся к серверу…</div>;
  }

  const columns = STATUS_ORDER.map((status) => ({
    status,
    label: STATUS_LABELS[status],
    tasks: tasks.filter((task) => task.status === status),
  }));

  const inProgress = tasks.filter((task) => task.status === 'in_progress').length;
  const done = tasks.filter((task) => task.status === 'done').length;

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>Доска задач</h1>
          <p className="page-subtitle">
            Обновления приходят по WebSocket: откройте приложение во второй вкладке и меняйте
            задачи — здесь всё появится сразу, без перезагрузки.
          </p>
        </div>

        <div className="page-actions">
          <div className="stats">
            <span className="stat">
              <strong>{tasks.length}</strong> всего
            </span>
            <span className="stat">
              <strong>{inProgress}</strong> в работе
            </span>
            <span className="stat">
              <strong>{done}</strong> готово
            </span>
          </div>
          <Link className="button" to="/new">
            + Новая задача
          </Link>
        </div>
      </div>

      <div className="board-layout">
        <div className="board">
          {columns.map((column) => (
            <div className="column" key={column.status}>
              <div className="column-head">
                <h2>{column.label}</h2>
                <span className="count">{column.tasks.length}</span>
              </div>

              <div className="column-body">
                {column.tasks.length === 0 ? (
                  <p className="column-empty">Пусто</p>
                ) : (
                  column.tasks.map((task) => <TaskCard key={task.id} task={task} />)
                )}
              </div>
            </div>
          ))}
        </div>

        <ActivityFeed items={activity} />
      </div>
    </section>
  );
}
