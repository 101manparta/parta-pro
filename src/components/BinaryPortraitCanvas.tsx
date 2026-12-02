import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { AsciiGrid, CrtTheme, Language, PortraitMode } from '../types/portfolio';
import { imageToAsciiGrid } from '../utils/asciiConverter';

interface BinaryPortraitCanvasProps {
  photoUrl: string;
  mode: PortraitMode;
  onModeChange: (mode: PortraitMode) => void;
  theme: CrtTheme;
  density: 'compact' | 'standard' | 'high';
  shimmer: boolean;
  contrast: number;
  lang: Language;
  bioQuote: string;
}

const THEME_RGB: Record<CrtTheme, { r: number; g: number; b: number; bright: string }> = {
  amber: { r: 255, g: 148, b: 41, bright: '#ffcf87' },
  green: { r: 57, g: 255, b: 122, bright: '#b3ffd0' },
  cyan: { r: 69, g: 217, b: 255, bright: '#b8f2ff' },
  mono: { r: 244, g: 244, b: 240, bright: '#ffffff' },
};

const CELL_HEIGHT_BY_DENSITY: Record<'compact' | 'standard' | 'high', number> = {
  compact: 7.4,
  standard: 5.4,
  high: 4.1,
};

export const BinaryPortraitCanvas: React.FC<BinaryPortraitCanvasProps> = ({
  photoUrl,
  mode,
  onModeChange,
  theme,
  density,
  shimmer,
  contrast,
  lang,
  bioQuote,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const staticCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });

  const [boxSize, setBoxSize] = useState<{ width: number; height: number }>({
    width: 520,
    height: 350,
  });
  const [imgVersion, setImgVersion] = useState(0);
  const [grid, setGrid] = useState<AsciiGrid | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Measure portrait box accurately so matrix aspect matches container 1:1
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(220, Math.floor(rect.width));
      const h = Math.max(220, Math.floor(rect.height));
      setBoxSize((prev) =>
        Math.abs(prev.width - w) > 4 || Math.abs(prev.height - h) > 4
          ? { width: w, height: h }
          : prev
      );
    };

    updateSize();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const dims = useMemo(() => {
    const targetCellH = CELL_HEIGHT_BY_DENSITY[density];
    const charAspect = 0.6;
    const cols = Math.max(52, Math.min(220, Math.round(boxSize.width / (targetCellH * charAspect))));
    const rows = Math.max(32, Math.min(130, Math.round(boxSize.height / targetCellH)));
    return { cols, rows };
  }, [boxSize.width, boxSize.height, density]);

  const effectiveMode: PortraitMode = mode === 'split' ? 'binary' : mode;
  const boxAspect = boxSize.width / Math.max(1, boxSize.height);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const sourceImg = new Image();
    sourceImg.crossOrigin = 'anonymous';
    sourceImg.onload = () => {
      if (!cancelled) {
        imgRef.current = sourceImg;
        setImgVersion((v) => v + 1);
      }
    };
    sourceImg.src = photoUrl;

    imageToAsciiGrid(photoUrl, dims.cols, dims.rows, effectiveMode, contrast, boxAspect)
      .then((result) => {
        if (!cancelled) {
          setGrid(result);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            lang === 'id'
              ? 'GAGAL MEMUAT SUMBER GAMBAR'
              : 'FAILED TO DECODE IMAGE SOURCE'
          );
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [photoUrl, dims.cols, dims.rows, effectiveMode, contrast, boxAspect, lang]);

  // Pre-render static high-detail matrix onto offscreen HiDPI canvas for crisp 60fps output
  const staticLayout = useMemo(() => {
    if (!grid || grid.cells.length === 0) return null;

    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2.5);
    const width = boxSize.width;
    const height = boxSize.height;

    const offscreen = staticCanvasRef.current || document.createElement('canvas');
    staticCanvasRef.current = offscreen;

    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (offscreen.width !== targetW || offscreen.height !== targetH) {
      offscreen.width = targetW;
      offscreen.height = targetH;
    }

    const octx = offscreen.getContext('2d');
    if (!octx) return null;

    octx.save();
    octx.scale(dpr, dpr);
    octx.clearRect(0, 0, width, height);

    const cellW = width / grid.cols;
    const cellH = height / grid.rows;
    const fontSize = Math.max(3.6, Math.min(cellH * 0.96, cellW / 0.58));
    const fontSpec = `600 ${fontSize.toFixed(2)}px "IBM Plex Mono", monospace`;

    octx.font = fontSpec;
    octx.textBaseline = 'middle';
    octx.textAlign = 'center';

    const palette = THEME_RGB[theme];

    for (let y = 0; y < grid.rows; y++) {
      const py = (y + 0.5) * cellH;
      for (let x = 0; x < grid.cols; x++) {
        const cell = grid.cells[y * grid.cols + x];
        if (!cell.isForeground) continue;

        const px = (x + 0.5) * cellW;
        const alpha = 0.1 + cell.intensity * 0.9;

        if (cell.isEdge) {
          octx.fillStyle = palette.bright;
        } else {
          octx.fillStyle = `rgba(${palette.r}, ${palette.g}, ${palette.b}, ${alpha.toFixed(2)})`;
        }
        octx.fillText(cell.char, px, py);
      }
    }

    octx.restore();
    return { width, height, dpr, cellW, cellH, fontSpec };
  }, [grid, theme, boxSize.width, boxSize.height]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const offscreen = staticCanvasRef.current;
    if (!canvas || !offscreen || !grid || !staticLayout) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = 0;
    let shimmerPhase = 0;

    const renderFrame = (now: number) => {
      if (now - lastTime >= 120) {
        shimmerPhase++;
        lastTime = now;
      }

      const { width, height, dpr, cellW, cellH, fontSpec } = staticLayout;
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const palette = THEME_RGB[theme];
      const splitX =
        mode === 'split'
          ? pointerRef.current.active
            ? pointerRef.current.x * width
            : width * 0.54
          : width;

      // Split compare mode: original monochrome tinted photo on right half
      if (mode === 'split' && imgRef.current && imgRef.current.complete) {
        const img = imgRef.current;
        const imgAspect = img.width / img.height;
        const curBoxAspect = width / height;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;
        if (imgAspect > curBoxAspect) {
          sw = img.height * curBoxAspect;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / curBoxAspect;
          sy = Math.max(0, (img.height - sh) * 0.08);
        }

        ctx.save();
        ctx.beginPath();
        ctx.rect(splitX, 0, width - splitX, height);
        ctx.clip();
        ctx.filter = 'grayscale(100%) contrast(1.15) brightness(0.92)';
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
        ctx.filter = 'none';
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = `rgb(${palette.r}, ${palette.g}, ${palette.b})`;
        ctx.fillRect(splitX, 0, width - splitX, height);
        ctx.restore();
      }

      // Blit pre-rendered sharp binary portrait
      if (mode === 'split') {
        if (splitX > 1) {
          const sxPx = Math.min(offscreen.width, Math.round(splitX * dpr));
          ctx.drawImage(offscreen, 0, 0, sxPx, offscreen.height, 0, 0, splitX, height);
        }
      } else {
        ctx.drawImage(offscreen, 0, 0, width, height);
      }

      // Subtle localized bit shimmer (only touches ~1.5% of foreground cells)
      if (
        shimmer &&
        !prefersReducedMotion &&
        effectiveMode === 'binary' &&
        mode !== 'split'
      ) {
        ctx.font = fontSpec;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';

        for (let y = 0; y < grid.rows; y++) {
          const py = (y + 0.5) * cellH;
          for (let x = 0; x < grid.cols; x++) {
            const hash = (x * 37 + y * 19 + shimmerPhase * 7) % 73;
            if (hash !== 0) continue;

            const cell = grid.cells[y * grid.cols + x];
            if (!cell.isForeground) continue;

            const px = (x + 0.5) * cellW;
            ctx.clearRect(x * cellW, y * cellH, cellW, cellH);
            const flipped = cell.char === '1' ? '0' : '1';
            const alpha = Math.min(1, 0.25 + cell.intensity * 0.75);
            ctx.fillStyle = `rgba(${palette.r}, ${palette.g}, ${palette.b}, ${alpha.toFixed(2)})`;
            ctx.fillText(flipped, px, py);
          }
        }
      }

      // Interactive cursor phosphor halo (only redraws cells within halo radius)
      if (pointerRef.current.active && mode !== 'split') {
        const ptrX = pointerRef.current.x * width;
        const ptrY = pointerRef.current.y * height;
        const radius = 56;
        const radiusSq = radius * radius;
        const minCol = Math.max(0, Math.floor((ptrX - radius) / cellW));
        const maxCol = Math.min(grid.cols - 1, Math.ceil((ptrX + radius) / cellW));
        const minRow = Math.max(0, Math.floor((ptrY - radius) / cellH));
        const maxRow = Math.min(grid.rows - 1, Math.ceil((ptrY + radius) / cellH));

        ctx.font = fontSpec;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        ctx.shadowColor = `rgba(${palette.r}, ${palette.g}, ${palette.b}, 0.9)`;

        for (let y = minRow; y <= maxRow; y++) {
          const py = (y + 0.5) * cellH;
          for (let x = minCol; x <= maxCol; x++) {
            const cell = grid.cells[y * grid.cols + x];
            if (!cell.isForeground) continue;

            const px = (x + 0.5) * cellW;
            const dx = px - ptrX;
            const dy = py - ptrY;
            const distSq = dx * dx + dy * dy;
            if (distSq >= radiusSq) continue;

            ctx.clearRect(x * cellW, y * cellH, cellW, cellH);
            let char = cell.char;
            if (effectiveMode === 'binary' && (x + y + shimmerPhase) % 3 === 0) {
              char = char === '1' ? '0' : '1';
            }
            const boost = 1 - Math.sqrt(distSq) / radius;
            ctx.shadowBlur = 6 * boost;
            ctx.fillStyle = boost > 0.45 ? palette.bright : `rgba(${palette.r}, ${palette.g}, ${palette.b}, 1)`;
            ctx.fillText(char, px, py);
          }
        }
        ctx.shadowBlur = 0;
      }

      // Split divider line and labels
      if (mode === 'split') {
        ctx.shadowBlur = 8;
        ctx.shadowColor = palette.bright;
        ctx.strokeStyle = palette.bright;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(splitX, 0);
        ctx.lineTo(splitX, height);
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = palette.bright;
        ctx.font = '700 10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText('01 BINARY', Math.max(66, splitX - 8), 14);
        ctx.textAlign = 'left';
        ctx.fillText('PHOTO SRC', Math.min(width - 66, splitX + 8), 14);
      }

      ctx.restore();

      if ((shimmer && !prefersReducedMotion) || pointerRef.current.active) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [grid, staticLayout, theme, mode, effectiveMode, shimmer, imgVersion]);

  const handleCopyAscii = async () => {
    if (!grid) return;
    const lines: string[] = [];
    for (let y = 0; y < grid.rows; y++) {
      let rowStr = '';
      for (let x = 0; x < grid.cols; x++) {
        rowStr += grid.cells[y * grid.cols + x]?.char ?? ' ';
      }
      lines.push(rowStr);
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const modes: { id: PortraitMode; label: string }[] = [
    { id: 'binary', label: 'BINARY [01]' },
    { id: 'ascii', label: 'ASCII [@#%]' },
    { id: 'hybrid', label: 'HYBRID' },
    { id: 'split', label: 'SPLIT' },
  ];

  return (
    <div className="flex flex-col h-full min-w-0 justify-between gap-3">
      {/* Mode & Export Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-wider">
        <div className="flex flex-wrap items-center gap-1">
          {modes.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onModeChange(m.id)}
                className={`px-2 py-1 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--crt-primary)] text-[var(--crt-invert-text)] border-[var(--crt-primary)] font-bold'
                    : 'border-[var(--crt-muted)] text-[var(--crt-dim)] hover:border-[var(--crt-primary)] hover:text-[var(--crt-primary)]'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleCopyAscii}
          disabled={!grid}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--crt-muted)] text-[var(--crt-dim)] hover:border-[var(--crt-primary)] hover:text-[var(--crt-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? (lang === 'id' ? 'TERSALIN' : 'COPIED') : 'COPY TXT'}</span>
        </button>
      </div>

      {/* Main CRT Portrait Canvas */}
      <div
        ref={containerRef}
        className="relative flex-1 min-h-[260px] sm:min-h-[340px] w-full flex items-center justify-center overflow-hidden border border-[var(--crt-muted)]/60 bg-[var(--crt-bg)]"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          pointerRef.current = {
            x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
            y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
            active: true,
          };
        }}
        onMouseLeave={() => {
          pointerRef.current.active = false;
        }}
      >
        {loading && (
          <div className="text-xs tracking-widest text-[var(--crt-dim)] crt-text-glow px-3 text-center">
            {lang === 'id' ? 'MENGONVERSI PIKSEL KE BINER...' : 'COMPILING PIXELS TO BINARY...'}
          </div>
        )}
        {error && (
          <div className="text-xs tracking-widest text-[var(--crt-primary)] px-3 text-center">
            {error}
          </div>
        )}
        <canvas
          ref={canvasRef}
          aria-label="Interactive binary and ASCII code portrait"
          className={`w-full h-full block transition-opacity duration-200 ${
            loading ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* Subtle corner telemetry label showing actual canvas matrix dimensions */}
        <div className="pointer-events-none absolute bottom-1.5 right-2 px-1.5 py-0.5 bg-[var(--crt-bg)]/85 text-[10px] tracking-widest text-[var(--crt-dim)]">
          {grid ? `${grid.cols}x${grid.rows}` : `${dims.cols}x${dims.rows}`} MATRIX
        </div>
      </div>

      {/* Bio Quote matching reference bottom-left text */}
      <div className="text-xs sm:text-[13px] leading-relaxed tracking-wide text-[var(--crt-primary)] crt-text-glow min-w-0">
        <p className="font-medium break-words">{bioQuote}</p>
        <p className="text-[11px] text-[var(--crt-dim)] mt-0.5 break-words">
          {lang === 'id'
            ? 'ARAHKAN KURSOR KE FOTO UNTUK EFEK BINER INTERAKTIF · TEKAN [B] GANTI MODE.'
            : 'HOVER PORTRAIT FOR LIVE BINARY HALO · PRESS [B] TO CYCLE RENDER MODE.'}
        </p>
      </div>
    </div>
  );
};
