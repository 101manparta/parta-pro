import { AsciiCell, AsciiGrid, PortraitMode } from '../types/portfolio';

const ASCII_RAMP = ' .:-=+*#%@';
const HYBRID_RAMP = ' .:;01+=#%@';

const BAYER_4X4 = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

/**
 * Converts a portrait photo into a high-definition, feature-preserving AsciiGrid.
 * Uses 2x supersampled downscaling, foreground-only unsharp masking, dark-feature
 * preservation (eyes, eyebrows, nostrils, lips), and 4x4 Bayer ordered dithering
 * so Binary [01] portraits retain crisp photorealistic likeness.
 */
export async function imageToAsciiGrid(
  src: string,
  cols: number,
  rows: number,
  mode: PortraitMode,
  contrastBoost = 1.25,
  boxAspect?: number
): Promise<AsciiGrid> {
  const img = await loadImage(src);

  const ssCols = cols * 2;
  const ssRows = rows * 2;
  const canvas = document.createElement('canvas');
  canvas.width = ssCols;
  canvas.height = ssRows;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { cols, rows, cells: [] };
  }

  // Match the exact cover-top crop used by split photo mode
  const imgAspect = img.width / img.height;
  const targetAspect =
    boxAspect && boxAspect > 0 ? boxAspect : (cols * 0.6) / rows;

  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgAspect > targetAspect) {
    sw = img.height * targetAspect;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetAspect;
    sy = Math.max(0, (img.height - sh) * 0.08);
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, ssCols, ssRows);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, ssCols, ssRows);

  const ssData = ctx.getImageData(0, 0, ssCols, ssRows).data;
  const total = cols * rows;

  const lum = new Float32Array(total);
  const sat = new Float32Array(total);

  // 2x2 supersampled average into target grid
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let lumSum = 0;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;

      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const idx = ((y * 2 + dy) * ssCols + (x * 2 + dx)) * 4;
          const r = ssData[idx];
          const g = ssData[idx + 1];
          const b = ssData[idx + 2];
          rSum += r;
          gSum += g;
          bSum += b;
          lumSum += (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        }
      }

      const p = y * cols + x;
      const rAvg = rSum * 0.25;
      const gAvg = gSum * 0.25;
      const bAvg = bSum * 0.25;
      lum[p] = lumSum * 0.25;
      sat[p] = Math.max(rAvg, gAvg, bAvg) - Math.min(rAvg, gAvg, bAvg);
    }
  }

  // Flood-fill neutral bright exterior studio background from edges
  const isBg = new Uint8Array(total);
  const queue: number[] = [];
  const bgThreshold = 0.89;
  const maxBgSat = 34;

  const tryEnqueue = (x: number, y: number) => {
    if (x < 0 || x >= cols || y < 0 || y >= rows) return;
    const p = y * cols + x;
    if (isBg[p]) return;
    if (lum[p] >= bgThreshold && sat[p] <= maxBgSat) {
      isBg[p] = 1;
      queue.push(p);
    }
  };

  for (let x = 0; x < cols; x++) {
    tryEnqueue(x, 0);
    tryEnqueue(x, rows - 1);
  }
  for (let y = 0; y < rows; y++) {
    tryEnqueue(0, y);
    tryEnqueue(cols - 1, y);
  }

  let head = 0;
  while (head < queue.length) {
    const p = queue[head++];
    const x = p % cols;
    const y = (p / cols) | 0;
    tryEnqueue(x + 1, y);
    tryEnqueue(x - 1, y);
    tryEnqueue(x, y + 1);
    tryEnqueue(x, y - 1);
  }

  // Foreground-aware 3x3 Gaussian blur for unsharp masking without white-backdrop halo
  const blur = new Float32Array(total);
  const GAUSS = [
    [1, 2, 1],
    [2, 4, 2],
    [1, 2, 1],
  ];

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const p = y * cols + x;
      if (isBg[p]) continue;
      let sum = 0;
      let wSum = 0;
      for (let ky = -1; ky <= 1; ky++) {
        const ny = y + ky;
        if (ny < 0 || ny >= rows) continue;
        for (let kx = -1; kx <= 1; kx++) {
          const nx = x + kx;
          if (nx < 0 || nx >= cols) continue;
          const np = ny * cols + nx;
          if (isBg[np]) continue;
          const w = GAUSS[ky + 1][kx + 1];
          sum += lum[np] * w;
          wSum += w;
        }
      }
      blur[p] = wSum > 0 ? sum / wSum : lum[p];
    }
  }

  // Foreground-only Sobel gradient for structural creases (collar, lapels, tie, jawline)
  const edges = new Float32Array(total);
  const sampleFg = (x: number, y: number, fallback: number): number => {
    if (x < 0 || x >= cols || y < 0 || y >= rows) return fallback;
    const p = y * cols + x;
    return isBg[p] ? fallback : lum[p];
  };

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const p = y * cols + x;
      if (isBg[p]) continue;
      const center = lum[p];
      const tl = sampleFg(x - 1, y - 1, center);
      const tc = sampleFg(x, y - 1, center);
      const tr = sampleFg(x + 1, y - 1, center);
      const ml = sampleFg(x - 1, y, center);
      const mr = sampleFg(x + 1, y, center);
      const bl = sampleFg(x - 1, y + 1, center);
      const bc = sampleFg(x, y + 1, center);
      const br = sampleFg(x + 1, y + 1, center);

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      edges[p] = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 1.35);
    }
  }

  const cells: AsciiCell[] = new Array(total);

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const p = y * cols + x;
      if (isBg[p]) {
        cells[p] = {
          char: ' ',
          intensity: 0,
          isForeground: false,
          isEdge: false,
        };
        continue;
      }

      const outerBoundary =
        (x > 0 && isBg[p - 1] === 1) ||
        (x < cols - 1 && isBg[p + 1] === 1) ||
        (y > 0 && isBg[p - cols] === 1) ||
        (y < rows - 1 && isBg[p + cols] === 1);

      const detail = lum[p] - blur[p];
      const sharp = clamp01(lum[p] + detail * 1.35);
      const contrasted = clamp01((sharp - 0.48) * contrastBoost + 0.48);

      // Preserve dark facial micro-features (pupils, eyelids, brows, nostrils, mouth line)
      let tone = contrasted;
      if (detail < -0.02) {
        tone = clamp01(tone - Math.min(0.32, -detail * 2.4));
      } else if (detail > 0.02) {
        tone = clamp01(tone + Math.min(0.24, detail * 1.8));
      }

      const edge = edges[p];
      const structuralEdge =
        edge > 0.22 && contrasted > 0.16
          ? edge * 0.18
          : outerBoundary
          ? 0.14
          : 0;

      // Rich tonal range: dark features/suit stay subtle (0.14-0.28) while skin & collar shine (0.60-1.0)
      const intensity = clamp01(0.13 + tone * 0.85 + structuralEdge);
      const isEdge = outerBoundary || (edge > 0.38 && tone > 0.34);

      let char = '0';
      if (mode === 'binary') {
        const bayer = BAYER_4X4[y & 3][x & 3];
        if (tone > 0.82) {
          char = '1';
        } else if (tone < 0.16) {
          char = '0';
        } else {
          char = tone + (bayer - 0.5) * 0.36 >= 0.48 ? '1' : '0';
        }
      } else if (mode === 'ascii') {
        const idx = Math.min(
          ASCII_RAMP.length - 1,
          Math.max(1, Math.floor(intensity * (ASCII_RAMP.length - 1)))
        );
        char = ASCII_RAMP[idx];
      } else {
        const idx = Math.min(
          HYBRID_RAMP.length - 1,
          Math.max(1, Math.floor(intensity * (HYBRID_RAMP.length - 1)))
        );
        char = HYBRID_RAMP[idx];
      }

      cells[p] = {
        char,
        intensity,
        isForeground: true,
        isEdge,
      };
    }
  }

  return { cols, rows, cells };
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}
