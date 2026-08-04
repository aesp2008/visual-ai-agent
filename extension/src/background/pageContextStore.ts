import type { PageContext } from '../content/pageContext';

/**
 * In-memory cache of the latest PageContext per tab. Deliberately not
 * persisted to chrome.storage: it is cheap to re-derive on the next page
 * load and is only ever needed while the service worker is already awake
 * handling a screenshot/summary request for that same tab.
 */
const latestByTab = new Map<number, PageContext>();

export function setPageContext(tabId: number, context: PageContext): void {
  latestByTab.set(tabId, context);
}

export function getPageContext(tabId: number): PageContext | undefined {
  return latestByTab.get(tabId);
}
