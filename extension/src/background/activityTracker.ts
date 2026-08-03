import { isAgentEnabled } from '../shared/config';
import type { BrowserEvent } from '../shared/types';
import { eventBuffer } from './eventBuffer';

/**
 * Registers Chrome extension API listeners that observe browser-level
 * activity: tab lifecycle, navigation, and window focus. This is the
 * "what tab/page is the user on" half of activity tracking; DOM-level
 * interaction (clicks, scroll, keys) comes from the content script and
 * is relayed here via chrome.runtime messaging (see messageRouter.ts).
 */
export function registerActivityTracking(): void {
  chrome.tabs.onActivated.addListener(async ({ tabId, windowId }) => {
    if (!(await isAgentEnabled())) return;
    const tab = await safeGetTab(tabId);
    await record({
      type: 'tab_activated',
      tabId,
      windowId,
      url: tab?.url ?? null,
      title: tab?.title ?? null,
    });
  });

  chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (!(await isAgentEnabled())) return;
    if (changeInfo.status !== 'complete') return;
    await record({
      type: 'tab_updated',
      tabId,
      windowId: tab.windowId,
      url: tab.url ?? null,
      title: tab.title ?? null,
    });
  });

  chrome.tabs.onCreated.addListener(async (tab) => {
    if (!(await isAgentEnabled())) return;
    await record({
      type: 'tab_created',
      tabId: tab.id ?? null,
      windowId: tab.windowId,
      url: tab.url ?? null,
      title: tab.title ?? null,
    });
  });

  chrome.tabs.onRemoved.addListener(async (tabId) => {
    if (!(await isAgentEnabled())) return;
    await record({
      type: 'tab_removed',
      tabId,
      windowId: null,
      url: null,
      title: null,
    });
  });

  chrome.webNavigation.onCommitted.addListener(async (details) => {
    if (!(await isAgentEnabled())) return;
    if (details.frameId !== 0) return; // ignore iframe navigations
    const tab = await safeGetTab(details.tabId);
    await record({
      type: 'navigation_committed',
      tabId: details.tabId,
      windowId: tab?.windowId ?? null,
      url: details.url,
      title: tab?.title ?? null,
    });
  });

  chrome.windows.onFocusChanged.addListener(async (windowId) => {
    if (!(await isAgentEnabled())) return;
    if (windowId === chrome.windows.WINDOW_ID_NONE) return;
    await record({
      type: 'window_focus_changed',
      tabId: null,
      windowId,
      url: null,
      title: null,
    });
  });
}

async function safeGetTab(tabId: number): Promise<chrome.tabs.Tab | undefined> {
  try {
    return await chrome.tabs.get(tabId);
  } catch {
    return undefined;
  }
}

async function record(partial: Omit<BrowserEvent, 'timestamp'>): Promise<void> {
  const event: BrowserEvent = { ...partial, timestamp: new Date().toISOString() };
  await eventBuffer.add(event);
}
