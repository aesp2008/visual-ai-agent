import type { UserEvent } from '../shared/types';
import { eventBuffer } from './eventBuffer';

/**
 * Content scripts run in the page context and cannot call most chrome.* APIs
 * or reach the backend directly (CSP on the page could block it). Instead
 * they post messages here, and the service worker — which owns the buffer
 * and the network calls — does the actual work.
 */
export function registerMessageRouter(): void {
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'USER_EVENT') {
      const event = message.payload as UserEvent;
      void eventBuffer.add(event).then(() => sendResponse({ ok: true }));
      return true; // keep the message channel open for the async response
    }
    return false;
  });
}
