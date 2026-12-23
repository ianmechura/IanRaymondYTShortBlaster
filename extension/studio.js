// In YouTube Studio, loads queued videos into the open upload window. It never publishes.
(() => {
  if (document.getElementById("v2y-panel")) return;
  const MAX_FILES = 15;
  const make = (tag, css, props = {}) => { const e = Object.assign(document.createElement(tag), props); e.style.cssText = css; return e; };
  const box = make("div", "position:fixed;left:12px;bottom:12px;z-index:2147483647;width:270px;padding:12px;border-radius:10px;background:#fff;color:#111;font:13px/1.4 Arial,sans-serif;box-shadow:0 4px 24px rgba(0,0,0,.5)", { id: "v2y-panel" });
  const head = make("div", "font-weight:700", { textContent: "VEED to YouTube" });
  const list = make("div", "margin:6px 0;white-space:pre-wrap;max-height:180px;overflow:auto", { id: "v2y-list" });
  const go = make("button", "padding:8px 12px;border:0;border-radius:6px;background:#065fd4;color:#fff;font-weight:700;cursor:pointer", { id: "v2y-load", textContent: "Load queue" });
  const clear = make("button", "margin-left:8px;padding:8px 12px;border:1px solid #777;border-radius:6px;background:#fff;color:#111;cursor:pointer", { id: "v2y-clear", textContent: "Clear queue" });
  const status = make("div", "margin-top:8px;white-space:pre-wrap", { id: "v2y-status" });
  status.setAttribute("role", "status");
  box.append(head, list, go, clear, status);
  document.documentElement.append(box);

  const ask = async (m) => {
    const r = await chrome.runtime.sendMessage(m);
    if (r.error) throw new Error(r.error);
    list.textContent = r.queue.length ? r.queue.map((q, i) => i + 1 + ". " + q.title).join("\n") : "Queue is empty.";
    return r.queue;
  };
  const fail = (e) => { status.textContent = "Stopped: " + e.message; };
  ask({ type: "list" }).catch(fail);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) ask({ type: "list" }).catch(fail); });
  clear.onclick = () => ask({ type: "clear" }).then(() => { status.textContent = ""; }, fail);

  function findInput(root = document) {
    for (const i of root.querySelectorAll('input[type="file"]')) {
      if (i.closest("ytcp-uploads-dialog, ytcp-uploads-file-picker") || i.name === "Filedata") return i;
    }
    for (const n of root.querySelectorAll("*")) {
      const hit = n.shadowRoot && findInput(n.shadowRoot);
      if (hit) return hit;
    }
    return null;
  }

  const grab = (id) => new Promise((ok, no) => {
    const port = chrome.runtime.connect({ name: "load" });
    const parts = [];
    port.onMessage.addListener((m) => {
      if (m.chunk) return void parts.push(Uint8Array.from(atob(m.chunk), (c) => c.charCodeAt(0)));
      port.disconnect();
      const blob = new Blob(parts, { type: m.mime || "video/mp4" });
      if (m.error) no(new Error(m.error));
      else if (blob.size !== m.size) no(new Error("Video arrived incomplete"));
      else ok(blob);
    });
    port.onDisconnect.addListener(() => no(new Error("Connection lost, try again")));
    port.postMessage({ id });
  });

  go.onclick = async () => {
    go.disabled = clear.disabled = true;
    try {
      const batch = (await ask({ type: "list" })).slice(0, MAX_FILES);
      if (!batch.length) throw new Error("Queue is empty.");
      if (!findInput()) throw new Error("Open Create > Upload videos first.");
      const files = new DataTransfer();
      for (const [i, q] of batch.entries()) {
        status.textContent = "Loading " + (i + 1) + " of " + batch.length;
        const blob = await grab(q.id);
        files.items.add(new File([blob], (q.title.replace(/[\\/:*?"<>|]/g, "").trim().slice(0, 95) || "Short") + (blob.type === "video/webm" ? ".webm" : ".mp4"), { type: blob.type }));
      }
      const input = findInput();
      if (!input) throw new Error("The upload window was closed. Nothing was loaded.");
      if (!input.multiple && batch.length > 1) throw new Error("This upload window takes one video at a time.");
      input.files = files.files;
      input.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
      await ask({ type: "remove", ids: batch.map((q) => q.id) });
      status.textContent = "Loaded " + batch.length + " into YouTube. Not published yet.";
    } catch (e) { fail(e); } finally { go.disabled = clear.disabled = false; }
  };
})();
