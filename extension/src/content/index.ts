/**
 * Content script entry point. Runs in every frame of every page
 * (see manifest content_scripts) and relays interaction signals to the
 * background service worker, which owns storage and networking.
 */
import { registerInteractionTracking } from './interactionTracker';

registerInteractionTracking();

console.info('[visual-ai-agent] content script loaded on', window.location.href);
