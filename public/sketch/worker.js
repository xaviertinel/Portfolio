// Source : https://huggingface.co/spaces/mrfakename/sketch-a-series-webgpu (port de townbox/sketch-a-series),
// sous licence Apache 2.0 (voir LICENSE dans ce dossier). Repris sans modification fonctionnelle.
// Modèle : Timestral-5M, Mistral AI (licence MIT modifiée), export ONNX par mrfakename.

// Runs Timestral-5M in onnxruntime-web, on WebGPU when the browser has it and on WASM otherwise.
// Messages in: {type: "forecast", id, y, h}. Out: {type: "ready", backend}, {type: "result", id, q, ms},
// {type: "error", id, message}. Only the newest waiting request is kept: older ones are answered as "stale".
import * as ort from "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.30.0/dist/ort.webgpu.bundle.min.mjs";
import { forecast } from "./timestral.js";

const MODEL_URL = "https://huggingface.co/mrfakename/Timestral-5M-ONNX/resolve/main/timestral-5m.onnx";
ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.30.0/dist/";
ort.env.logLevel = "error";

let session = null, backend = "", busy = false, pending = null;

async function hasWebGPU() {
  try { return !!(navigator.gpu && (await navigator.gpu.requestAdapter())); } catch (e) { return false; }
}

async function load() {
  const bytes = new Uint8Array(await (await fetch(MODEL_URL)).arrayBuffer());
  if (await hasWebGPU()) {
    try {
      session = await ort.InferenceSession.create(bytes, { executionProviders: ["webgpu"], graphOptimizationLevel: "all" });
      backend = "WebGPU";
    } catch (e) { session = null; }
  }
  if (!session) {
    session = await ort.InferenceSession.create(bytes, { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
    backend = "WASM";
  }
}

async function runNetwork({ scaled, missing, bias, positions, R, T, S }) {
  const out = await session.run({
    scaled: new ort.Tensor("float32", scaled, [R, T]),
    missing: new ort.Tensor("float32", missing, [R, T]),
    attn_bias: new ort.Tensor("float32", bias, [R, 1, S, S]),
    positions: new ort.Tensor("float32", positions, [R, S]),
  });
  const data = await out.quantiles.getData();
  out.quantiles.dispose?.();
  return data;
}

// The server rounded (`exact` skips it, for checks) each quantile to 4 decimals and sent it level-major; the page reads the same here.
function levelMajor(q, h, exact) {
  const rows = [];
  for (let i = 0; i < 21; i++) {
    const row = new Float32Array(h);
    for (let k = 0; k < h; k++) {
      const v = q[k * 21 + i];
      row[k] = Number.isFinite(v) ? (exact ? v : Math.round(v * 1e4) / 1e4) : Number.isNaN(v) ? 0 : Math.sign(v) * 1e3;
    }
    rows.push(row);
  }
  return rows;
}

async function pump() {
  if (busy || !pending || !session) return;
  const job = pending; pending = null; busy = true;
  try {
    const t0 = performance.now();
    const q = await forecast(runNetwork, job.y, job.h);
    const ms = performance.now() - t0;
    const rows = levelMajor(q, job.h, job.exact);
    postMessage({ type: "result", id: job.id, q: rows, ms }, rows.map((r) => r.buffer));
  } catch (e) {
    postMessage({ type: "error", id: job.id, message: String(e && e.message || e) });
  } finally {
    busy = false;
    pump();
  }
}

const ready = load().then(
  () => postMessage({ type: "ready", backend }),
  (e) => postMessage({ type: "fatal", message: String(e && e.message || e) }),
);

onmessage = (e) => {
  const m = e.data;
  if (m.type !== "forecast") return;
  if (pending) postMessage({ type: "stale", id: pending.id });
  pending = m;
  ready.then(pump);
};
