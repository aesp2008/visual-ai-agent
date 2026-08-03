import { CONFIG, getBackendUrl } from '../shared/config';

const enabledToggle = document.getElementById('enabledToggle') as HTMLInputElement;
const sessionIdEl = document.getElementById('sessionId') as HTMLSpanElement;
const bufferedCountEl = document.getElementById('bufferedCount') as HTMLSpanElement;
const backendStatusEl = document.getElementById('backendStatus') as HTMLSpanElement;
const backendUrlInput = document.getElementById('backendUrl') as HTMLInputElement;
const saveBackendUrlBtn = document.getElementById('saveBackendUrl') as HTMLButtonElement;
const openDashboardLink = document.getElementById('openDashboard') as HTMLAnchorElement;

async function refreshStatus(): Promise<void> {
  const stored = await chrome.storage.local.get([
    CONFIG.STORAGE_KEYS.ENABLED,
    CONFIG.STORAGE_KEYS.SESSION,
    CONFIG.STORAGE_KEYS.EVENT_BUFFER,
  ]);

  enabledToggle.checked = stored[CONFIG.STORAGE_KEYS.ENABLED] ?? true;
  sessionIdEl.textContent = stored[CONFIG.STORAGE_KEYS.SESSION]?.sessionId ?? '—';
  bufferedCountEl.textContent = String(
    (stored[CONFIG.STORAGE_KEYS.EVENT_BUFFER] ?? []).length,
  );

  const backendUrl = await getBackendUrl();
  backendUrlInput.value = backendUrl;
  openDashboardLink.href = backendUrl.replace(/\/$/, '') + '/dashboard';

  try {
    const res = await fetch(`${backendUrl}/health`, { method: 'GET' });
    backendStatusEl.textContent = res.ok ? 'online' : `error (${res.status})`;
  } catch {
    backendStatusEl.textContent = 'unreachable';
  }
}

enabledToggle.addEventListener('change', async () => {
  await chrome.storage.local.set({
    [CONFIG.STORAGE_KEYS.ENABLED]: enabledToggle.checked,
  });
});

saveBackendUrlBtn.addEventListener('click', async () => {
  const value = backendUrlInput.value.trim().replace(/\/$/, '');
  if (!value) return;
  await chrome.storage.local.set({ [CONFIG.STORAGE_KEYS.BACKEND_URL]: value });
  await refreshStatus();
});

void refreshStatus();
