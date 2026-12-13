const list = document.getElementById('list');

async function render() {
  const { seen = {}, blocked = [] } = await chrome.storage.local.get(['seen', 'blocked']);
  const ids = Object.keys(seen).sort((a, b) => seen[a].localeCompare(seen[b]));
  list.replaceChildren();
  if (!ids.length) {
    list.innerHTML = '<li class="empty">Open a Twitch stream and its extensions will show up here.</li>';
    return;
  }
  for (const id of ids) {
    const visible = !blocked.includes(id);
    const li = document.createElement('li');
    li.className = visible ? '' : 'off';
    const name = document.createElement('span');
    name.textContent = seen[id];
    name.title = id;
    const sw = document.createElement('label');
    sw.className = 'switch';
    sw.innerHTML = '<input type="checkbox"><i></i>';
    const box = sw.querySelector('input');
    box.checked = visible;
    box.addEventListener('change', () => toggle(id, box.checked));
    li.append(name, sw);
    list.append(li);
  }
}

async function toggle(id, visible) {
  const { blocked = [] } = await chrome.storage.local.get('blocked');
  const next = visible ? blocked.filter(b => b !== id) : [...new Set([...blocked, id])];
  await chrome.storage.local.set({ blocked: next });
  // Twitch caches the extension list, so reload the current stream to apply the change.
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.url && /^https:\/\/([a-z0-9-]+\.)?twitch\.tv\//.test(tab.url)) chrome.tabs.reload(tab.id);
  render();
}

render();
