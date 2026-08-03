import { defineManifest } from '@crxjs/vite-plugin';
import pkg from './package.json';

/**
 * Manifest V3 definition for the Visual AI Agent extension.
 * Permissions are kept as narrow as the feature set allows:
 * - tabs / activeTab / webNavigation: browser activity tracking (feature/background-worker)
 * - scripting: inject the content script for DOM-level activity tracking (feature/content-script)
 * - storage: buffer events locally before they are flushed to the backend
 * - alarms: schedule periodic screenshot capture (feature/screenshot-capture)
 * - host_permissions "<all_urls>": required for chrome.tabs.captureVisibleTab and content script injection
 */
export default defineManifest({
  manifest_version: 3,
  name: 'Visual AI Agent',
  description:
    'Observes browser activity, periodically captures visible tabs, and builds a searchable activity timeline.',
  version: pkg.version,
  icons: {
    16: 'src/assets/icon16.png',
    48: 'src/assets/icon48.png',
    128: 'src/assets/icon128.png',
  },
  action: {
    default_popup: 'src/popup/index.html',
    default_icon: {
      16: 'src/assets/icon16.png',
      48: 'src/assets/icon48.png',
      128: 'src/assets/icon128.png',
    },
  },
  background: {
    service_worker: 'src/background/index.ts',
    type: 'module',
  },
  content_scripts: [
    {
      matches: ['<all_urls>'],
      js: ['src/content/index.ts'],
      run_at: 'document_idle',
    },
  ],
  permissions: [
    'tabs',
    'activeTab',
    'webNavigation',
    'scripting',
    'storage',
    'alarms',
  ],
  host_permissions: ['<all_urls>'],
});
