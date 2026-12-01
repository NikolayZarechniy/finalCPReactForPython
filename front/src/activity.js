import { STATUS_LABELS } from './constants.js';

export function describeEvent(message) {
  const actor = message.actor || 'Гость';

  if (message.type === 'task_created') {
    return {
      type: 'created',
      actor,
      text: `Новая задача «${message.task.title}»`,
      at: message.at,
    };
  }

  if (message.type === 'task_updated') {
    const isStatusChange = (message.changed || []).includes('status');
    return {
      type: 'updated',
      actor,
      text: isStatusChange
        ? `«${message.task.title}» → ${STATUS_LABELS[message.task.status]}`
        : `Изменена задача «${message.task.title}»`,
      at: message.at,
    };
  }

  if (message.type === 'task_deleted') {
    return {
      type: 'deleted',
      actor,
      text: `Удалена задача «${message.title}»`,
      at: message.at,
    };
  }

  return { type: 'updated', actor, text: 'Событие', at: message.at };
}
