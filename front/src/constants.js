export const STATUS_LABELS = {
  todo: 'К выполнению',
  in_progress: 'В работе',
  done: 'Готово',
};

export const PRIORITY_LABELS = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const STATUS_ORDER = ['todo', 'in_progress', 'done'];
export const PRIORITY_ORDER = ['low', 'medium', 'high'];

export const CARD_ACTIONS = {
  todo: [
    { status: 'in_progress', label: 'В работу' },
    { status: 'done', label: 'Готово' },
  ],
  in_progress: [
    { status: 'done', label: 'Готово' },
    { status: 'todo', label: 'Вернуть' },
  ],
  done: [{ status: 'in_progress', label: 'Вернуть в работу' }],
};
