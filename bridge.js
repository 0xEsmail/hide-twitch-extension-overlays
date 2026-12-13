// Mirrors the block list into the page's localStorage and records extensions the page reports.
const KEY = 'teb-blocked';
const sync = blocked => { try { localStorage.setItem(KEY, JSON.stringify(blocked || [])); } catch {} };

chrome.storage.local.get('blocked', ({ blocked }) => sync(blocked));
chrome.storage.onChanged.addListener(c => { if (c.blocked) sync(c.blocked.newValue); });

window.addEventListener('message', async ev => {
  if (ev.source !== window || ev.data?.source !== 'teb' || !Array.isArray(ev.data.seen)) return;
  const { seen = {} } = await chrome.storage.local.get('seen');
  let changed = false;
  for (const { id, name } of ev.data.seen) {
    if (typeof id !== 'string' || !/^[a-z0-9]+$/.test(id)) continue;
    const n = String(name || id).slice(0, 100);
    if (seen[id] !== n) { seen[id] = n; changed = true; }
  }
  if (changed) chrome.storage.local.set({ seen });
});
