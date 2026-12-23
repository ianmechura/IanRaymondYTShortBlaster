// On a finished VEED video page: queue that video as it is, or cut it into a batch of Shorts.
(() => {
  if (document.getElementById("v2y-veed")) return;
  const CHUNK = 512 * 1024, MAX_CUTS = 40;
  const make = (tag, css, props = {}) => { const e = Object.assign(document.createElement(tag), props); e.style.cssText = css; return e; };
  const btn = "padding:8px 12px;border:0;border-radius:6px;background:#065fd4;color:#fff;font-weight:700;cursor:pointer;margin:0 6px 0 0";
  const box = make("div", "position:fixed;left:12px;bottom:12px;z-index:2147483647;padding:12px;border-radius:10px;background:#fff;color:#111;font:13px/1.4 Arial,sans-serif;box-shadow:0 4px 24px rgba(0,0,0,.4);width:300px", { id: "v2y-veed", hidden: true });
  const recipe = make("textarea", "width:100%;height:60px;box-sizing:border-box;font:11px monospace;color:#111;background:#fff;border:1px solid #777;margin-bottom:8px", { id: "v2y-recipe", placeholder: "Cut list" });
  recipe.setAttribute("aria-label", "Cut list");
  const go = make("button", btn, { id: "v2y-queue", textContent: "Queue for YouTube" });
  const cut = make("button", btn, { id: "v2y-cut", textContent: "Cut batch" });
  const status = make("div", "margin-top:6px;white-space:pre-wrap", { id: "v2y-status" });
  status.setAttribute("role", "status");
  box.append(recipe, go, cut, status);
  document.documentElement.append(box);
  for (const t of ["keydown", "keyup", "keypress"]) box.addEventListener(t, (e) => e.stopPropagation());

  const viewId = () => (location.pathname.match(/^\/view\/([0-9a-f-]{36})/) || [])[1];
  let shown = "", busy = false;
  setInterval(() => {
    const id = viewId() || "";
    if (id !== shown) { shown = id; if (!busy) status.textContent = ""; }
    if (box.hidden !== !id) box.hidden = !id;
  }, 500);
  addEventListener("beforeunload", (e) => { if (busy) e.preventDefault(); });

  async function getVideo() {
    const v = document.querySelector("video");
    const link = v && (v.currentSrc || v.querySelector("source")?.src);
    if (!viewId() || !link || !link.startsWith("https://")) throw new Error("The video is still rendering");
    const res = await fetch(link, { credentials: "omit" });
    if (!res.ok) throw new Error("VEED answered " + res.status);
    const blob = await res.blob();
    const head = new Uint8Array(await blob.slice(4, 8).arrayBuffer());
    if (String.fromCharCode(...head) !== "ftyp") throw new Error("That is not an MP4 video");
    return blob;
  }
  async function save(id, title, blob) {
    const buf = new Uint8Array(await blob.arrayBuffer());
    await new Promise((ok, no) => {
      const port = chrome.runtime.connect({ name: "save" });
      port.onMessage.addListener((m) => { port.disconnect(); m.error ? no(new Error(m.error)) : ok(); });
      port.onDisconnect.addListener(() => no(new Error("Connection lost, try again")));
      for (let i = 0; i < buf.length; i += CHUNK) {
        const part = buf.subarray(i, i + CHUNK);
        let s = "";
        for (let j = 0; j < part.length; j += 0x8000) s += String.fromCharCode.apply(null, part.subarray(j, j + 0x8000));
        port.postMessage({ chunk: btoa(s) });
      }
      port.postMessage({ id, title, size: buf.length, mime: blob.type });
    });
  }
  const waiting = async () => (await chrome.runtime.sendMessage({ type: "list" })).queue.length;
  async function run(job) {
    if (busy) return;
    busy = go.disabled = cut.disabled = true;
    try { await job(); } catch (e) { status.textContent = "Stopped: " + e.message; } finally { busy = go.disabled = cut.disabled = false; }
  }
  go.onclick = () => run(async () => {
    const id = viewId(), title = document.title.replace(/\s*-\s*VEED\s*$/, "").trim() || "Short";
    status.textContent = "Getting the video...";
    await save(id, title, await getVideo());
    status.textContent = "Queued. " + (await waiting()) + " waiting for YouTube.";
  });
  cut.onclick = () => run(async () => {
    let cuts;
    try { cuts = JSON.parse(recipe.value); } catch { throw new Error("The cut list is not readable"); }
    if (Array.isArray(cuts) && cuts.length > MAX_CUTS) throw new Error("At most " + MAX_CUTS + " cuts at a time");
    status.textContent = "Getting the video...";
    let made = 0;
    try {
      await globalThis.__v2yCut(await getVideo(), cuts, async (v, c) => { await save(crypto.randomUUID(), c.title, v.blob); made++; },
        (i, n) => { status.textContent = "Cutting " + i + " of " + n; });
    } catch (e) { throw new Error(e.message + (made ? " (" + made + " already queued)" : "")); }
    status.textContent = "Cut " + made + ". " + (await waiting()) + " waiting for YouTube.";
  });
})();
