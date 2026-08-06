import type { SessionSummary, TimelineItem } from './types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) {
    throw new Error(`GET ${path} failed with ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export interface TimelineQuery {
  sessionId?: string;
  search?: string;
}

export function fetchTimeline(query: TimelineQuery = {}): Promise<TimelineItem[]> {
  const params = new URLSearchParams();
  if (query.sessionId) params.set('session_id', query.sessionId);
  if (query.search) params.set('search', query.search);
  const qs = params.toString();
  return getJson<TimelineItem[]>(`/timeline${qs ? `?${qs}` : ''}`);
}

export function fetchSessions(): Promise<SessionSummary[]> {
  return getJson<SessionSummary[]>('/sessions');
}

export function screenshotImageUrl(path: string): string {
  return `${BASE_URL}${path}`;
}
