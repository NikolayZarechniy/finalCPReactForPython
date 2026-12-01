import { NavLink, Outlet, useLocation } from 'react-router-dom';

import { useRealtime } from '../realtime.jsx';
import NameInput from './NameInput.jsx';

const CONNECTION_LABELS = {
  connecting: 'Подключение…',
  online: 'В сети',
  offline: 'Нет связи',
};

export default function Layout() {
  const { connection, users, error, clearError } = useRealtime();
  const location = useLocation();
  const onBoardPage = location.pathname === '/' || location.pathname.startsWith('/tasks/');
  const navClass = (active) => `nav-link${active ? ' active' : ''}`;

  return (
    <div className="app">
      <header className="topbar">
        <div className="container topbar-inner">
          <NavLink to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
            <span className="brand-text">Доска задач</span>
          </NavLink>

          <nav className="nav">
            <NavLink to="/" end className={navClass(onBoardPage)}>
              Доска
            </NavLink>
            <NavLink to="/new" className={({ isActive }) => navClass(isActive)}>
              Новая задача
            </NavLink>
          </nav>

          <div className="topbar-side">
            <span
              className={`connection ${connection}`}
              title="Состояние WebSocket-соединения с бэкендом"
            >
              <span className="dot" />
              {CONNECTION_LABELS[connection]}
            </span>

            <span
              className="peers"
              title={users.length ? users.join(', ') : 'Пока никого нет онлайн'}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9.5" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              {users.length}
            </span>

            <NameInput />
          </div>
        </div>
      </header>

      {error && (
        <div className="container">
          <div className="alert" role="alert">
            <span>{error}</span>
            <button type="button" className="alert-close" onClick={clearError} aria-label="Закрыть">
              ×
            </button>
          </div>
        </div>
      )}

      <main className="container main">
        <Outlet />
      </main>

      <footer className="footer container">
        FastAPI · WebSocket · React — изменения задач приходят без перезагрузки страницы
      </footer>
    </div>
  );
}
