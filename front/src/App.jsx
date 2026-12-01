import { Link, Route, Routes } from 'react-router-dom';

import Layout from './components/Layout.jsx';
import BoardPage from './pages/BoardPage.jsx';
import NewTaskPage from './pages/NewTaskPage.jsx';
import TaskPage from './pages/TaskPage.jsx';

function NotFoundPage() {
  return (
    <section className="page narrow">
      <div className="empty-state">
        <h1>Страница не найдена</h1>
        <p className="muted">Такого адреса в приложении нет.</p>
        <Link className="button" to="/">
          На доску
        </Link>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<BoardPage />} />
        <Route path="/new" element={<NewTaskPage />} />
        <Route path="/tasks/:id" element={<TaskPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
