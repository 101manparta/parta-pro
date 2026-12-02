import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Language, ProjectItem } from '../types/portfolio';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface CrtPdfViewerProps {
  lang: Language;
  project: ProjectItem;
  onClose: () => void;
}

export const CrtPdfViewer: React.FC<CrtPdfViewerProps> = ({
  lang,
  project,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);

  const [numPages, setNumPages] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [zoom, setZoom] = useState(1.15);
  const [amberFilter, setAmberFilter] = useState(false);
  const [loadingDoc, setLoadingDoc] = useState(true);
  const [renderingPage, setRenderingPage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load PDF document via fetch ArrayBuffer so Chrome never blocks it in nested iframes
  useEffect(() => {
    let cancelled = false;
    setLoadingDoc(true);
    setError(null);
    setPageNum(1);
    setNumPages(0);

    const loadDocument = async () => {
      if (!project.pdfUrl) {
        setError(lang === 'id' ? 'FILE PDF TIDAK TERSEDIA.' : 'PDF FILE NOT FOUND.');
        setLoadingDoc(false);
        return;
      }

      try {
        const res = await fetch(project.pdfUrl);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const buffer = await res.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
        const doc = await loadingTask.promise;

        if (cancelled) {
          void doc.cleanup();
          return;
        }

        pdfDocRef.current = doc;
        setNumPages(doc.numPages);
        setLoadingDoc(false);
      } catch (err) {
        if (!cancelled) {
          setError(
            lang === 'id'
              ? `GAGAL MEMUAT DOKUMEN PDF (${err instanceof Error ? err.message : 'ERROR'}).`
              : `FAILED TO LOAD PDF DOCUMENT (${err instanceof Error ? err.message : 'ERROR'}).`
          );
          setLoadingDoc(false);
        }
      }
    };

    loadDocument();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
      if (pdfDocRef.current) {
        void pdfDocRef.current.cleanup();
        pdfDocRef.current = null;
      }
    };
  }, [project.pdfUrl, lang]);

  // Render active page onto HiDPI canvas
  useEffect(() => {
    const doc = pdfDocRef.current;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!doc || !canvas || !container || numPages === 0) return;

    let cancelled = false;
    setRenderingPage(true);

    const renderPage = async () => {
      try {
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
          renderTaskRef.current = null;
        }

        const page = await doc.getPage(pageNum);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const availableWidth = Math.max(220, container.clientWidth - 24);
        const fitScale = Math.min(1.8, availableWidth / baseViewport.width);
        const effectiveScale = fitScale * zoom;
        const viewport = page.getViewport({ scale: effectiveScale });

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const task = page.render({
          canvas,
          canvasContext: ctx,
          viewport,
        });
        renderTaskRef.current = task;
        await task.promise;

        if (!cancelled) {
          setRenderingPage(false);
          container.scrollTop = 0;
        }
      } catch (err) {
        if (!cancelled && (err as { name?: string })?.name !== 'RenderingCancelledException') {
          setRenderingPage(false);
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
    };
  }, [numPages, pageNum, zoom]);

  const handleDownload = async () => {
    if (!project.pdfUrl) return;
    try {
      const res = await fetch(project.pdfUrl);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore download errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-[2px] p-2 sm:p-6 flex items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl h-[92dvh] bg-[var(--crt-bg)] border border-[var(--crt-primary)] crt-box-glow p-3 sm:p-5 flex flex-col gap-2.5 overflow-hidden">
        {/* Header bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--crt-primary)] pb-2 shrink-0">
          <div className="min-w-0 flex-1">
            <div className="text-xs sm:text-sm font-bold tracking-wider text-[var(--crt-bright)] crt-text-glow truncate">
              {project.index}. {project.title}
            </div>
            {(project.awardId || project.awardEn) && (
              <div className="text-[10px] tracking-wider text-[var(--crt-primary)] truncate">
                ★ {lang === 'id' ? project.awardId : project.awardEn}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0 text-[11px]">
            <button
              type="button"
              onClick={() => setAmberFilter((v) => !v)}
              className={`px-2 py-1 border transition-colors cursor-pointer whitespace-nowrap ${
                amberFilter
                  ? 'bg-[var(--crt-primary)] text-[var(--crt-invert-text)] border-[var(--crt-primary)] font-bold'
                  : 'border-[var(--crt-muted)] text-[var(--crt-primary)] hover:border-[var(--crt-primary)]'
              }`}
            >
              {amberFilter ? 'CRT TINT: ON' : 'ORIGINAL'}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1 px-2.5 py-1 border border-[var(--crt-primary)] text-[var(--crt-primary)] hover:bg-[var(--crt-primary)] hover:text-[var(--crt-invert-text)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3 h-3" />
              <span>{lang === 'id' ? 'UNDUH PDF' : 'DOWNLOAD PDF'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1 bg-[var(--crt-primary)] text-[var(--crt-invert-text)] font-bold hover:bg-[var(--crt-bright)] cursor-pointer whitespace-nowrap"
            >
              {lang === 'id' ? 'TUTUP [ESC]' : 'CLOSE [ESC]'}
            </button>
          </div>
        </div>

        {/* Pagination & Zoom Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--crt-primary)] bg-[var(--crt-surface)]/70 border border-[var(--crt-muted)] px-2.5 py-1.5 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={pageNum <= 1 || loadingDoc}
              onClick={() => setPageNum((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="inline-flex items-center gap-1 px-2 py-0.5 border border-[var(--crt-muted)] hover:border-[var(--crt-primary)] disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>PREV</span>
            </button>

            <span className="px-1.5 sm:px-2 tracking-wider whitespace-nowrap">
              {lang === 'id' ? 'HAL' : 'PAGE'}{' '}
              <strong className="text-[var(--crt-bright)]">{pageNum}</strong> / {numPages || '—'}
            </span>

            <button
              type="button"
              disabled={pageNum >= numPages || loadingDoc}
              onClick={() => setPageNum((p) => Math.min(numPages, p + 1))}
              aria-label="Next page"
              className="inline-flex items-center gap-1 px-2 py-0.5 border border-[var(--crt-muted)] hover:border-[var(--crt-primary)] disabled:opacity-35 cursor-pointer"
            >
              <span>NEXT</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
              aria-label="Zoom out"
              className="p-1 border border-[var(--crt-muted)] hover:border-[var(--crt-primary)] cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="w-11 text-center">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.15).toFixed(2)))}
              aria-label="Zoom in"
              className="p-1 border border-[var(--crt-muted)] hover:border-[var(--crt-primary)] cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* PDF Canvas Viewport */}
        <div
          ref={containerRef}
          className="relative flex-1 min-h-0 overflow-auto crt-scroll border border-[var(--crt-muted)] bg-[#110d09] p-2 sm:p-4 flex flex-col items-center"
        >
          {loadingDoc && (
            <div className="my-auto text-xs tracking-widest text-[var(--crt-primary)] crt-text-glow text-center">
              {lang === 'id' ? 'MEMUAT HALAMAN DOKUMEN PDF...' : 'DECODING PDF DOCUMENT...'}
            </div>
          )}

          {error && (
            <div className="my-auto text-center space-y-2 max-w-md px-2">
              <div className="text-xs text-[var(--crt-bright)] break-words">{error}</div>
              <button
                type="button"
                onClick={handleDownload}
                className="px-3 py-1.5 bg-[var(--crt-primary)] text-[var(--crt-invert-text)] text-xs font-bold cursor-pointer"
              >
                {lang === 'id' ? 'UNDUH PDF LANGSUNG' : 'DOWNLOAD PDF DIRECTLY'}
              </button>
            </div>
          )}

          {!loadingDoc && !error && (
            <div className="relative">
              <canvas
                ref={canvasRef}
                className={`block shadow-[0_12px_36px_rgba(0,0,0,0.65)] transition-[filter] duration-200 ${
                  amberFilter ? 'invert hue-rotate-180 sepia saturate-200 contrast-110' : ''
                }`}
              />
              {renderingPage && (
                <div className="absolute top-2 right-2 px-2 py-0.5 bg-[var(--crt-bg)]/90 border border-[var(--crt-primary)] text-[10px] text-[var(--crt-primary)]">
                  RENDERING...
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
