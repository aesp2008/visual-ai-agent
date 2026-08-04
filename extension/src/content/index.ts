/**
 * Content script entry point. Runs in every frame of every page
 * (see manifest content_scripts) and relays interaction signals to the
 * background service worker, which owns storage and networking.
 */
import { registerInteractionTracking } from './interactionTracker';
import { extractPageContext } from './pageContext';

registerInteractionTracking();

// Send page context once per load so navigation events on the background
// side (tab_updated / navigation_committed) can be enriched with the DOM
// summary needed for semantic descriptions, without the backend having to
// fetch and parse the page itself.
chrome.runtime
  .sendMessage({ type: 'PAGE_CONTEXT', payload: extractPageContext() })
  .catch(() => {
    // Service worker may be asleep; page context is best-effort.
  });

console.info('[visual-ai-agent] content script loaded on', window.location.href);
