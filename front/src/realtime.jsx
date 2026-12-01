import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { describeEvent } from './activity.js';
import * as api from './api.js';

const RealtimeContext = createContext(null);

const NAME_KEY = 'taskboard:name';

let activitySeq = 0;

function randomGuestName() {
  return `Гость-${Math.floor(100 + Math.random() * 900)}`;
}

function readStoredName() {
  try {
    const stored = sessionStorage.getItem(NAME_KEY);
    if (stored && stored.trim()) {
      return stored.trim();
    }
    const generated = randomGuestName();
    sessionStorage.setItem(NAME_KEY, generated);
    return generated;
  } catch {
    return randomGuestName();
  }
}

export function RealtimeProvider({ children }) {
  const [name, setName] = useState(readStoredName);
  const [tasks, setTasks] = useState(null);
  const [users, setUsers] = useState([]);
  const [activity, setActivity] = useState([]);
  const [connection, setConnection] = useState('connecting');
  const [error, setError] = useState('');

  const pushActivity = useCallback((message) => {
    setActivity((prev) =>
      [{ id: (activitySeq += 1), ...describeEvent(message) }, ...prev].slice(0, 30)
    );
  }, []);

  // Одно WebSocket-соединение на всё приложение.
  useEffect(() => {
    let socket = null;
    let reconnectTimer = null;
    let pingTimer = null;
    let stopped = false;

    const applyTask = (task) => {
      setTasks((prev) => {
        const list = prev ?? [];
        if (!list.some((item) => item.id === task.id)) {
          return [...list, task];
        }
        return list.map((item) => (item.id === task.id ? task : item));
      });
    };

    const connect = () => {
      if (stopped) return;

      setConnection('connecting');
      socket = new WebSocket(`${api.WS_URL}?name=${encodeURIComponent(name)}`);

      socket.onopen = () => {
        if (stopped) return;
        setConnection('online');

        pingTimer = setInterval(() => {
          if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: 'ping' }));
          }
        }, 25000);
      };

      socket.onmessage = (event) => {
        let message;
        try {
          message = JSON.parse(event.data);
        } catch {
          return;
        }

        switch (message.type) {
          case 'snapshot':
            setTasks(message.tasks);
            setUsers(message.users);
            break;
          case 'presence':
            setUsers(message.users);
            break;
          case 'task_created':
          case 'task_updated':
            applyTask(message.task);
            pushActivity(message);
            break;
          case 'task_deleted':
            setTasks((prev) => (prev ? prev.filter((task) => task.id !== message.task_id) : prev));
            pushActivity(message);
            break;
          default:
            break;
        }
      };

      socket.onclose = () => {
        clearInterval(pingTimer);
        if (stopped) return;
        setConnection('offline');
        reconnectTimer = setTimeout(connect, 3000);
      };

      socket.onerror = () => {
        if (socket) socket.close();
      };
    };

    connect();

    return () => {
      stopped = true;
      clearTimeout(reconnectTimer);
      clearInterval(pingTimer);
      if (socket) {
        socket.onopen = null;
        socket.onmessage = null;
        socket.onerror = null;
        socket.onclose = null;
        socket.close();
      }
    };
  }, [name, pushActivity]);

  useEffect(() => {
    if (connection !== 'offline' || tasks !== null) {
      return undefined;
    }

    let cancelled = false;
    api
      .getTasks(name)
      .then((list) => {
        if (!cancelled) setTasks(list);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [connection, tasks, name]);

  const createTask = useCallback(
    async (payload) => {
      setError('');
      try {
        const task = await api.createTask(payload, name);
        setTasks((prev) => {
          const list = prev ?? [];
          return list.some((item) => item.id === task.id)
            ? list.map((item) => (item.id === task.id ? task : item))
            : [...list, task];
        });
        return task;
      } catch (err) {
        setError(err.message);
        return null;
      }
    },
    [name]
  );

  const updateTask = useCallback(
    async (id, payload) => {
      setError('');
      try {
        const task = await api.updateTask(id, payload, name);
        setTasks((prev) =>
          prev
            ? prev.map((item) => (item.id === task.id ? task : item))
            : [task]
        );
        return task;
      } catch (err) {
        setError(err.message);
        return null;
      }
    },
    [name]
  );

  const removeTask = useCallback(
    async (id) => {
      setError('');
      try {
        await api.deleteTask(id, name);
        setTasks((prev) => (prev ? prev.filter((task) => task.id !== id) : prev));
        return true;
      } catch (err) {
        setError(err.message);
        return false;
      }
    },
    [name]
  );

  const rename = useCallback(
    (value) => {
      const trimmed = value.trim().slice(0, 30);
      if (!trimmed || trimmed === name) return;
      try {
        sessionStorage.setItem(NAME_KEY, trimmed);
      } catch {
      }
      setName(trimmed);
    },
    [name]
  );

  const clearError = useCallback(() => setError(''), []);

  const value = useMemo(
    () => ({
      name,
      rename,
      tasks: tasks ?? [],
      loaded: tasks !== null,
      users,
      activity,
      connection,
      error,
      clearError,
      createTask,
      updateTask,
      removeTask,
    }),
    [
      name,
      rename,
      tasks,
      users,
      activity,
      connection,
      error,
      clearError,
      createTask,
      updateTask,
      removeTask,
    ]
  );

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}

export function useRealtime() {
  const context = useContext(RealtimeContext);
  if (!context) {
    throw new Error('useRealtime должен использоваться внутри RealtimeProvider');
  }
  return context;
}
