import { CONFIG, isAgentEnabled } from '../shared/config';
import type { ScreenshotPayload } from '../shared/types';
import { apiClient } from './apiClient';
import { sessionManager } from './sessionManager';

const CAPTURE_ALARM = 'visual-ai-agent-capture';

/**
 * Periodically captures the visible area of the active tab.
 *
 * Chrome limitation: chrome.tabs.captureVisibleTab only captures the tab
 * that is both active AND focused in a visible window — it cannot capture
 * background/minimized tabs, and Chrome throttles it to a few calls per
 * second per window (MAX_CAPTURE_VISIBLE_TAB_CALLS_PER_SECOND). That is
 * why capture runs on an interval (default 8s) rather than on every event;
 * full-screen/OS-level capture would need the desktopCapture API and an
 * explicit user gesture, which is out of scope for a passive observer.
 */
export function registerScreenshotCapture(): void {
  chrome.alarms.create(CAPTURE_ALARM, {
    periodInMinutes: CONFIG.SCREENSHOT_INTERVAL_SECONDS / 60,
  });

  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === CAPTURE_ALARM) {
      void captureActiveTab();
    }
  });
}

async function captureActiveTab(): Promise<void> {
  if (!(await isAgentEnabled())) return;

  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab?.id || !tab.windowId || !tab.url) return;
  if (!/^https?:/.test(tab.url)) return; // skip chrome:// and extension pages

  let imageDataUrl: string;
  try {
    imageDataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'jpeg', quality: 70 });
  } catch (err) {
    // Common causes: tab not focused, capture rate-limited, or restricted page.
    console.warn('[visual-ai-agent] captureVisibleTab failed', err);
    return;
  }

  const session = await sessionManager.getOrCreateSession();
  const payload: ScreenshotPayload = {
    sessionId: session.sessionId,
    tabId: tab.id,
    url: tab.url,
    title: tab.title ?? '',
    capturedAt: new Date().toISOString(),
    imageDataUrl,
  };

  await apiClient.postScreenshot(payload);
}
