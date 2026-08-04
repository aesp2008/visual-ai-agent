/**
 * Background service worker entry point.
 *
 * MV3 service workers are non-persistent: Chrome can terminate this script
 * between events. State that must survive a restart (session id, buffered
 * events) lives in chrome.storage.local, not in module-level variables, and
 * periodic work is scheduled via chrome.alarms rather than setInterval,
 * which would silently stop once the worker is unloaded.
 */
import { CONFIG } from '../shared/config';
import { registerActivityTracking } from './activityTracker';
import { registerMessageRouter } from './messageRouter';
import { registerScreenshotCapture } from './screenshotCapture';
import { eventBuffer } from './eventBuffer';

const FLUSH_ALARM = 'visual-ai-agent-flush';

registerActivityTracking();
registerMessageRouter();
registerScreenshotCapture();

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create(FLUSH_ALARM, {
    periodInMinutes: CONFIG.EVENT_FLUSH_INTERVAL_MS / 60_000,
  });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === FLUSH_ALARM) {
    void eventBuffer.flush();
  }
});

console.info('[visual-ai-agent] background service worker loaded');
