import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { BinaryPortraitCanvas } from './components/BinaryPortraitCanvas';
import { CrtPdfViewer } from './components/CrtPdfViewer';
import {
  ConfigView,
  ContactOverlay,
  ExperienceView,
  GalleryNewsView,
  PhotoLightboxOverlay,
  ProjectsView,
  ShortcutsOverlay,
  SkillsView,
} from './components/CrtScreenViews';
import { DEFAULT_PORTFOLIO_DATA } from './data/portfolioData';
import './lib/firebase';
import { subscribeToPortfolio } from './lib/portfolioFirestore';
import {
  CrtTheme,
  GalleryItem,
  Language,
  PortfolioPayload,
  PortfolioSection,
  PortraitMode,
  ProjectItem,
} from './types/portfolio';

const NAV_ITEMS: {
  id: PortfolioSection;
  num: string;
  labelEn: string;
  labelId: string;
}[] = [
  { id: 'portrait', num: '1', labelEn: 'BINARY PORTRAIT', labelId: 'POTRET BINER' },
  { id: 'projects', num: '2', labelEn: 'RESEARCH & FULL-STACK', labelId: 'RISET & FULL-STACK' },
  { id: 'gallery', num: '3', labelEn: 'GALLERY & PRESS', labelId: 'GALERI & BERITA' },
  { id: 'skills', num: '4', labelEn: 'TECH STACK', labelId: 'KEAHLIAN TEKNIS' },
  { id: 'experience', num: '5', labelEn: 'AWARDS & CV', labelId: 'PRESTASI & CV' },
  { id: 'config', num: '6', labelEn: 'DISPLAY CONFIG.', labelId: 'KONFIGURASI CRT' },
];

const THEME_ORDER: CrtTheme[] = ['amber', 'green', 'cyan', 'mono'];
const PORTRAIT_MODE_ORDER: PortraitMode[] = ['binary', 'ascii', 'hybrid', 'split'];

/* 8x8 Pixel Monogram Emblem echoing the reference CRT corner mark */
const PixelEmblem: React.FC = () => {
  const blocks = [
    [0, 0, 1, 1, 0, 1, 1, 0],
    [0, 0, 1, 1, 0, 1, 1, 0],
    [1, 1, 0, 1, 1, 0, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [0, 0, 1, 1, 1, 1, 0, 0],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 0, 1, 1, 0, 1, 1],
    [0, 0, 1, 1, 0, 1, 1, 0],
  ];

  return (
    <svg
      viewBox="0 0 80 80"
      aria-hidden="true"
      className="w-12 h-12 sm:w-14 sm:h-14 shrink-0"
      style={{ filter: 'drop-shadow(0 0 8px var(--crt-glow))' }}
    >
      {blocks.map((row, y) =>
        row.map((cell, x) =>
          cell ? (
            <rect
              key={`${x}-${y}`}
              x={x * 10}
              y={y * 10}
              width="9.5"
              height="9.5"
              fill="var(--crt-primary)"
            />
          ) : null
        )
      )}
    </svg>
  );
};

const isAdminRoute = () => window.location.pathname.replace(/\/+$/, '') === '/admin';

export default function App() {
  const [adminRoute, setAdminRoute] = useState<boolean>(() => isAdminRoute());
  const [portfolio, setPortfolio] = useState<PortfolioPayload>(DEFAULT_PORTFOLIO_DATA);

  const [section, setSection] = useState<PortfolioSection>('portrait');
  const [projectTab, setProjectTab] = useState<'research' | 'fullstack'>('research');
  const [projectIndex, setProjectIndex] = useState(0);
  const [theme, setTheme] = useState<CrtTheme>('amber');
  const [portraitMode, setPortraitMode] = useState<PortraitMode>('binary');
  const [density, setDensity] = useState<'compact' | 'standard' | 'high'>('high');
  const [scanlines, setScanlines] = useState(true);
  const [shimmer, setShimmer] = useState(true);
  const [contrast, setContrast] = useState(1.25);
  const [lang, setLang] = useState<Language>('id');

  const [fullscreen, setFullscreen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [activePdfProject, setActivePdfProject] = useState<ProjectItem | null>(null);
  const [galleryTab, setGalleryTab] = useState<'gallery' | 'news'>('gallery');
  const [activeGalleryItem, setActiveGalleryItem] = useState<GalleryItem | null>(null);

  const [cliInput, setCliInput] = useState('');
  const [cliFeedback, setCliFeedback] = useState<string>(
    'COBA PERINTAH: "web", "ukomcbt", "bimbelid", "eventbali", "hikers", "partarobot", "help".'
  );
  const [cliHistory, setCliHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const profile = portfolio.profile;

  const navigateTo = useCallback((path: '/' | '/admin') => {
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path);
    }
    setAdminRoute(path === '/admin');
  }, []);

  useEffect(() => {
    const onPopState = () => setAdminRoute(isAdminRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToPortfolio((data) => {
      setPortfolio(data);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const cycleTheme = useCallback(() => {
    setTheme((prev) => THEME_ORDER[(THEME_ORDER.indexOf(prev) + 1) % THEME_ORDER.length]);
  }, []);

  const cyclePortraitMode = useCallback(() => {
    setPortraitMode(
      (prev) => PORTRAIT_MODE_ORDER[(PORTRAIT_MODE_ORDER.indexOf(prev) + 1) % PORTRAIT_MODE_ORDER.length]
    );
  }, []);

  const executeCommand = useCallback(
    (raw: string) => {
      const cmd = raw.trim().toLowerCase();
      if (!cmd) return;

      setCliHistory((prev) => [raw.trim(), ...prev.slice(0, 19)]);
      setHistoryCursor(-1);
      setCliInput('');

      const parts = cmd.split(/\s+/);
      const head = parts[0];
      const arg = parts[1];

      if (head === 'help' || head === '?') {
        setShowShortcuts(true);
        setCliFeedback('OPENED KEYBOARD & COMMAND REFERENCE.');
        return;
      }
      if (head === 'whoami' || head === 'about' || head === 'portrait' || head === '1') {
        setSection('portrait');
        setCliFeedback(`MODULE 01: ${profile.name} — ${portraitMode.toUpperCase()} MATRIX READY.`);
        return;
      }
      if (head === 'binary' || head === '01') {
        setSection('portrait');
        setPortraitMode('binary');
        setCliFeedback('PORTRAIT RENDERER SET TO BINARY [0/1].');
        return;
      }
      if (head === 'ascii') {
        setSection('portrait');
        setPortraitMode('ascii');
        setCliFeedback('PORTRAIT RENDERER SET TO ASCII [@#%+=:.].');
        return;
      }
      if (head === 'hybrid' || head === 'matrix') {
        setSection('portrait');
        setPortraitMode('hybrid');
        setCliFeedback('PORTRAIT RENDERER SET TO HYBRID CODE MATRIX.');
        return;
      }
      if (head === 'split' || head === 'photo') {
        setSection('portrait');
        setPortraitMode('split');
        setCliFeedback('PORTRAIT SPLIT COMPARE ENABLED (MOVE POINTER OVER CANVAS).');
        return;
      }
      const researchList = portfolio.projects.filter((p) => p.projectType !== 'fullstack');
      const fullstackList = portfolio.projects.filter((p) => p.projectType === 'fullstack');

      if (head === 'projects' || head === 'works' || head === 'riset' || head === '2') {
        setSection('projects');
        setCliFeedback(`LOADED ${portfolio.projects.length} RESEARCH & FULL-STACK WORKS.`);
        return;
      }
      if (head === 'web' || head === 'fullstack' || head === 'backend' || head === 'apps') {
        setSection('projects');
        setProjectTab('fullstack');
        setProjectIndex(0);
        setCliFeedback(`OPENED FULL-STACK & BACKEND SYSTEMS (${fullstackList.length} APPS).`);
        return;
      }
      if (head === 'yic' || head === 'predic' || head === 'malaysia') {
        const idx = Math.max(0, researchList.findIndex((p) => p.id === 'predic-yic'));
        setSection('projects');
        setProjectTab('research');
        setProjectIndex(idx);
        setCliFeedback('OPENED GOLD MEDAL YIC 2023 MALAYSIA: PREDIC.');
        return;
      }
      if (head === 'nasfia' || head === 'lanisara') {
        const idx = Math.max(0, researchList.findIndex((p) => p.id === 'smart-lanisara'));
        setSection('projects');
        setProjectTab('research');
        setProjectIndex(idx);
        setCliFeedback('OPENED JUARA 1 NASFIA 2022: SMART LANISARA (BTT).');
        return;
      }
      if (head === 'opsi' || head === 'aladin') {
        const idx = Math.max(0, researchList.findIndex((p) => p.id === 'aladin-rabies'));
        setSection('projects');
        setProjectTab('research');
        setProjectIndex(idx);
        setCliFeedback('OPENED JUARA 3 OPSI 2022: ALADIN RABIES (FTR).');
        return;
      }
      if (head === 'hemoscan' || head === 'anemia' || head === 'esp32' || head === 'hb') {
        const idx = Math.max(0, researchList.findIndex((p) => p.id === 'hemoscan-esp32cam'));
        setSection('projects');
        setProjectTab('research');
        setProjectIndex(idx);
        setCliFeedback('OPENED RESEARCH PPT PDF: HEMOSCAN (ESP32-CAM & MLX90614).');
        return;
      }
      if (head === 'aidiagno' || head === 'diagno' || head === 'lis') {
        const idx = Math.max(0, fullstackList.findIndex((p) => p.id === 'aidiagno-smart-lis'));
        setSection('projects');
        setProjectTab('fullstack');
        setProjectIndex(idx);
        setCliFeedback('OPENED FULL-STACK ARCHITECTURE: AI DIAGNO · SMART LIS.');
        return;
      }
      if (head === 'voltara' || head === 'voltra' || head === 'ev') {
        const idx = Math.max(0, fullstackList.findIndex((p) => p.id === 'voltara-ev'));
        setSection('projects');
        setProjectTab('fullstack');
        setProjectIndex(idx);
        setCliFeedback('OPENED FULL-STACK ARCHITECTURE: VOLTARA EV INTELLIGENCE.');
        return;
      }
      if (head === 'almos' || head === 'laundry' || head === 'tracking') {
        const idx = Math.max(0, fullstackList.findIndex((p) => p.id === 'almos-tracking'));
        setSection('projects');
        setProjectTab('fullstack');
        setProjectIndex(idx);
        setCliFeedback('OPENED FULL-STACK ARCHITECTURE: ALMOS GARMENT TRACKER.');
        return;
      }
      if (head === 'mk' || head === 'secondbranded' || head === 'sneakers') {
        const idx = Math.max(0, fullstackList.findIndex((p) => p.id === 'mk-secondbranded'));
        setSection('projects');
        setProjectTab('fullstack');
        setProjectIndex(idx);
        setCliFeedback('OPENED FULL-STACK ARCHITECTURE: MK SECONDBRANDED.');
        return;
      }
      if (head === 'mlb' || head === 'icon') {
        const idx = Math.max(0, fullstackList.findIndex((p) => p.id === 'mlb-icon-bali'));
        setSection('projects');
        setProjectTab('fullstack');
        setProjectIndex(idx);
        setCliFeedback('OPENED FULL-STACK ARCHITECTURE: MLB ICON BALI.');
        return;
      }
      if (head === 'pandora' || head === 'rafting' || head === 'ayung') {
        const idx = Math.max(0, fullstackList.findIndex((p) => p.id === 'pandora-bali-rafting'));
        setSection('projects');
        setProjectTab('fullstack');
        setProjectIndex(idx);
        setCliFeedback('OPENED FULL-STACK ARCHITECTURE: PANDORA BALI RAFTING.');
        return;
      }
      if (head === 'bimbel' || head === 'ukom' || head === 'satwikha' || head === 'ayu') {
        const idx = Math.max(0, fullstackList.findIndex((p) => p.id === 'bimbel-ayu-satwikha'));
        setSection('projects');
        setProjectTab('fullstack');
        setProjectIndex(idx);
        setCliFeedback('OPENED FULL-STACK ARCHITECTURE: BIMBEL AYU SATWIKHA.');
        return;
      }
      if (head === 'dental' || head === 'bfd' || head === 'gigi') {
        const idx = Math.max(0, fullstackList.findIndex((p) => p.id === 'bali-fine-dental'));
        setSection('projects');
        setProjectTab('fullstack');
        setProjectIndex(idx);
        setCliFeedback('OPENED FULL-STACK ARCHITECTURE: BALI FINE DENTAL.');
        return;
      }
      if (head === 'ukomcbt' || head === 'cbt' || head === 'lynk' || head === 'tryout') {
        const idx = Math.max(0, fullstackList.findIndex((p) => p.id === 'ukom-cbt-ayu-satwikha'));
        setSection('projects');
        setProjectTab('fullstack');
        setProjectIndex(idx);
        setCliFeedback('OPENED FULL-STACK ARCHITECTURE: UKOM CBT · REAL-TIME & LYNK.ID.');
        return;
      }
      if (head === 'bimbelid' || head === 'satwikhaid') {
        const idx = Math.max(0, fullstackList.findIndex((p) => p.id === 'bimbel-ayu-satwikha-id'));
        setSection('projects');
        setProjectTab('fullstack');
        setProjectIndex(idx);
        setCliFeedback('OPENED FULL-STACK ARCHITECTURE: BIMBEL AYU SATWIKHA .ID.');
        return;
      }
      if (head === 'eventbali' || head === 'event' || head === 'beh' || head === 'balievent') {
        const idx = Math.max(0, fullstackList.findIndex((p) => p.id === 'bali-event-hub'));
        setSection('projects');
        setProjectTab('fullstack');
        setProjectIndex(idx);
        setCliFeedback('OPENED FULL-STACK ARCHITECTURE: BALI EVENT HUB.');
        return;
      }
      if (head === 'hikers' || head === 'hike' || head === 'gunung' || head === 'mendaki') {
        const idx = Math.max(0, fullstackList.findIndex((p) => p.id === 'hikers-bali'));
        setSection('projects');
        setProjectTab('fullstack');
        setProjectIndex(idx);
        setCliFeedback('OPENED FULL-STACK ARCHITECTURE: HIKERS · SOCIAL & LIVE TRACKING.');
        return;
      }
      if (head === 'partarobot' || head === 'robot' || head === 'bionik' || head === 'bedah') {
        const idx = Math.max(0, fullstackList.findIndex((p) => p.id === 'parta-medical-robotics'));
        setSection('projects');
        setProjectTab('fullstack');
        setProjectIndex(idx);
        setCliFeedback('OPENED PLATFORM ARCHITECTURE: PARTA · MEDICAL ROBOTICS & AI.');
        return;
      }
      if (head === 'gallery' || head === 'galeri' || head === 'foto' || head === 'video' || head === '3') {
        setSection('gallery');
        setGalleryTab('gallery');
        setCliFeedback(`OPENED MEDIA GALLERY (${portfolio.gallery.length} ITEMS).`);
        return;
      }
      if (head === 'news' || head === 'berita' || head === 'press' || head === 'tempo') {
        setSection('gallery');
        setGalleryTab('news');
        setCliFeedback('OPENED INTERNATIONAL & NATIONAL PRESS COVERAGE.');
        return;
      }
      if (head === 'admin') {
        navigateTo('/admin');
        setCliFeedback('NAVIGATED TO /ADMIN DASHBOARD.');
        return;
      }
      if (head === 'open' && arg) {
        const idx = parseInt(arg, 10) - 1;
        if (!Number.isNaN(idx) && idx >= 0 && idx < portfolio.projects.length) {
          const targetProj = portfolio.projects[idx];
          const isFs = targetProj.projectType === 'fullstack';
          const list = isFs ? fullstackList : researchList;
          const tabIdx = Math.max(0, list.findIndex((p) => p.id === targetProj.id));
          setSection('projects');
          setProjectTab(isFs ? 'fullstack' : 'research');
          setProjectIndex(tabIdx);
          setCliFeedback(
            `OPENED PROJECT ${targetProj.index}: ${targetProj.title}.`
          );
        } else {
          setCliFeedback(
            `PROJECT INDEX "${arg}" OUT OF RANGE (1-${portfolio.projects.length}).`
          );
        }
        return;
      }
      if (head === 'skills' || head === 'stack' || head === '4') {
        setSection('skills');
        setCliFeedback('DISPLAYING TECHNICAL CAPABILITY MATRIX.');
        return;
      }
      if (
        head === 'experience' ||
        head === 'awards' ||
        head === 'prestasi' ||
        head === 'resume' ||
        head === 'cv' ||
        head === '5'
      ) {
        setSection('experience');
        setCliFeedback('LOADED INTERNATIONAL & NATIONAL AWARDS + RESUME.');
        return;
      }
      if (head === 'config' || head === 'settings' || head === '6') {
        setSection('config');
        setCliFeedback('OPENED CRT DISPLAY PREFERENCES.');
        return;
      }
      if (head === 'contact' || head === 'mail' || head === 'hire') {
        setShowContact(true);
        setCliFeedback(`CONTACT CHANNEL READY: ${profile.email}`);
        return;
      }
      if (head === 'theme' || head === 'color') {
        if (arg && THEME_ORDER.includes(arg as CrtTheme)) {
          setTheme(arg as CrtTheme);
          setCliFeedback(`PHOSPHOR THEME SWITCHED TO ${arg.toUpperCase()}.`);
        } else {
          cycleTheme();
          setCliFeedback('CYCLED CRT PHOSPHOR COLOR.');
        }
        return;
      }
      if (head === 'lang') {
        if (arg === 'id' || arg === 'en') {
          setLang(arg);
          setCliFeedback(`LANGUAGE SET TO ${arg.toUpperCase()}.`);
        } else {
          setLang((prev) => (prev === 'en' ? 'id' : 'en'));
          setCliFeedback('TOGGLED INTERFACE LANGUAGE.');
        }
        return;
      }
      if (head === 'clear' || head === 'reset') {
        setShowShortcuts(false);
        setShowContact(false);
        setSection('portrait');
        setCliFeedback('TERMINAL BUFFER CLEARED.');
        return;
      }

      setCliFeedback(`UNKNOWN COMMAND "${raw.trim()}". TYPE "help" FOR AVAILABLE COMMANDS.`);
    },
    [
      cycleTheme,
      navigateTo,
      portfolio.gallery.length,
      portfolio.projects,
      portraitMode,
      profile.email,
      profile.name,
    ]
  );

  // Global Keyboard Navigation (skipped when on /admin or typing inside inputs/textareas)
  useEffect(() => {
    if (adminRoute) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (e.key === 'Escape') {
        if (activePdfProject) setActivePdfProject(null);
        else if (activeGalleryItem) setActiveGalleryItem(null);
        else if (showShortcuts) setShowShortcuts(false);
        else if (showContact) setShowContact(false);
        else if (isTyping) target?.blur();
        return;
      }

      if (isTyping) return;

      if (e.key >= '1' && e.key <= '6') {
        const idx = parseInt(e.key, 10) - 1;
        setSection(NAV_ITEMS[idx].id);
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const curr = NAV_ITEMS.findIndex((n) => n.id === section);
        setSection(NAV_ITEMS[(curr + 1) % NAV_ITEMS.length].id);
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        const curr = NAV_ITEMS.findIndex((n) => n.id === section);
        setSection(NAV_ITEMS[(curr - 1 + NAV_ITEMS.length) % NAV_ITEMS.length].id);
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower === 'c') {
        cycleTheme();
      } else if (lower === 'b') {
        setSection('portrait');
        cyclePortraitMode();
      } else if (lower === 'u') {
        setSection('portrait');
      } else if (lower === 'p') {
        setSection('projects');
      } else if (lower === 'g') {
        setSection('gallery');
      } else if (lower === 'r') {
        setSection('experience');
      } else if (lower === 'm') {
        setShowContact(true);
      } else if (lower === 'f') {
        setFullscreen((prev) => !prev);
      } else if (e.key === '?') {
        setShowShortcuts((prev) => !prev);
      } else if (e.key === '/') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeGalleryItem,
    activePdfProject,
    adminRoute,
    cyclePortraitMode,
    cycleTheme,
    section,
    showContact,
    showShortcuts,
  ]);

  if (adminRoute) {
    return (
      <AdminDashboard
        portfolio={portfolio}
        onPortfolioSaved={(next) => setPortfolio(next)}
        onNavigateHome={() => navigateTo('/')}
      />
    );
  }

  const activeNav = NAV_ITEMS.find((n) => n.id === section) ?? NAV_ITEMS[0];

  const handleOpenCvPdf = () => {
    if (!profile.cvPdfUrl) return;
    setActivePdfProject({
      id: 'curriculum-vitae',
      index: 'CV',
      title: `CURRICULUM VITAE — ${profile.name}`,
      year: profile.cvUpdatedAt || 'RESUME',
      category: 'CV / RESUME',
      role: lang === 'id' ? profile.roleId : profile.roleEn,
      awardId: 'DOKUMEN CURRICULUM VITAE RESMI',
      awardEn: 'OFFICIAL CURRICULUM VITAE',
      summaryEn: '',
      summaryId: '',
      impactEn: '',
      impactId: '',
      stack: [],
      asciiDiagram: [],
      pdfUrl: profile.cvPdfUrl,
    });
  };

  return (
    <div
      data-crt-theme={theme}
      className={`min-h-screen w-full font-crt transition-colors duration-200 flex items-center justify-center ${
        fullscreen ? 'p-0 bg-[#070401]' : 'p-2 sm:p-5 lg:p-8 bg-[#e4e0d8]'
      }`}
    >
      {/* Desktop Browser / Terminal Window Chrome */}
      <div
        className={`w-full flex flex-col overflow-hidden bg-[#17191d] shadow-[0_28px_70px_rgba(0,0,0,0.34)] border border-black/30 transition-all duration-200 ${
          fullscreen
            ? 'min-h-screen max-w-none rounded-none'
            : 'max-w-[1220px] rounded-xl'
        }`}
      >
        {/* Minimal Window Titlebar matching reference */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#1e2126] border-b border-white/5 select-none">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
          </div>

          <div className="hidden sm:flex items-center justify-center px-10 py-1 rounded bg-black/30 text-[11px] tracking-widest text-zinc-400">
            {profile.domain.toLowerCase()} — tty0
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'en' ? 'id' : 'en'))}
              className="px-2 py-0.5 text-[10px] tracking-wider text-zinc-300 hover:text-white border border-white/15 rounded cursor-pointer whitespace-nowrap"
            >
              {lang.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={() => setFullscreen((f) => !f)}
              aria-label={fullscreen ? 'Exit fullscreen frame' : 'Fullscreen frame'}
              className="p-1 text-zinc-400 hover:text-white cursor-pointer"
            >
              {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* CRT Phosphor Screen */}
        <div
          className={`relative flex-1 bg-[var(--crt-bg)] text-[var(--crt-primary)] p-3 sm:p-7 lg:p-9 flex flex-col justify-between gap-4 overflow-hidden ${
            scanlines ? 'crt-scanlines' : ''
          } crt-vignette`}
        >
          {/* 1. TOP TERMINAL STATUS HEADER */}
          <header className="relative z-10 flex items-center justify-between gap-2 sm:gap-4 text-[11px] sm:text-[13px] tracking-wider sm:tracking-widest crt-text-glow">
            <button
              type="button"
              onClick={() => setSection('portrait')}
              className="min-w-0 flex-1 text-left hover:text-[var(--crt-bright)] transition-colors truncate cursor-pointer"
            >
              ↗ {profile.handle}
            </button>
            <button
              type="button"
              onClick={() => setShowContact(true)}
              className="text-right hover:text-[var(--crt-bright)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {profile.domain} ↗
            </button>
          </header>

          {/* 2. EMBLEM + INVERTED AMBER HERO BANNER (Signature of Reference) */}
          <section className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6">
            <div className="pl-1 sm:pl-2">
              <PixelEmblem />
            </div>

            <div className="flex-1 min-w-0 w-full bg-[var(--crt-primary)] text-[var(--crt-invert-text)] px-3.5 py-2.5 crt-box-glow">
              <div className="text-xs sm:text-[13px] font-bold tracking-wider break-words leading-snug">
                {lang === 'id' ? profile.bannerTitleId : profile.bannerTitleEn}
              </div>
              <p className="text-[11px] sm:text-xs font-medium leading-snug tracking-wide mt-1 break-words">
                {lang === 'id' ? profile.bannerBodyId : profile.bannerBodyEn}
              </p>
            </div>
          </section>

          {/* 3. MAIN 2-COLUMN CRT WORKSPACE */}
          <main className="relative z-10 flex-1 min-w-0 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 border-t border-dotted border-[var(--crt-muted)] pt-4">
            {/* LEFT COLUMN: MAIN VIEWPORT (Portrait Binary / Projects / Stack / Exp / Config) */}
            <div className="lg:col-span-7 min-w-0 flex flex-col min-h-[300px] sm:min-h-[390px]">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px] tracking-wider sm:tracking-widest text-[var(--crt-bright)] crt-text-glow mb-2.5">
                <span className="min-w-0 break-words">
                  MODULE 0{activeNav.num}: {lang === 'id' ? activeNav.labelId : activeNav.labelEn}
                </span>
                <span className="hidden sm:inline text-[var(--crt-muted)] select-none">
                  ·······························
                </span>
                <span className="text-[var(--crt-dim)] shrink-0">{profile.location}</span>
              </div>

              <div className="flex-1 min-w-0 flex flex-col">
                {section === 'portrait' && (
                  <BinaryPortraitCanvas
                    photoUrl={profile.photoUrl}
                    mode={portraitMode}
                    onModeChange={setPortraitMode}
                    theme={theme}
                    density={density}
                    shimmer={shimmer}
                    contrast={contrast}
                    lang={lang}
                    bioQuote={lang === 'id' ? profile.bioQuoteId : profile.bioQuoteEn}
                  />
                )}
                {section === 'projects' && (
                  <ProjectsView
                    lang={lang}
                    projects={portfolio.projects}
                    projectTab={projectTab}
                    onProjectTabChange={setProjectTab}
                    selectedIndex={projectIndex}
                    onSelectIndex={setProjectIndex}
                    onOpenPdf={(proj) => setActivePdfProject(proj)}
                  />
                )}
                {section === 'gallery' && (
                  <GalleryNewsView
                    lang={lang}
                    tab={galleryTab}
                    onTabChange={setGalleryTab}
                    items={portfolio.gallery}
                    pressItems={portfolio.press}
                    onSelectPhoto={(item) => setActiveGalleryItem(item)}
                  />
                )}
                {section === 'skills' && <SkillsView lang={lang} skillGroups={portfolio.skills} />}
                {section === 'experience' && (
                  <ExperienceView
                    lang={lang}
                    profile={profile}
                    experiences={portfolio.experiences}
                    onOpenCvPdf={handleOpenCvPdf}
                  />
                )}
                {section === 'config' && (
                  <ConfigView
                    theme={theme}
                    onThemeChange={setTheme}
                    portraitMode={portraitMode}
                    onPortraitModeChange={setPortraitMode}
                    density={density}
                    onDensityChange={setDensity}
                    scanlines={scanlines}
                    onScanlinesChange={setScanlines}
                    shimmer={shimmer}
                    onShimmerChange={setShimmer}
                    contrast={contrast}
                    onContrastChange={setContrast}
                    lang={lang}
                    onLangChange={setLang}
                    onResetDisplay={() => {
                      setTheme('amber');
                      setPortraitMode('binary');
                      setDensity('high');
                      setScanlines(true);
                      setShimmer(true);
                      setContrast(1.25);
                    }}
                  />
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: NAVIGATION, KEYBOARD SHORTCUTS & ACTION STACK */}
            <aside className="lg:col-span-5 min-w-0 flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-dotted border-[var(--crt-muted)] pt-4 lg:pt-0 lg:pl-6">
              <div className="space-y-3 min-w-0">
                <div className="space-y-1">
                  <div className="text-[11px] tracking-wider sm:tracking-widest text-[var(--crt-dim)] break-words leading-snug">
                    {profile.name} · YIC GOLD · NASFIA #1 · OPSI #3
                  </div>
                  <div className="text-xs sm:text-[13px] font-semibold tracking-wider text-[var(--crt-bright)] crt-text-glow border-b border-dotted border-[var(--crt-muted)] pb-2">
                    {lang === 'id' ? 'MENU UTAMA / 6 MODUL' : 'PORTFOLIO / 6 MODULES'}
                  </div>
                </div>

                {/* Numbered Terminal Menu */}
                <nav aria-label="Terminal Sections" className="space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const active = section === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSection(item.id)}
                        className={`w-full text-left px-2.5 py-2 sm:py-1.5 text-xs sm:text-[13px] tracking-wider transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                          active
                            ? 'bg-[var(--crt-primary)] text-[var(--crt-invert-text)] font-bold crt-box-glow'
                            : 'text-[var(--crt-primary)] hover:bg-[var(--crt-surface)] hover:text-[var(--crt-bright)]'
                        }`}
                      >
                        <span className="min-w-0 truncate">
                          {active ? '>' : ' '} {item.num} {lang === 'id' ? item.labelId : item.labelEn}
                        </span>
                        {active && <span className="text-[10px] shrink-0">ACTIVE</span>}
                      </button>
                    );
                  })}
                </nav>

                {/* Keyboard Instruction */}
                <div className="text-[11px] leading-relaxed tracking-wider text-[var(--crt-dim)] pt-1">
                  <div>KEYBOARD READY</div>
                  <div>↑↓ SELECT · 1-6 JUMP · / CLI</div>
                </div>

                {/* Quick Utility Keybinds */}
                <div className="space-y-1.5 pt-1.5 text-xs tracking-wider border-t border-dotted border-[var(--crt-muted)]">
                  <button
                    type="button"
                    onClick={() => setSection('portrait')}
                    className="w-full flex items-center justify-between gap-2 py-1 sm:py-0.5 text-[var(--crt-primary)] hover:text-[var(--crt-bright)] cursor-pointer text-left"
                  >
                    <span className="min-w-0 truncate">{lang === 'id' ? 'LIHAT PROFIL [U]' : 'READ PROFILE [U]'}</span>
                    <span className="shrink-0">↵</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowShortcuts(true)}
                    className="w-full flex items-center justify-between gap-2 py-1 sm:py-0.5 text-[var(--crt-primary)] hover:text-[var(--crt-bright)] cursor-pointer text-left"
                  >
                    <span className="min-w-0 truncate">{lang === 'id' ? 'SEMUA PINTASAN [?]' : 'ALL SHORTCUTS [?]'}</span>
                    <span className="shrink-0">↵</span>
                  </button>
                  <button
                    type="button"
                    onClick={cycleTheme}
                    className="w-full flex items-center justify-between gap-2 py-1 sm:py-0.5 text-[var(--crt-primary)] hover:text-[var(--crt-bright)] cursor-pointer text-left"
                  >
                    <span className="min-w-0 truncate">COLOR: {theme.toUpperCase()} [C]</span>
                    <span className="shrink-0">↻</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSection('portrait');
                      cyclePortraitMode();
                    }}
                    className="w-full flex items-center justify-between gap-2 py-1 sm:py-0.5 text-[var(--crt-primary)] hover:text-[var(--crt-bright)] cursor-pointer text-left"
                  >
                    <span className="min-w-0 truncate">PORTRAIT: {portraitMode.toUpperCase()} [B]</span>
                    <span className="shrink-0">↻</span>
                  </button>
                </div>
              </div>

              {/* Bottom-Right Framed Action Block matching reference */}
              <div className="border border-[var(--crt-primary)] bg-[var(--crt-surface)]/40 divide-y divide-[var(--crt-muted)] text-xs tracking-wider">
                <button
                  type="button"
                  onClick={() => {
                    setSection('gallery');
                    setGalleryTab('news');
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 sm:py-1.5 hover:bg-[var(--crt-primary)] hover:text-[var(--crt-invert-text)] transition-colors cursor-pointer text-left"
                >
                  <span className="min-w-0 truncate">{lang === 'id' ? 'GALERI & BERITA' : 'GALLERY & PRESS'}</span>
                  <span className="shrink-0">[G]</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSection('experience')}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 sm:py-1.5 hover:bg-[var(--crt-primary)] hover:text-[var(--crt-invert-text)] transition-colors cursor-pointer text-left"
                >
                  <span className="min-w-0 truncate">{lang === 'id' ? 'PRESTASI / CV' : 'AWARDS / CV'}</span>
                  <span className="shrink-0">[R]</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowContact(true)}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 sm:py-1.5 bg-[var(--crt-primary)] text-[var(--crt-invert-text)] font-bold hover:bg-[var(--crt-bright)] transition-colors cursor-pointer text-left"
                >
                  <span className="min-w-0 truncate">{lang === 'id' ? 'HUBUNGI SAYA' : 'CONTACT ME'}</span>
                  <span className="shrink-0">[M]</span>
                </button>
              </div>
            </aside>
          </main>

          {/* 4. BOTTOM INTERACTIVE CLI PROMPT ("YOU >") */}
          <footer className="relative z-10 border-t border-dotted border-[var(--crt-muted)] pt-3 space-y-1.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeCommand(cliInput);
              }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            >
              <div
                onClick={() => inputRef.current?.focus()}
                className="flex-1 min-w-0 flex items-center gap-2 bg-[var(--crt-surface)]/55 border border-[var(--crt-muted)] focus-within:border-[var(--crt-primary)] px-3 py-1.5 cursor-text"
              >
                <span className="text-xs font-bold tracking-wider text-[var(--crt-bright)] whitespace-nowrap shrink-0">
                  YOU &gt;
                </span>
                <span className="w-2 h-3.5 bg-[var(--crt-primary)] animate-crt-blink shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={cliInput}
                  onChange={(e) => setCliInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp' && cliHistory.length > 0) {
                      e.preventDefault();
                      const nextIdx = Math.min(cliHistory.length - 1, historyCursor + 1);
                      setHistoryCursor(nextIdx);
                      setCliInput(cliHistory[nextIdx]);
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      if (historyCursor <= 0) {
                        setHistoryCursor(-1);
                        setCliInput('');
                      } else {
                        const nextIdx = historyCursor - 1;
                        setHistoryCursor(nextIdx);
                        setCliInput(cliHistory[nextIdx]);
                      }
                    }
                  }}
                  placeholder={
                    lang === 'id'
                      ? 'ketik perintah: binary, ascii, projects, theme green, help...'
                      : 'type command: binary, ascii, projects, theme green, help...'
                  }
                  aria-label="Terminal command input"
                  className="min-w-0 w-full bg-transparent text-xs text-[var(--crt-bright)] placeholder:text-[var(--crt-dim)]/75 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2 sm:py-1.5 bg-[var(--crt-primary)] text-[var(--crt-invert-text)] text-xs font-bold tracking-wider hover:bg-[var(--crt-bright)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                SEND ↵
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-wider text-[var(--crt-dim)]">
              <span className="min-w-0 break-words">↳ {cliFeedback}</span>
              <span className="hidden sm:inline shrink-0">
                {profile.email} · {profile.github}
              </span>
            </div>
          </footer>

          {/* CRT Overlays */}
          {showShortcuts && (
            <ShortcutsOverlay lang={lang} onClose={() => setShowShortcuts(false)} />
          )}
          {showContact && (
            <ContactOverlay
              lang={lang}
              profile={profile}
              onClose={() => setShowContact(false)}
            />
          )}
          {activePdfProject && (
            <CrtPdfViewer
              lang={lang}
              project={activePdfProject}
              onClose={() => setActivePdfProject(null)}
            />
          )}
          {activeGalleryItem && (
            <PhotoLightboxOverlay
              lang={lang}
              item={activeGalleryItem}
              onClose={() => setActiveGalleryItem(null)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
