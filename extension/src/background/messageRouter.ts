import type { PageContext } from '../content/pageContext';
import type { UserEvent } from '../shared/types';
import { eventBuffer } from './eventBuffer';
import { setPageContext } from './pageContextStore';

/**
 * Content scripts run in the page context and cannot call most chrome.* APIs
 * or reach the backend directly (CSP on the page could block it). Instead
 * they post messages here, and the service worker — which owns the buffer
 * and the network calls — does the actual work.
 */
export function registerMessageRouter(): void {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === 'USER_EVENT') {
      const event = message.payload as UserEvent;
      void eventBuffer.add(event).then(() => sendResponse({ ok: true }));
      return true; // keep the message channel open for the async response
    }

    if (message?.type === 'PAGE_CONTEXT' && sender.tab?.id != null) {
      setPageContext(sender.tab.id, message.payload as PageContext);
      sendResponse({ ok: true });
      return false;
    }

    return false;
  });
}
