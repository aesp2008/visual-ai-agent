/**
 * Shared type definitions used across background, content, and popup contexts.
 * These mirror the backend's API request schemas (see backend/app/api) so that
 * a payload built here is valid on the wire without translation.
 */

export type BrowserEventType =
  | 'tab_activated'
  | 'tab_updated'
  | 'tab_created'
  | 'tab_removed'
  | 'navigation_committed'
  | 'window_focus_changed';

export type UserEventType =
  | 'click'
  | 'scroll'
  | 'keydown'
  | 'copy'
  | 'paste'
  | 'visibility_change';

export interface BrowserEvent {
  type: BrowserEventType;
  tabId: number | null;
  windowId: number | null;
  url: string | null;
  title: string | null;
  timestamp: string; // ISO 8601
}

export interface UserEvent {
  type: UserEventType;
  url: string;
  title: string;
  timestamp: string; // ISO 8601
  /** Coarse metadata only — never raw keystrokes or field values. See docs/privacy.md */
  meta?: Record<string, string | number | boolean>;
}

export interface ScreenshotPayload {
  sessionId: string;
  tabId: number;
  url: string;
  title: string;
  capturedAt: string; // ISO 8601
  imageDataUrl: string; // base64 PNG/JPEG data URL
}

export interface ActivitySummaryPayload {
  sessionId: string;
  url: string;
  title: string;
  description: string;
  provider: 'local' | 'openai';
  generatedAt: string; // ISO 8601
}

export interface AgentSession {
  sessionId: string;
  startedAt: string; // ISO 8601
}
