// Holds the queue of finished videos inside the browser. Nothing is sent anywhere else.
const CHUNK = 512 * 1024;
const MAX_BYTES = 300 * 1024 * 1024;

const db = () => new Promise((ok, no) => {
  const r = indexedDB.open("v2y", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("queue", { keyPath: "id" });
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
async function store(mode, fn) {
  const d = await db();
  try {
    return await new Promise((ok, no) => {
      const tx = d.transaction("queue", mode);
      const req = fn(tx.objectStore("queue"));
      tx.oncomplete = () => ok(req.result);
      tx.onerror = tx.onabort = () => no(tx.error || new Error("Could not save the video"));
    });
  } finally { d.close(); }
}
const all = async () => (await store("readonly", (s) => s.getAll())).sort((a, b) => a.time - b.time);

const toBase64 = (bytes) => {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromBase64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));

chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (sender.id !== chrome.runtime.id) return;
  (async () => {
    if (m.type === "remove") for (const id of m.ids) await store("readwrite", (s) => s.delete(id));
    if (m.type === "clear") await store("readwrite", (s) => s.clear());
    return (await all()).map(({ id, title, blob }) => ({ id, title, size: blob.size }));
  })().then((queue) => reply({ queue }), (e) => reply({ error: e.message }));
  return true;
});

chrome.runtime.onConnect.addListener((port) => {
  if (port.sender?.id !== chrome.runtime.id) return;
  if (port.name === "save") {
    const parts = [];
    let got = 0;
    port.onMessage.addListener(async (m) => {
      try {
        if (m.chunk) {
          const b = fromBase64(m.chunk);
          got += b.length;
          if (got > MAX_BYTES) throw new Error("File is over 300 MB");
          parts.push(b);
          return;
        }
        if (got !== m.size) throw new Error("Video arrived incomplete");
        await store("readwrite", (s) => s.put({ id: m.id, title: m.title, time: Date.now(), blob: new Blob(parts, { type: m.mime === "video/webm" ? "video/webm" : "video/mp4" }) }));
        port.postMessage({ saved: true });
      } catch (e) { port.postMessage({ error: e.message }); }
    });
  }
  if (port.name === "load") {
    port.onMessage.addListener(async ({ id }) => {
      try {
        const item = await store("readonly", (s) => s.get(id));
        if (!item) throw new Error("Not in the queue any more");
        const buf = new Uint8Array(await item.blob.arrayBuffer());
        for (let i = 0; i < buf.length; i += CHUNK) port.postMessage({ chunk: toBase64(buf.subarray(i, i + CHUNK)) });
        port.postMessage({ done: true, size: buf.length, mime: item.blob.type });
      } catch (e) { port.postMessage({ error: e.message }); }
    });
  }
});
