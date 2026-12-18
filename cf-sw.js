/* Content Factory: потокове відео з Google Drive.
   Обробляє ТІЛЬКИ адреси …/__cf/video/{id}; усі інші запити кабінету проходять повз без змін.
   Ключ доступу отримує від сторінки й тримає лише в памʼяті. */
let TOKEN = null;
const CHUNK = 4 * 1048576;  // для запасного шляху без кешу

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => {
  if (e.data && 'cfToken' in e.data) {
    TOKEN = e.data.cfToken || null;
    if (e.ports && e.ports[0]) e.ports[0].postMessage('ok');
  }
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  const m = u.pathname.match(/\/__cf\/video\/([A-Za-z0-9_-]+)$/);
  if (!m) return;
  e.respondWith(stream(m[1], +u.searchParams.get('s') || 0, e.request, e.clientId));
});

// Браузер вимикає «сплячий» service worker і памʼять із ключем зникає — тоді просимо ключ у відкритої сторінки
async function getToken(clientId) {
  if (TOKEN) return TOKEN;
  let c = clientId ? await self.clients.get(clientId) : null;
  if (!c) c = (await self.clients.matchAll({type: 'window'}))[0];
  if (!c) return null;
  return new Promise(ok => {
    const ch = new MessageChannel(), t = setTimeout(() => ok(null), 9000);
    ch.port1.onmessage = e => { clearTimeout(t); TOKEN = (e.data && e.data.cfToken) || null; ok(TOKEN); };
    c.postMessage({cfNeedToken: true}, [ch.port2]);
  });
}

/* Відео ділиться на шматки по 1 МБ. Кожен шматок вантажиться з Drive один раз і лягає в кеш браузера,
   тож повторний перегляд і перемотування назад — миттєві. Коли сторінка відкриває відео, вона просить
   наперед узяти початок і кінець файлу (там службова частина MP4) — паралельно, щоб старт був швидшим. */
const CH = 1048576, CN = 'cf-vid-v1', MAXC = 260, TYPE = {}, inflight = new Map();
let puts = 0;
async function dfetch(id, range, clientId) {
  if (!(await getToken(clientId))) return new Response('', {status: 401});
  const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media&supportsAllDrives=true`;
  let r = await fetch(url, {headers: {Authorization: 'Bearer ' + TOKEN, Range: range}});
  if (r.status === 401) { TOKEN = null; if (await getToken(clientId)) r = await fetch(url, {headers: {Authorization: 'Bearer ' + TOKEN, Range: range}}); }
  return r;
}
async function chunk(id, k, size, clientId) {
  const key = `/__cfc/${id}/${k}`, c = await caches.open(CN), hit = await c.match(key);
  if (hit) { if (!TYPE[id]) TYPE[id] = hit.headers.get('x-type'); return new Uint8Array(await hit.arrayBuffer()); }
  if (inflight.has(key)) return inflight.get(key);
  const p = (async () => {
    const s = k * CH, e = Math.min(size - 1, s + CH - 1), r = await dfetch(id, `bytes=${s}-${e}`, clientId);
    if (!r.ok) throw r.status;
    const b = new Uint8Array(await r.arrayBuffer()), t = r.headers.get('content-type') || 'video/mp4';
    TYPE[id] = TYPE[id] || t;
    await c.put(key, new Response(b, {headers: {'x-type': t}}));
    if (++puts % 15 === 0) c.keys().then(ks => { for (let i = 0; i < ks.length - MAXC; i++) c.delete(ks[i]); });
    return b;
  })();
  inflight.set(key, p);
  try { return await p; } finally { inflight.delete(key); }
}
self.addEventListener('message', e => {
  const d = e.data && e.data.cfPrefetch;
  if (!d || !d.id || !d.size) return;
  const last = Math.floor((d.size - 1) / CH), ks = [...new Set([0, Math.min(1, last), last])];
  e.waitUntil(Promise.all(ks.map(k => chunk(d.id, k, d.size, e.source && e.source.id).catch(() => {}))));
});

async function stream(id, size, req, clientId) {
  const range = req.headers.get('range');
  if (size && range) {
    const m = /bytes=(\d+)-(\d*)/.exec(range);
    if (m) {
      const start = Math.min(+m[1], size - 1);
      let end = m[2] ? Math.min(+m[2], size - 1) : Math.min(size - 1, start + 2 * CH - 1);
      if (end < start) end = start;
      const k0 = Math.floor(start / CH), k1 = Math.floor(end / CH);
      try {
        const parts = await Promise.all(Array.from({length: k1 - k0 + 1}, (_, i) => chunk(id, k0 + i, size, clientId)));
        const out = new Uint8Array(end - start + 1);
        let o = 0;
        parts.forEach((b, i) => { const base = (k0 + i) * CH, a = Math.max(0, start - base), z = Math.min(b.length, end - base + 1); out.set(b.subarray(a, z), o); o += z - a; });
        return new Response(out, {status: 206, headers: {'Content-Type': TYPE[id] || 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(out.length), 'Cache-Control': 'no-store'}});
      } catch (st) { if (st === 401 || st === 403 || st === 404) return new Response('', {status: st}); /* інакше — старий шлях нижче */ }
    }
  }
  return passthrough(id, size, req, clientId);
}

async function passthrough(id, size, req, clientId) {
  if (!(await getToken(clientId))) return new Response('', {status: 401});
  const h = {Authorization: 'Bearer ' + TOKEN};
  const range = req.headers.get('range');
  let start = 0, end = null;
  if (range) {
    const m = /bytes=(\d+)-(\d*)/.exec(range);
    if (m) {
      start = +m[1];
      end = m[2] ? +m[2] : null;
      // відкритий діапазон «з байта N до кінця» віддаємо шматками — завантажується лише те, що дивишся
      if (end === null && size) end = Math.min(size - 1, start + CHUNK - 1);
      h.Range = `bytes=${start}-${end ?? ''}`;
    }
  }
  let r;
  const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media&supportsAllDrives=true`;
  try { r = await fetch(url, {headers: h}); }
  catch { return new Response('', {status: 502}); }
  if (r.status === 401) {   // ключ застарів — беремо свіжий і пробуємо ще раз
    TOKEN = null;
    if (await getToken(clientId)) { h.Authorization = 'Bearer ' + TOKEN; try { r = await fetch(url, {headers: h}); } catch { return new Response('', {status: 502}); } }
  }
  if (!r.ok) return new Response('', {status: r.status});
  const hd = new Headers({'Content-Type': r.headers.get('content-type') || 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store'});
  const len = r.headers.get('content-length');
  if (len) hd.set('Content-Length', len);
  if (range) {
    const L = len ? +len : (end !== null ? end - start + 1 : 0);
    const last = L ? start + L - 1 : end;
    hd.set('Content-Range', `bytes ${start}-${last}/${size || '*'}`);
    return new Response(r.body, {status: 206, headers: hd});
  }
  return new Response(r.body, {status: 200, headers: hd});
}
