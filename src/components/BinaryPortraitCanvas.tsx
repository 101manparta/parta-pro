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

const DENSITY_MAP = {
  compact: { cols: 64, rows: 34 },
  standard: { cols: 82, rows: 42 },
  high: { cols: 102, rows: 52 },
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });

  const [grid, setGrid] = useState<AsciiGrid | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const dims = useMemo(() => DENSITY_MAP[density], [density]);
  const effectiveMode: PortraitMode = mode === 'split' ? 'binary' : mode;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const sourceImg = new Image();
    sourceImg.crossOrigin = 'anonymous';
    sourceImg.onload = () => {
      if (!cancelled) {
        imgRef.current = sourceImg;
      }
    };
    sourceImg.src = photoUrl;

    imageToAsciiGrid(photoUrl, dims.cols, dims.rows, effectiveMode, contrast)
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
  }, [photoUrl, dims.cols, dims.rows, effectiveMode, contrast, lang]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !grid || grid.cells.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let tick = 0;

    const renderFrame = () => {
      tick++;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(300, Math.floor(rect.width));
      const height = Math.max(240, Math.floor(rect.height));

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const cellW = width / grid.cols;
      const cellH = height / grid.rows;
      const fontSize = Math.max(7, Math.min(cellH * 0.96, cellW * 1.55));
      ctx.font = `600 ${fontSize.toFixed(1)}px "IBM Plex Mono", monospace`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';

      const palette = THEME_RGB[theme];
      const splitX = mode === 'split'
        ? pointerRef.current.active
          ? pointerRef.current.x * width
          : width * 0.54
        : width + 10;

      // In split mode, draw tinted monochrome CRT photo on the right half
      if (mode === 'split' && imgRef.current && imgRef.current.complete) {
        const img = imgRef.current;
        const imgAspect = img.width / img.height;
        const boxAspect = width / height;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;
        if (imgAspect > boxAspect) {
          sw = img.height * boxAspect;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / boxAspect;
          sy = Math.max(0, (img.height - sh) * 0.12);
        }

        ctx.save();
        ctx.beginPath();
        ctx.rect(splitX, 0, width - splitX, height);
        ctx.clip();
        ctx.filter = 'grayscale(100%) contrast(1.15) brightness(0.9)';
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
        ctx.filter = 'none';
        // Phosphor tint overlay
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = `rgb(${palette.r}, ${palette.g}, ${palette.b})`;
        ctx.fillRect(splitX, 0, width - splitX, height);
        ctx.restore();
      }

      // Draw Binary / ASCII characters
      const ptrX = pointerRef.current.x * width;
      const ptrY = pointerRef.current.y * height;
      const ptrActive = pointerRef.current.active;

      for (let y = 0; y < grid.rows; y++) {
        const py = (y + 0.5) * cellH;
        for (let x = 0; x < grid.cols; x++) {
          const px = (x + 0.5) * cellW;
          if (mode === 'split' && px >= splitX) continue;

          const cell = grid.cells[y * grid.cols + x];
          if (!cell.isForeground) continue;

          let char = cell.char;
          let alpha = 0.25 + cell.intensity * 0.75;

          // Subtle live bit shimmer
          if (shimmer && !prefersReducedMotion && effectiveMode === 'binary') {
            const hash = (x * 31 + y * 17 + Math.floor(tick / 9)) % 47;
            if (hash === 0) {
              char = char === '1' ? '0' : '1';
              alpha = Math.min(1, alpha + 0.2);
            }
          }

          // Interactive cursor phosphor halo
          let isSpotlit = false;
          if (ptrActive && mode !== 'split') {
            const dx = px - ptrX;
            const dy = py - ptrY;
            const distSq = dx * dx + dy * dy;
            if (distSq < 3800) {
              isSpotlit = true;
              const boost = 1 - Math.sqrt(distSq) / 62;
              alpha = Math.min(1, alpha + boost * 0.45);
              if (effectiveMode === 'binary' && ((x + y + Math.floor(tick / 4)) % 3 === 0)) {
                char = char === '1' ? '0' : '1';
              }
            }
          }

          if (cell.isEdge || isSpotlit) {
            ctx.fillStyle = palette.bright;
            ctx.shadowColor = `rgba(${palette.r}, ${palette.g}, ${palette.b}, 0.85)`;
            ctx.shadowBlur = isSpotlit ? 9 : 4;
          } else {
            ctx.fillStyle = `rgba(${palette.r}, ${palette.g}, ${palette.b}, ${alpha.toFixed(2)})`;
            ctx.shadowBlur = 0;
          }

          ctx.fillText(char, px, py);
        }
      }

      // Draw crisp split divider line when in split compare mode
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

    renderFrame();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [grid, theme, mode, effectiveMode, shimmer]);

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
    <div className="flex flex-col h-full justify-between gap-3">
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
        className="relative flex-1 min-h-[290px] sm:min-h-[340px] w-full flex items-center justify-center overflow-hidden border border-[var(--crt-muted)]/60 bg-[var(--crt-bg)]"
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
          <div className="text-xs tracking-widest text-[var(--crt-dim)] crt-text-glow">
            {lang === 'id' ? 'MENGONVERSI PIKSEL KE BINER...' : 'COMPILING PIXELS TO BINARY...'}
          </div>
        )}
        {error && (
          <div className="text-xs tracking-widest text-[var(--crt-primary)]">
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
        <div className="pointer-events-none absolute bottom-1.5 right-2 text-[10px] tracking-widest text-[var(--crt-dim)]/80">
          {dims.cols}x{dims.rows} MATRIX
        </div>
      </div>

      {/* Bio Quote matching reference bottom-left text */}
      <div className="text-xs sm:text-[13px] leading-relaxed tracking-wide text-[var(--crt-primary)] crt-text-glow">
        <p className="font-medium">{bioQuote}</p>
        <p className="text-[11px] text-[var(--crt-dim)] mt-0.5">
          {lang === 'id'
            ? 'ARAHKAN KURSOR KE FOTO UNTUK EFEK BINER INTERAKTIF · TEKAN [B] GANTI MODE.'
            : 'HOVER PORTRAIT FOR LIVE BINARY HALO · PRESS [B] TO CYCLE RENDER MODE.'}
        </p>
      </div>
    </div>
  );
};
