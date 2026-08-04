import type { UserEvent, UserEventType } from '../shared/types';

/**
 * Observes DOM-level interaction signals on the page. Deliberately coarse:
 * we record *that* the user typed, clicked, copied, or pasted, and where
 * (tag name / element role), never the actual text content, key, or field
 * value. See docs/privacy.md for the full data-minimization rationale.
 */

const SCROLL_THROTTLE_MS = 1_000;
const KEY_THROTTLE_MS = 2_000;

let lastScrollSent = 0;
let lastKeySent = 0;

export function registerInteractionTracking(): void {
  document.addEventListener('click', (e) => onInteraction('click', e), { capture: true });
  document.addEventListener('scroll', onScroll, { capture: true, passive: true });
  document.addEventListener('keydown', onKeydown, { capture: true });
  document.addEventListener('copy', () => sendEvent('copy'));
  document.addEventListener('paste', () => sendEvent('paste'));
  document.addEventListener('visibilitychange', () => sendEvent('visibility_change', {
    hidden: document.hidden,
  }));
}

function onInteraction(type: UserEventType, e: Event): void {
  const target = e.target as HTMLElement | null;
  sendEvent(type, {
    tag: target?.tagName?.toLowerCase() ?? 'unknown',
    role: target?.getAttribute('role') ?? '',
  });
}

function onScroll(): void {
  const now = Date.now();
  if (now - lastScrollSent < SCROLL_THROTTLE_MS) return;
  lastScrollSent = now;
  sendEvent('scroll', {
    scrollY: Math.round(window.scrollY),
    pageHeight: Math.round(document.documentElement.scrollHeight),
  });
}

function onKeydown(): void {
  const now = Date.now();
  if (now - lastKeySent < KEY_THROTTLE_MS) return;
  lastKeySent = now;
  // Intentionally records only that typing occurred, never the key itself.
  sendEvent('keydown');
}

function sendEvent(type: UserEventType, meta?: Record<string, string | number | boolean>): void {
  const event: UserEvent = {
    type,
    url: window.location.href,
    title: document.title,
    timestamp: new Date().toISOString(),
    meta,
  };
  chrome.runtime.sendMessage({ type: 'USER_EVENT', payload: event }).catch(() => {
    // Service worker may be asleep/reloading; the event is dropped rather
    // than queued locally to keep the content script free of storage writes.
  });
}
