import { CONFIG } from '../shared/config';
import type { AgentSession } from '../shared/types';

/**
 * Tracks a single "browsing session" — a coherent window of activity that
 * survives across tabs but resets when the browser is idle/closed for a
 * while. The backend groups all events by sessionId (see backend schema:
 * `sessions` table), which is what powers the dashboard's session view.
 */
export class SessionManager {
  private static readonly SESSION_TTL_MS = 30 * 60 * 1000; // 30 min idle → new session

  async getOrCreateSession(): Promise<AgentSession> {
    const stored = await chrome.storage.local.get(CONFIG.STORAGE_KEYS.SESSION);
    const existing: AgentSession | undefined = stored[CONFIG.STORAGE_KEYS.SESSION];

    if (existing && this.isFresh(existing)) {
      await this.touch();
      return existing;
    }

    const session: AgentSession = {
      sessionId: crypto.randomUUID(),
      startedAt: new Date().toISOString(),
    };
    await chrome.storage.local.set({
      [CONFIG.STORAGE_KEYS.SESSION]: session,
      lastActivityAt: Date.now(),
    });
    return session;
  }

  private isFresh(session: AgentSession): boolean {
    const started = new Date(session.startedAt).getTime();
    return Date.now() - started < SessionManager.SESSION_TTL_MS;
  }

  private async touch(): Promise<void> {
    await chrome.storage.local.set({ lastActivityAt: Date.now() });
  }
}

export const sessionManager = new SessionManager();
