import type { SessionSummary } from '../api/types';

interface Props {
  sessions: SessionSummary[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export function SessionList({ sessions, selectedId, onSelect }: Props) {
  return (
    <div className="session-list">
      <button className={selectedId === null ? 'session-item active' : 'session-item'} onClick={() => onSelect(null)}>
        All sessions
      </button>
      {sessions.map((s) => (
        <button
          key={s.id}
          className={selectedId === s.id ? 'session-item active' : 'session-item'}
          onClick={() => onSelect(s.id)}
        >
          <div className="session-item__id">{s.id.slice(0, 8)}</div>
          <div className="session-item__meta">
            {s.event_count} events · {s.screenshot_count} screenshots
          </div>
          <div className="session-item__time">{new Date(s.started_at).toLocaleString()}</div>
        </button>
      ))}
    </div>
  );
}
