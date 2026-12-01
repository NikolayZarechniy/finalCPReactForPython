import { useEffect, useState } from 'react';

import { useRealtime } from '../realtime.jsx';

export default function NameInput() {
  const { name, rename } = useRealtime();
  const [draft, setDraft] = useState(name);

  useEffect(() => {
    setDraft(name);
  }, [name]);

  const commit = () => {
    if (!draft.trim()) {
      setDraft(name);
      return;
    }
    rename(draft);
  };

  return (
    <label className="name-field" title="Имя участника видно другим в списке онлайн">
      <span>Вы:</span>
      <input
        value={draft}
        maxLength={30}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur();
        }}
      />
    </label>
  );
}
