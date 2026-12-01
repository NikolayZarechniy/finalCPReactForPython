import { formatTime } from '../format.js';

export default function ActivityFeed({ items }) {
  return (
    <aside className="panel">
      <div className="panel-head">
        <h2>Активность</h2>
        <span className="live-badge">
          <span className="dot" />
          live
        </span>
      </div>

      {items.length === 0 ? (
        <p className="panel-empty">Пока тихо. Создайте задачу или смените её статус — событие появится здесь сразу.</p>
      ) : (
        <ul className="feed">
          {items.map((item) => (
            <li key={item.id} className={`feed-item ${item.type}`}>
              <span className="feed-dot" />
              <div className="feed-body">
                <p className="feed-text">{item.text}</p>
                <p className="feed-meta">
                  {item.actor} · {formatTime(item.at)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
