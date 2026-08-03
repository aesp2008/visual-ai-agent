/**
 * Central runtime configuration for the extension. Kept in one place so
 * every context (background/content/popup) agrees on endpoints and timing.
 */

export const CONFIG = {
  /** Backend base URL. Override via chrome.storage.local key "backendUrl" for local dev flexibility. */
  DEFAULT_BACKEND_URL: 'http://localhost:8000',

  /** How often the background worker flushes buffered events to the backend. */
  EVENT_FLUSH_INTERVAL_MS: 10_000,

  /** How often the background worker captures the active tab (feature/screenshot-capture). */
  SCREENSHOT_INTERVAL_SECONDS: 8,

  /** Maximum events buffered locally before a forced flush. */
  MAX_BUFFERED_EVENTS: 200,

  STORAGE_KEYS: {
    BACKEND_URL: 'backendUrl',
    SESSION: 'agentSession',
    EVENT_BUFFER: 'eventBuffer',
    ENABLED: 'agentEnabled',
  },
} as const;

export async function getBackendUrl(): Promise<string> {
  const stored = await chrome.storage.local.get(CONFIG.STORAGE_KEYS.BACKEND_URL);
  return stored[CONFIG.STORAGE_KEYS.BACKEND_URL] ?? CONFIG.DEFAULT_BACKEND_URL;
}

export async function isAgentEnabled(): Promise<boolean> {
  const stored = await chrome.storage.local.get(CONFIG.STORAGE_KEYS.ENABLED);
  return stored[CONFIG.STORAGE_KEYS.ENABLED] ?? true;
}
