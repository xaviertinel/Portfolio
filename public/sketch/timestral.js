// Source : https://huggingface.co/spaces/mrfakename/sketch-a-series-webgpu (port de townbox/sketch-a-series),
// sous licence Apache 2.0 (voir LICENSE dans ce dossier). Repris sans modification fonctionnelle.
// Modèle : Timestral-5M, Mistral AI (licence MIT modifiée), export ONNX par mrfakename.

// Timestral forecasting around the ONNX network, ported from mistralai/timestral (forecaster.py, scaler.py,
// masks.py; Apache 2.0). The network itself runs in onnxruntime; this file does what the official code does around
// it, in float64 where it uses float64 and rounded to float32 where it uses float32:
//   causal per-patch scaling with an asinh squash, the attention mask and positions, denormalization, the
//   advancing refine frame of each decoded block, block-by-block decoding past 1024 steps (each block's median fed
//   back as context), quantile capping, and symmetric averaging with the mirrored series.
// Only target rows are supported (no covariates), which is all the demo needs.

const PS = 32;              // patch size
const BLOCK = 32;           // patches per decoded block
const NQ = 21;              // quantile levels
const MED = 10;             // index of the median
const MAX_CONTEXT = 32768;
const MIN_SCALE = 1e-6;
const CAP_K = 1e4;
const EXTREME = 1e30;
const EPS32 = 1.1920928955078125e-7;
const F32_MAX = 3.4028234663852886e38;
const f = Math.fround;

export const LEVELS = [0.01, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5,
  0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 0.99];

// Causal running mean and std (Bessel-corrected, floored at MIN_SCALE) in float64, then rounded to float32.
function causalStats(x, w) {
  const n = x.length, mean = new Float64Array(n), sd = new Float64Array(n);
  let cw = 0, cx = 0, m2 = 0, prev = 0;
  for (let t = 0; t < n; t++) {
    cw += w[t]; cx += w[t] * x[t];
    const den = Math.max(cw, 1), m = cx / den;
    m2 += (x[t] - prev) * (x[t] - m) * w[t];
    prev = m;
    mean[t] = f(m);
    sd[t] = f(Math.max(Math.sqrt(m2 / Math.max(den - 1, 1)), MIN_SCALE));
  }
  return { mean, sd };
}

// Per-patch (loc, scale): the causal statistics at the last step of each patch.
function patchLocScale(x, w) {
  const { mean, sd } = causalStats(x, w), np = x.length / PS;
  const loc = new Float64Array(np), scale = new Float64Array(np);
  for (let p = 0; p < np; p++) { loc[p] = mean[(p + 1) * PS - 1]; scale[p] = sd[(p + 1) * PS - 1]; }
  return { loc, scale };
}

// +/-inf maps to the largest/smallest finite value of its quantile vector; a vector with none becomes 0.
function clampNonfinite(q, off) {
  let lo = Infinity, hi = -Infinity, bad = false;
  for (let i = 0; i < NQ; i++) {
    const v = q[off + i];
    if (v === Infinity || v === -Infinity) bad = true;
    else if (Number.isFinite(v)) { if (v > hi) hi = v; if (v < lo) lo = v; }
  }
  if (!bad) return;
  for (let i = 0; i < NQ; i++) {
    const v = q[off + i];
    if (v === Infinity) q[off + i] = hi === -Infinity ? 0 : hi;
    else if (v === -Infinity) q[off + i] = lo === Infinity ? 0 : lo;
  }
}

function welford(wa, ma, m2a, wb, mb, m2b) {
  const w = wa + wb;
  if (w === 0) return [0, 0, 0];
  const ws = Math.max(w, 2.2250738585072014e-308), d = mb - ma;
  return [w, ma + d * wb / ws, m2a + m2b + d * d * wa * wb / ws];
}

// One decoded block: run the network on every row, then denormalize and move it to the advancing refine frame.
async function predictBlock(run, ctxs, masks, hp) {
  const R = ctxs.length, T = ctxs[0].length, L = T / PS, S = L + hp;
  const scaled = new Float32Array(R * T), missing = new Float32Array(R * T);
  const bias = new Float32Array(R * S * S), positions = new Float32Array(R * S);
  const frames = [];
  for (let r = 0; r < R; r++) {
    const x = ctxs[r], w = masks[r];
    const { loc, scale } = patchLocScale(x, w);
    frames.push({ loc0: loc[L - 1], scale0: scale[L - 1] });
    for (let t = 0; t < T; t++) {
      const p = (t / PS) | 0;
      missing[r * T + t] = w[t] ? 0 : 1;
      if (w[t]) scaled[r * T + t] = f(Math.asinh(f(f(x[t] - loc[p]) / Math.max(scale[p], EPS32))));
    }
    // Key validity: a patch is a key once the series has started. Encoder: causal over keys, diagonal open.
    // Decoder: every valid context key, then causal among the decoder tokens. Context never reads the horizon.
    const valid = new Uint8Array(L);
    let started = false, first = -1;
    for (let p = 0; p < L; p++) {
      let any = false;
      for (let t = p * PS; t < (p + 1) * PS; t++) if (w[t]) { any = true; break; }
      if (any && first < 0) first = p;
      started = started || any; valid[p] = started ? 1 : 0;
    }
    if (first < 0) first = 0;
    const b0 = r * S * S;
    for (let i = 0; i < S; i++) {
      for (let j = 0; j < S; j++) {
        let ok;
        if (i < L) ok = j < L && ((j <= i && valid[j]) || i === j);
        else ok = j < L ? valid[j] === 1 : j <= i;
        bias[b0 + i * S + j] = ok ? 0 : -1e9;
      }
      positions[r * S + i] = i - first;
    }
  }
  const out = await run({ scaled, missing, bias, positions, R, T, S });
  const H = hp * PS, res = [];
  for (let r = 0; r < R; r++) {
    const { loc0, scale0 } = frames[r];
    const q = new Float64Array(H * NQ);
    for (let i = 0; i < H * NQ; i++) q[i] = f(f(f(Math.sinh(out[r * H * NQ + i])) * scale0) + loc0);
    for (let k = 0; k < H; k++) clampNonfinite(q, k * NQ);
    res.push(hp > 1 ? refine(q, ctxs[r], masks[r], hp, loc0, scale0) : q);
  }
  return res;
}

// forecaster._refine_block + scaler.advancing_block_frames: horizon patch j is re-denormalized with the
// statistics of the context plus the block's medians of patches 0..j-1.
function refine(q, x, w, hp, loc0, scale0) {
  const L = x.length / PS;
  let cnt = 0, mean = 0, m2 = 0;
  for (let p = 0; p < L; p++) {
    let c = 0, s = 0;
    for (let t = p * PS; t < (p + 1) * PS; t++) { c += w[t]; s += x[t] * w[t]; }
    const m = s / Math.max(c, 1);
    let v = 0;
    for (let t = p * PS; t < (p + 1) * PS; t++) v += w[t] * (x[t] - m) ** 2;
    [cnt, mean, m2] = welford(cnt, mean, m2, c, c === 0 ? 0 : m, c === 0 ? 0 : v);
  }
  const offset = mean, clip = Math.sqrt(F32_MAX) / 1e3;
  const locJ = new Float64Array(hp), scaleJ = new Float64Array(hp);
  for (let j = 0; j < hp; j++) {
    const sd = Math.max(Math.sqrt(Math.max(m2 / Math.max(cnt - 1, 1), 0)), MIN_SCALE);
    locJ[j] = j === 0 ? loc0 : f(mean); scaleJ[j] = j === 0 ? scale0 : f(sd);
    const folded = new Float64Array(PS);
    let bm = 0;
    for (let k = 0; k < PS; k++) {
      const sm = (q[(j * PS + k) * NQ + MED] - loc0) / scale0;
      folded[k] = Math.min(clip, Math.max(-clip, sm * sd + mean - offset)) + offset;
      bm += folded[k];
    }
    bm /= PS;
    let bm2 = 0;
    for (let k = 0; k < PS; k++) bm2 += (folded[k] - bm) ** 2;
    [cnt, mean, m2] = welford(cnt, mean, m2, PS, bm, bm2);
  }
  const out = new Float64Array(q.length);
  for (let j = 0; j < hp; j++) {
    for (let k = 0; k < PS; k++) {
      const o = (j * PS + k) * NQ;
      for (let i = 0; i < NQ; i++) out[o + i] = f(f(f(f(q[o + i] - loc0) / scale0) * scaleJ[j]) + locJ[j]);
      clampNonfinite(out, o);
    }
  }
  return out;
}

// One forecast pass over rows that share one observation mask (forecaster._forecast_raw).
async function forecastRaw(run, rows, mask, h) {
  // Forward-fill unobserved steps (leading ones become 0), keep the last MAX_CONTEXT, left-pad to a whole patch.
  const n0 = mask.length, keep = Math.min(n0, MAX_CONTEXT), pad = (PS - (keep % PS)) % PS;
  const T = keep + pad, w = new Float64Array(T);
  for (let t = 0; t < keep; t++) w[pad + t] = mask[n0 - keep + t] ? 1 : 0;
  const ctx0 = rows.map((y) => {
    const out = new Float64Array(T);
    let last = 0, seen = false;
    for (let t = 0; t < n0; t++) {
      if (mask[t]) { last = y[t]; seen = true; }
      if (t >= n0 - keep) out[pad + t - (n0 - keep)] = seen ? last : 0;
    }
    return out;
  });
  let ctxs = ctx0.map((c) => c.slice()), masks = ctx0.map(() => w.slice());
  const blocks = rows.map(() => []);
  let remaining = Math.ceil(h / PS);
  while (remaining > 0) {
    const hp = Math.min(BLOCK, remaining);
    const qs = await predictBlock(run, ctxs, masks, hp);
    qs.forEach((q, r) => blocks[r].push(q));
    remaining -= hp;
    if (remaining <= 0) break;
    ctxs = ctxs.map((c, r) => {
      const q = qs[r], len = hp * PS, next = new Float64Array(c.length + len);
      next.set(c);
      for (let k = 0; k < len; k++) {
        const m = q[k * NQ + MED];
        next[c.length + k] = Number.isFinite(m) && Math.abs(m) < EXTREME ? m : 0;
      }
      return next;
    });
    masks = masks.map((m) => { const next = new Float64Array(m.length + hp * PS).fill(1); next.set(m); return next; });
    if (ctxs[0].length > MAX_CONTEXT) {
      const k = Math.max(PS, Math.floor(MAX_CONTEXT / PS) * PS);
      ctxs = ctxs.map((c) => c.slice(-k)); masks = masks.map((m) => m.slice(-k));
    }
  }
  return blocks.map((bl, r) => {
    const all = new Float64Array(h * NQ);
    let o = 0;
    for (const b of bl) { const n = Math.min(b.length, all.length - o); all.set(b.subarray(0, n), o); o += n; if (o >= all.length) break; }
    // Clamp to [min - k * s, max + k * s] of the observed context, s the scale of its last patch.
    const x = ctx0[r];
    let lo = Infinity, hi = -Infinity, any = false;
    for (let t = 0; t < T; t++) if (w[t]) { any = true; if (x[t] < lo) lo = x[t]; if (x[t] > hi) hi = x[t]; }
    if (!any) { lo = 0; hi = 0; }
    const s = f(causalStats(x, w).sd[T - 1] * CAP_K), qlo = f(lo - s), qhi = f(hi + s);
    for (let i = 0; i < all.length; i++) {
      if (Number.isNaN(all[i])) throw new Error("the forecast produced NaN values; the input is degenerate");
      all[i] = Math.min(qhi, Math.max(qlo, all[i]));
    }
    return all;
  });
}

/**
 * Forecast `h` steps after `y` (numbers; NaN marks a missing value). `run(feeds)` runs the ONNX network and
 * resolves to its float32 output. Returns a Float64Array of h * 21 quantiles, step-major, like
 * TimestralForecaster.forecast(y, h, clip_nonnegative=False) with symmetric averaging.
 */
export async function forecast(run, y, h) {
  const n = y.length, mask = new Uint8Array(n), x = new Float64Array(n);
  for (let t = 0; t < n; t++) {
    const v = f(y[t]);
    mask[t] = Number.isFinite(v) ? 1 : 0;
    x[t] = mask[t] ? v : 0;
  }
  const neg = x.map((v) => (v === 0 ? 0 : -v));
  const [a, b] = await forecastRaw(run, [x, neg], mask, h);
  const out = new Float64Array(h * NQ);
  for (let k = 0; k < h; k++) {
    for (let i = 0; i < NQ; i++) out[k * NQ + i] = f(f(a[k * NQ + i] + -b[k * NQ + NQ - 1 - i]) * 0.5);
  }
  return out;
}
