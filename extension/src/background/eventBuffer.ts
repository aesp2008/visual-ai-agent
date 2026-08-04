import { CONFIG } from '../shared/config';
import type { BrowserEvent, UserEvent } from '../shared/types';
import { apiClient } from './apiClient';
import { sessionManager } from './sessionManager';

type BufferedEvent = BrowserEvent | UserEvent;

/**
 * Buffers events in chrome.storage.local and flushes them to the backend
 * on a timer (or immediately if the buffer fills up). Buffering — rather
 * than POSTing on every single event — keeps the extension from hammering
 * the backend during high-frequency activity like scrolling.
 */
class EventBuffer {
  async add(event: BufferedEvent): Promise<void> {
    const stored = await chrome.storage.local.get(CONFIG.STORAGE_KEYS.EVENT_BUFFER);
    const buffer: BufferedEvent[] = stored[CONFIG.STORAGE_KEYS.EVENT_BUFFER] ?? [];

    if (this.isDuplicateOfLast(buffer, event)) {
      return;
    }

    buffer.push(event);
    await chrome.storage.local.set({ [CONFIG.STORAGE_KEYS.EVENT_BUFFER]: buffer });

    if (buffer.length >= CONFIG.MAX_BUFFERED_EVENTS) {
      await this.flush();
    }
  }

  /**
   * Collapses consecutive identical events (e.g. repeated scroll ticks on
   * the same URL) into one, so a burst of near-identical activity doesn't
   * dominate the timeline with noise. Distinct events are never dropped.
   */
  private isDuplicateOfLast(buffer: BufferedEvent[], event: BufferedEvent): boolean {
    const last = buffer[buffer.length - 1];
    if (!last || last.type !== event.type) return false;
    return last.url === (event as { url?: string | null }).url;
  }

  async flush(): Promise<void> {
    const stored = await chrome.storage.local.get(CONFIG.STORAGE_KEYS.EVENT_BUFFER);
    const buffer: BufferedEvent[] = stored[CONFIG.STORAGE_KEYS.EVENT_BUFFER] ?? [];
    if (buffer.length === 0) return;

    const session = await sessionManager.getOrCreateSession();
    const ok = await apiClient.postEvents(buffer, session.sessionId);

    if (ok) {
      await chrome.storage.local.set({ [CONFIG.STORAGE_KEYS.EVENT_BUFFER]: [] });
    }
    // On failure we deliberately leave the buffer intact so the next
    // scheduled flush retries the same events (capped by MAX_BUFFERED_EVENTS).
  }
}

export const eventBuffer = new EventBuffer();
