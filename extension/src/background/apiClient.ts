import { getBackendUrl } from '../shared/config';
import type { ActivitySummaryPayload, BrowserEvent, ScreenshotPayload, UserEvent } from '../shared/types';

/**
 * Thin HTTP client for the backend REST API. Every call is best-effort:
 * network failures are logged and swallowed so a flaky backend never
 * breaks browsing. Callers are responsible for re-queuing on failure.
 */
class ApiClient {
  private async post(path: string, body: unknown): Promise<boolean> {
    const backendUrl = await getBackendUrl();
    try {
      const res = await fetch(`${backendUrl}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        console.warn(`[visual-ai-agent] POST ${path} failed with status ${res.status}`);
        return false;
      }
      return true;
    } catch (err) {
      console.warn(`[visual-ai-agent] POST ${path} network error`, err);
      return false;
    }
  }

  postEvents(events: Array<BrowserEvent | UserEvent>, sessionId: string): Promise<boolean> {
    return this.post('/events', { sessionId, events });
  }

  postScreenshot(payload: ScreenshotPayload): Promise<boolean> {
    return this.post('/screenshots', payload);
  }

  postActivitySummary(payload: ActivitySummaryPayload): Promise<boolean> {
    return this.post('/activity', payload);
  }
}

export const apiClient = new ApiClient();
