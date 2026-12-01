import { AsciiCell, AsciiGrid, PortraitMode } from '../types/portfolio';

const ASCII_RAMP = ' .:-=+*#%@';
const HYBRID_RAMP = ' .:;01+=#%@';

/**
 * Loads an image and converts it into a crisp AsciiGrid suitable for
 * rendering glowing Binary (0/1), ASCII (@#%+=:.), or Hybrid code portraits
 * on a dark CRT screen. Uses corner flood-fill so exterior studio backgrounds
 * (like white backdrops) become clean empty CRT space while preserving white
 * dress shirts, facial highlights, dark hair, and suit lapels via Sobel edges.
 */
export async function imageToAsciiGrid(
  src: string,
  cols: number,
  rows: number,
  mode: PortraitMode,
  contrastBoost = 1.25
): Promise<AsciiGrid> {
  const img = await loadImage(src);

  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { cols, rows, cells: [] };
  }

  // Fit portrait cleanly (cover-top crop so head & shoulders sit centered)
  const imgAspect = img.width / img.height;
  const targetAspect = (cols * 0.52) / rows; // monospace char aspect ratio ~0.52

  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgAspect > targetAspect) {
    sw = img.height * targetAspect;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetAspect;
    sy = Math.max(0, (img.height - sh) * 0.12);
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, cols, rows);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);

  const imageData = ctx.getImageData(0, 0, cols, rows);
  const data = imageData.data;
  const total = cols * rows;

  const lum = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const idx = i * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    lum[i] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }

  // Flood-fill from outer border pixels that are bright neutral background
  const isBg = new Uint8Array(total);
  const queue: number[] = [];
  const bgThreshold = 0.89;

  const tryEnqueue = (x: number, y: number) => {
    if (x < 0 || x >= cols || y < 0 || y >= rows) return;
    const p = y * cols + x;
    if (isBg[p]) return;
    if (lum[p] >= bgThreshold) {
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

  // Sobel edge detection on luminance for crisp eyes, hair contour, lapels & tie
  const edges = new Float32Array(total);
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      const p = y * cols + x;
      const gx =
        -lum[(y - 1) * cols + (x - 1)] +
        lum[(y - 1) * cols + (x + 1)] -
        2 * lum[y * cols + (x - 1)] +
        2 * lum[y * cols + (x + 1)] -
        lum[(y + 1) * cols + (x - 1)] +
        lum[(y + 1) * cols + (x + 1)];

      const gy =
        -lum[(y - 1) * cols + (x - 1)] -
        2 * lum[(y - 1) * cols + x] -
        lum[(y - 1) * cols + (x + 1)] +
        lum[(y + 1) * cols + (x - 1)] +
        2 * lum[(y + 1) * cols + x] +
        lum[(y + 1) * cols + (x + 1)];

      edges[p] = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 1.45);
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

      // Compute CRT phosphor brightness:
      // Skin & white shirt glow brighter; dark suit & hair keep structured silhouette
      // boosted by Sobel edges so eyes/hair/tie/lapels pop cleanly on dark screen.
      const rawL = lum[p];
      const edge = edges[p];
      const contrasted = clamp01((rawL - 0.5) * contrastBoost + 0.5);

      // Floor at 0.22 for foreground dark fabric/hair so the silhouette never vanishes into black CRT
      const baseIntensity = 0.22 + contrasted * 0.62 + edge * 0.48;
      const intensity = clamp01(baseIntensity);
      const isEdge = edge > 0.28;

      let char = '0';
      if (mode === 'binary') {
        // Binary mode: use 1 for brighter/edge features & 0 for mid/shadow tones,
        // with deterministic spatial bit texture so suit & hair read as structured binary code
        const bitPattern = ((x * 7 + y * 13) % 5 === 0) ? '1' : '0';
        if (intensity > 0.54 || isEdge) {
          char = '1';
        } else if (intensity > 0.34) {
          char = ((x + y) % 2 === 0) ? '1' : '0';
        } else {
          char = bitPattern;
        }
      } else if (mode === 'ascii') {
        const idx = Math.min(
          ASCII_RAMP.length - 1,
          Math.max(1, Math.floor(intensity * (ASCII_RAMP.length - 1)))
        );
        char = ASCII_RAMP[idx];
      } else {
        // Hybrid code mode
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
