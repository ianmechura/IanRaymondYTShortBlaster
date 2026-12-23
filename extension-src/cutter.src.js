// Cuts one source video into many short vertical versions, entirely inside the browser.
import { Input, ALL_FORMATS, BlobSource, CanvasSink, AudioBufferSink, Output, Mp4OutputFormat, WebMOutputFormat, BufferTarget, CanvasSource, AudioBufferSource, getFirstEncodableVideoCodec, getFirstEncodableAudioCodec } from "mediabunny";
const W = 1080, H = 1920, FPS = 30, VBR = 10e6, ABR = 192e3;

function check(c, i, dur) {
  const bad = (m) => { throw new Error("Cut " + (i + 1) + ": " + m); };
  if (!c || typeof c.title !== "string" || !c.title.trim()) bad("needs a title");
  if (!(c.start >= 0) || !(c.end > c.start)) bad("needs a start and a later end");
  if (c.end > dur + 0.05) bad("ends after the video does (" + dur.toFixed(1) + "s)");
  if (c.end - c.start > 60) bad("is over 60 seconds");
}
function wrap(ctx, text, max) {
  const out = []; let line = "";
  for (const w of text.split(/\s+/)) {
    const next = line ? line + " " + w : w;
    if (line && ctx.measureText(next).width > max) { out.push(line); line = w; } else line = next;
  }
  if (line) out.push(line);
  return out;
}
function caption(ctx, text, style, y) {
  const size = style === "big" ? 132 : 100;
  ctx.font = "900 " + size + "px Arial, Helvetica, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  const rows = wrap(ctx, style === "plain" ? text : text.toUpperCase(), W - 140), lh = size * 1.14;
  rows.forEach((r, i) => {
    const cy = y + (i - (rows.length - 1) / 2) * lh;
    if (style === "block") {
      const w = ctx.measureText(r).width + 48;
      ctx.fillStyle = "#ff1f1f"; ctx.fillRect(W / 2 - w / 2, cy - lh / 2, w, lh + 1);
      ctx.fillStyle = "#fff"; ctx.fillText(r, W / 2, cy + 4);
    } else {
      ctx.strokeStyle = "#000"; ctx.lineWidth = size * 0.17; ctx.strokeText(r, W / 2, cy);
      ctx.fillStyle = style === "yellow" ? "#ffd400" : "#fff"; ctx.fillText(r, W / 2, cy);
    }
  });
}
function draw(ctx, img, c, t) {
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  const cover = Math.max(W / img.width, H / img.height);
  const s = cover * Math.max(1, (c.zoom || 1) + (c.push || 0) * ((t - c.start) / (c.end - c.start)));
  const w = img.width * s, h = img.height * s;
  const clamp = (v, lo) => Math.min(0, Math.max(lo, v));
  const fx = c.x ?? 0.5, fy = c.y ?? 0.5;
  const x = clamp(W / 2 - w * fx, W - w), y = clamp(H / 2 - h * fy, H - h);
  ctx.save();
  if (c.mirror) { ctx.translate(W, 0); ctx.scale(-1, 1); }
  ctx.filter = [c.bw && "grayscale(1)", c.contrast && "contrast(" + c.contrast + ")", c.bright && "brightness(" + c.bright + ")", c.sat && "saturate(" + c.sat + ")"].filter(Boolean).join(" ") || "none";
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
  ctx.filter = "none";
  if (c.name) {
    ctx.font = "800 64px Arial, Helvetica, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    ctx.lineWidth = 10; ctx.strokeStyle = "#000"; ctx.strokeText(c.name, W / 2, 230); ctx.fillStyle = "#ffd400"; ctx.fillText(c.name, W / 2, 230);
  }
  let now = "";
  for (const [at, text] of c.lines || []) if (t >= at - 0.001) now = text;
  if (now) caption(ctx, now, c.style || "white", H * (c.capY ?? 0.64));
}
async function open(blob) {
  const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(blob) });
  const video = await input.getPrimaryVideoTrack(), audio = await input.getPrimaryAudioTrack();
  if (!video) throw new Error("No picture found in that video");
  if (!(await video.canDecode())) throw new Error("This browser cannot read that video");
  return { input, video, audio: audio && (await audio.canDecode()) ? audio : null, silent: !audio, dur: await input.computeDuration() };
}
async function sound(track, c) {
  const rate = 48000, len = Math.round((c.end - c.start) * rate);
  const ac = new OfflineAudioContext(2, len, rate), g = ac.createGain();
  const d = c.end - c.start, f = 0.02;
  g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(1, f); g.gain.setValueAtTime(1, d - f); g.gain.linearRampToValueAtTime(0, d);
  g.connect(ac.destination);
  for await (const { buffer, timestamp } of new AudioBufferSink(track).buffers(c.start, c.end)) {
    const n = ac.createBufferSource(); n.buffer = buffer; n.connect(g);
    const at = timestamp - c.start;
    at >= 0 ? n.start(at) : n.start(0, -at);
  }
  return ac.startRendering();
}
async function one(src, c) {
  const vMp4 = await getFirstEncodableVideoCodec(["avc"], { width: W, height: H, bitrate: VBR });
  const vcodec = vMp4 || (await getFirstEncodableVideoCodec(["vp9", "vp8"], { width: W, height: H, bitrate: VBR }));
  if (!vcodec) throw new Error("This browser cannot write video");
  const acodec = src.audio && (await getFirstEncodableAudioCodec(vMp4 ? ["aac", "opus"] : ["opus"], { numberOfChannels: 2, sampleRate: 48000, bitrate: ABR }));
  if (src.audio && !acodec) throw new Error("This browser cannot write sound");
  if (!src.audio && !src.silent) throw new Error("This browser cannot read the sound in that video");
  const out = new Output({ format: vMp4 ? new Mp4OutputFormat({ fastStart: "in-memory" }) : new WebMOutputFormat(), target: new BufferTarget() });
  const canvas = new OffscreenCanvas(W, H), ctx = canvas.getContext("2d", { alpha: false });
  const vs = new CanvasSource(canvas, { codec: vcodec, bitrate: VBR, keyFrameInterval: 1 });
  out.addVideoTrack(vs, { frameRate: FPS });
  let as;
  if (acodec) { as = new AudioBufferSource({ codec: acodec, bitrate: ABR }); out.addAudioTrack(as); }
  await out.start();
  if (as) { await as.add(await sound(src.audio, c)); as.close(); }
  const n = Math.round((c.end - c.start) * FPS);
  const times = Array.from({ length: n }, (_, i) => c.start + i / FPS);
  let i = 0, last = null;
  for await (const f of new CanvasSink(src.video, { poolSize: 2 }).canvasesAtTimestamps(times)) {
    if (f) last = f.canvas;
    if (last) draw(ctx, last, c, times[i]);
    await vs.add(i / FPS, 1 / FPS);
    i++;
  }
  vs.close();
  await out.finalize();
  return { blob: new Blob([out.target.buffer], { type: vMp4 ? "video/mp4" : "video/webm" }), ext: vMp4 ? "mp4" : "webm", codecs: vcodec + "+" + (acodec || "silent") };
}
globalThis.__v2yCut = async (blob, cuts, onCut, onStatus) => {
  const src = await open(blob);
  try {
    if (!Array.isArray(cuts) || !cuts.length) throw new Error("The cut list is empty");
    cuts.forEach((c, i) => check(c, i, src.dur));
    for (const [i, c] of cuts.entries()) { onStatus?.(i + 1, cuts.length); await onCut(await one(src, c), c); }
  } finally { src.input.dispose?.(); }
};
