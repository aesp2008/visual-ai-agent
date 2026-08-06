/** Mirrors backend/app/schemas — kept minimal to what the dashboard renders. */

export interface TimelineItem {
  kind: 'event' | 'screenshot' | 'summary';
  timestamp: string;
  type?: string | null;
  url?: string | null;
  title?: string | null;
  description?: string | null;
  screenshot_url?: string | null;
}

export interface SessionSummary {
  id: string;
  started_at: string;
  last_seen_at: string;
  event_count: number;
  screenshot_count: number;
}
