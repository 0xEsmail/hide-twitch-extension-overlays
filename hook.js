// Runs in the page: strips blocked extensions from Twitch's GQL responses before the player sees them.
(() => {
  const KEY = 'teb-blocked';
  const blocked = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { return new Set(); } };
  const idOf = e => e?.token?.extensionID || e?.installation?.extension?.id?.split(':')[0];

  const strip = (node, block, seen) => {
    if (Array.isArray(node)) return node.forEach(n => strip(n, block, seen));
    if (!node || typeof node !== 'object') return;
    for (const k in node) {
      if (k === 'selfInstalledExtensions' && Array.isArray(node[k])) {
        node[k].forEach(e => seen.push({ id: idOf(e), name: e?.installation?.extension?.name }));
        node[k] = node[k].filter(e => !block.has(idOf(e)));
      } else strip(node[k], block, seen);
    }
  };

  const origFetch = window.fetch;
  window.fetch = async function (...args) {
    const res = await origFetch.apply(this, args);
    const url = String(args[0]?.url || args[0]);
    if (!url.includes('gql.twitch.tv')) return res;
    try {
      const text = await res.clone().text();
      if (!text.includes('selfInstalledExtensions')) return res;
      const json = JSON.parse(text), seen = [];
      strip(json, blocked(), seen);
      if (seen.length) window.postMessage({ source: 'teb', seen }, location.origin);
      return new Response(JSON.stringify(json), { status: res.status, statusText: res.statusText, headers: res.headers });
    } catch { return res; }
  };
})();
