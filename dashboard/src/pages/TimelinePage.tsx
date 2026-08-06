import { useEffect, useState } from 'react';
import { fetchSessions, fetchTimeline } from '../api/client';
import type { SessionSummary, TimelineItem } from '../api/types';
import { SearchBar } from '../components/SearchBar';
import { SessionList } from '../components/SessionList';
import { TimelineEntry } from '../components/TimelineEntry';

export function TimelinePage() {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<TimelineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSessions()
      .then(setSessions)
      .catch((e) => setError(String(e)));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchTimeline({ sessionId: selectedSession ?? undefined, search: search || undefined })
      .then(setItems)
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, [selectedSession, search]);

  return (
    <div className="layout">
      <aside className="sidebar">
        <h2>Sessions</h2>
        <SessionList sessions={sessions} selectedId={selectedSession} onSelect={setSelectedSession} />
      </aside>

      <main className="content">
        <header className="content__header">
          <h1>Activity Timeline</h1>
          <SearchBar value={search} onChange={setSearch} />
        </header>

        {error && <p className="error">Failed to reach backend: {error}</p>}
        {loading && !error && <p className="loading">Loading…</p>}
        {!loading && !error && items.length === 0 && <p className="empty">No activity recorded yet.</p>}

        <div className="timeline">
          {items.map((item, i) => (
            <TimelineEntry key={`${item.kind}-${item.timestamp}-${i}`} item={item} />
          ))}
        </div>
      </main>
    </div>
  );
}
