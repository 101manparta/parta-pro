import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, FileText, Play, RotateCcw, X } from 'lucide-react';
import { SHORTCUTS_LIST } from '../data/portfolioData';
import {
  CrtTheme,
  ExperienceItem,
  GalleryItem,
  Language,
  PortraitMode,
  PressItem,
  ProfileData,
  ProjectItem,
  SkillGroup,
} from '../types/portfolio';

/* -------------------------------------------------------------------------- */
/* 1. SELECTED WORKS VIEW                                                     */
/* -------------------------------------------------------------------------- */

interface ProjectsViewProps {
  lang: Language;
  projects: ProjectItem[];
  projectTab: 'research' | 'fullstack';
  onProjectTabChange: (tab: 'research' | 'fullstack') => void;
  selectedIndex: number;
  onSelectIndex: (idx: number) => void;
  onOpenPdf: (project: ProjectItem) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  lang,
  projects,
  projectTab,
  onProjectTabChange,
  selectedIndex,
  onSelectIndex,
  onOpenPdf,
}) => {
  const researchProjects = projects.filter((p) => p.projectType !== 'fullstack');
  const fullstackProjects = projects.filter((p) => p.projectType === 'fullstack');
  const visibleProjects = projectTab === 'fullstack' ? fullstackProjects : researchProjects;

  const safeIndex = Math.min(selectedIndex, Math.max(0, visibleProjects.length - 1));
  const activeProject: ProjectItem | undefined = visibleProjects[safeIndex];
  const awardText = activeProject
    ? lang === 'id'
      ? activeProject.awardId
      : activeProject.awardEn
    : undefined;

  return (
    <div className="flex flex-col h-full gap-3">
      {/* Top Sub-tabs: Research vs Full-Stack Web */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-widest border-b border-dotted border-[var(--crt-muted)] pb-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              onProjectTabChange('research');
              onSelectIndex(0);
            }}
            className={`px-2.5 py-1 border transition-colors cursor-pointer whitespace-nowrap ${
              projectTab === 'research'
                ? 'bg-[var(--crt-primary)] text-[var(--crt-invert-text)] border-[var(--crt-primary)] font-bold'
                : 'border-[var(--crt-muted)] text-[var(--crt-dim)] hover:border-[var(--crt-primary)] hover:text-[var(--crt-primary)]'
            }`}
          >
            {lang === 'id'
              ? `RISET & IOT (${researchProjects.length})`
              : `RESEARCH & IOT (${researchProjects.length})`}
          </button>
          <button
            type="button"
            onClick={() => {
              onProjectTabChange('fullstack');
              onSelectIndex(0);
            }}
            className={`px-2.5 py-1 border transition-colors cursor-pointer whitespace-nowrap ${
              projectTab === 'fullstack'
                ? 'bg-[var(--crt-primary)] text-[var(--crt-invert-text)] border-[var(--crt-primary)] font-bold'
                : 'border-[var(--crt-muted)] text-[var(--crt-dim)] hover:border-[var(--crt-primary)] hover:text-[var(--crt-primary)]'
            }`}
          >
            {lang === 'id'
              ? `FULL-STACK & BACKEND (${fullstackProjects.length})`
              : `FULL-STACK & BACKEND (${fullstackProjects.length})`}
          </button>
        </div>

        <span className="text-[10px] text-[var(--crt-dim)]">
          {projectTab === 'fullstack'
            ? lang === 'id'
              ? 'ARSITEKTUR · DB · CACHE · SECURITY'
              : 'ARCHITECTURE · DB · CACHE · SECURITY'
            : `${visibleProjects.length} ENTRIES`}
        </span>
      </div>

      {!activeProject ? (
        <div className="flex items-center justify-center flex-1 border border-[var(--crt-muted)] p-6 text-xs text-[var(--crt-dim)]">
          {lang === 'id' ? 'BELUM ADA PROYEK PADA KATEGORI INI.' : 'NO PROJECTS IN THIS CATEGORY YET.'}
        </div>
      ) : (
        <>
          {/* Horizontal selector row */}
          <div
            className={`grid grid-cols-2 gap-1.5 ${
              visibleProjects.length >= 5 ? 'sm:grid-cols-3 lg:grid-cols-5' : 'sm:grid-cols-4'
            }`}
          >
            {visibleProjects.map((proj, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  className={`text-left px-2.5 py-2 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--crt-primary)] text-[var(--crt-invert-text)] border-[var(--crt-primary)] font-bold'
                      : 'border-[var(--crt-muted)] text-[var(--crt-primary)] hover:border-[var(--crt-primary)]'
                  }`}
                >
                  <div className="text-[10px] opacity-80">
                    {proj.index} · {proj.year}
                  </div>
                  <div className="text-xs truncate mt-0.5">{proj.title}</div>
                </button>
              );
            })}
          </div>

          {/* Active Project Architecture & Case Study */}
          <div className="flex-1 flex flex-col justify-between gap-2.5 border border-[var(--crt-muted)] p-3.5 bg-[var(--crt-surface)]/45 overflow-y-auto crt-scroll">
            <div className="space-y-2.5">
              {awardText && (
                <div className="bg-[var(--crt-primary)] text-[var(--crt-invert-text)] px-2.5 py-1 text-[11px] font-bold tracking-wider">
                  ★ {awardText}
                </div>
              )}

              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-sm sm:text-base font-bold tracking-wide text-[var(--crt-bright)] crt-text-glow">
                  {activeProject.index}. {activeProject.title}
                </h2>
                <span className="text-[11px] text-[var(--crt-dim)]">
                  {activeProject.category} · {activeProject.role}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-[var(--crt-primary)]">
                {lang === 'id' ? activeProject.summaryId : activeProject.summaryEn}
              </p>

              {/* Full-Stack Engineering Dossier (Backend, DB, Cache, Logic, Security) */}
              {activeProject.engineeringSpec && (
                <div className="border border-[var(--crt-muted)] bg-[var(--crt-bg)]/85 p-2.5 space-y-1.5 text-[11px]">
                  <div className="text-[10px] font-bold tracking-widest text-[var(--crt-bright)] border-b border-dotted border-[var(--crt-muted)] pb-1">
                    {lang === 'id'
                      ? 'SPESIFIKASI TEKNIS: BACKEND, DATABASE, CACHE, LOGIC & SECURITY'
                      : 'SYSTEM SPEC: BACKEND, DATABASE, CACHE, LOGIC & SECURITY'}
                  </div>
                  <div className="grid grid-cols-1 gap-1 leading-snug">
                    <div>
                      <span className="font-bold text-[var(--crt-bright)]">[BACKEND] </span>
                      <span className="text-[var(--crt-primary)]">{activeProject.engineeringSpec.backend}</span>
                    </div>
                    <div>
                      <span className="font-bold text-[var(--crt-bright)]">[DATABASE] </span>
                      <span className="text-[var(--crt-primary)]">{activeProject.engineeringSpec.database}</span>
                    </div>
                    <div>
                      <span className="font-bold text-[var(--crt-bright)]">[CACHE &amp; PERF] </span>
                      <span className="text-[var(--crt-primary)]">{activeProject.engineeringSpec.cache}</span>
                    </div>
                    <div>
                      <span className="font-bold text-[var(--crt-bright)]">[LOGIC] </span>
                      <span className="text-[var(--crt-primary)]">{activeProject.engineeringSpec.logic}</span>
                    </div>
                    <div>
                      <span className="font-bold text-[var(--crt-bright)]">[SECURITY] </span>
                      <span className="text-[var(--crt-primary)]">{activeProject.engineeringSpec.security}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ASCII System Diagram */}
              <div className="border border-dashed border-[var(--crt-muted)] bg-[var(--crt-bg)]/90 p-2.5 overflow-x-auto">
                <div className="text-[10px] text-[var(--crt-dim)] mb-1 tracking-widest">
                  {activeProject.projectType === 'fullstack'
                    ? 'FULL-STACK DATA & SECURITY FLOW'
                    : 'HARDWARE & SYSTEM FLOW'}
                </div>
                <pre className="text-[10px] sm:text-[11px] leading-snug text-[var(--crt-bright)] whitespace-pre">
                  {activeProject.asciiDiagram.join('\n')}
                </pre>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-dotted border-[var(--crt-muted)]">
              <div className="text-[11px] font-semibold tracking-wider text-[var(--crt-bright)]">
                {lang === 'id' ? 'HASIL & VALIDASI:' : 'VALIDATION:'}{' '}
                <span className="font-normal text-[var(--crt-primary)]">
                  {lang === 'id' ? activeProject.impactId : activeProject.impactEn}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="text-[var(--crt-dim)]">
                  STACK: {activeProject.stack.join(' · ')}
                </div>
                <div className="flex items-center gap-3">
                  {activeProject.pdfUrl && (
                    <button
                      type="button"
                      onClick={() => onOpenPdf(activeProject)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--crt-primary)] text-[var(--crt-invert-text)] font-bold hover:bg-[var(--crt-bright)] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>{lang === 'id' ? 'BACA PAPER (PDF)' : 'READ PAPER (PDF)'}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                  {activeProject.pressUrl && (
                    <a
                      href={activeProject.pressUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--crt-primary)] text-[var(--crt-invert-text)] font-bold hover:bg-[var(--crt-bright)] transition-colors whitespace-nowrap"
                    >
                      <span>{lang === 'id' ? 'BACA BERITA TEMPO' : 'READ PRESS NEWS'}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                  )}
                  {activeProject.repoUrl && (
                    <a
                      href={activeProject.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--crt-primary)] hover:text-[var(--crt-bright)] underline underline-offset-4"
                    >
                      <span>SOURCE</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                  )}
                  {activeProject.liveUrl && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--crt-primary)] text-[var(--crt-invert-text)] font-bold hover:bg-[var(--crt-bright)] transition-colors whitespace-nowrap"
                    >
                      <span>{lang === 'id' ? 'BUKA LIVE WEB' : 'OPEN LIVE WEB'}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. TECH STACK VIEW                                                         */
/* -------------------------------------------------------------------------- */

export const SkillsView: React.FC<{ lang: Language; skillGroups: SkillGroup[] }> = ({
  lang,
  skillGroups,
}) => {
  const renderAsciiBar = (level: number) => {
    const safeLevel = Math.max(0, Math.min(10, Math.round(level)));
    const filled = '█'.repeat(safeLevel);
    const empty = '░'.repeat(10 - safeLevel);
    return `[${filled}${empty}]`;
  };

  return (
    <div className="flex flex-col h-full justify-between gap-3">
      <div className="flex items-center justify-between text-[11px] tracking-widest text-[var(--crt-dim)] border-b border-dotted border-[var(--crt-muted)] pb-2">
        <span>
          {lang === 'id' ? 'MATRIKS KAPABILITAS TEKNIS' : 'TECHNICAL CAPABILITY MATRIX'}
        </span>
        <span>SCALE 01-10</span>
      </div>

      <div className="flex-1 space-y-3.5 overflow-y-auto crt-scroll pr-1">
        {skillGroups.map((grp) => (
          <div key={grp.group} className="space-y-1.5">
            <div className="text-xs font-bold tracking-wider text-[var(--crt-bright)] crt-text-glow">
              {grp.group}
            </div>
            <div className="space-y-1 border-t border-dotted border-[var(--crt-muted)] pt-1.5">
              {grp.items.map((skill) => (
                <div
                  key={skill.name}
                  className="grid grid-cols-12 items-center gap-2 text-xs py-0.5"
                >
                  <span className="col-span-5 sm:col-span-6 truncate text-[var(--crt-primary)]">
                    {skill.name}
                  </span>
                  <span className="col-span-5 sm:col-span-4 text-[var(--crt-bright)] tracking-tighter text-[11px]">
                    {renderAsciiBar(skill.level)}
                  </span>
                  <span className="col-span-2 text-right text-[11px] text-[var(--crt-dim)]">
                    {skill.years}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="text-[11px] text-[var(--crt-dim)] border-t border-dotted border-[var(--crt-muted)] pt-2">
        {lang === 'id'
          ? 'FOKUS UTAMA: ARSITEKTUR PRODUKSI YANG RINGKAS, AMAN, DAN MUDAH DIPELIHARA.'
          : 'CORE PRINCIPLE: SIMPLE, OBSERVABLE ARCHITECTURE BUILT FOR LONG-TERM PRODUCTION.'}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. EXPERIENCE & RESUME VIEW                                                */
/* -------------------------------------------------------------------------- */

export const ExperienceView: React.FC<{
  lang: Language;
  profile: ProfileData;
  experiences: ExperienceItem[];
  onOpenCvPdf?: () => void;
}> = ({ lang, profile, experiences, onOpenCvPdf }) => {
  const [copiedResume, setCopiedResume] = useState(false);

  const handleCopyResume = async () => {
    const text = [
      `${profile.name} — ${lang === 'id' ? profile.roleId : profile.roleEn}`,
      `${profile.location} · ${profile.email} · ${profile.github}`,
      '',
      ...experiences.flatMap((exp) => [
        `${exp.period} | ${exp.role} @ ${exp.company}`,
        ...(lang === 'id' ? exp.highlightsId : exp.highlightsEn).map((h) => `  - ${h}`),
        '',
      ]),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedResume(true);
      setTimeout(() => setCopiedResume(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="flex flex-col h-full justify-between gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-widest text-[var(--crt-dim)] border-b border-dotted border-[var(--crt-muted)] pb-2">
        <span>{lang === 'id' ? 'PRESTASI NASIONAL & RIWAYAT' : 'NATIONAL AWARDS & EXPERIENCE'}</span>
        <div className="flex items-center gap-1.5">
          {profile.cvPdfUrl && onOpenCvPdf && (
            <button
              type="button"
              onClick={onOpenCvPdf}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[var(--crt-primary)] text-[var(--crt-invert-text)] font-bold hover:bg-[var(--crt-bright)] cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-3 h-3" />
              <span>{lang === 'id' ? 'LIHAT CV (PDF)' : 'VIEW CV (PDF)'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyResume}
            className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-[var(--crt-muted)] text-[var(--crt-primary)] hover:border-[var(--crt-primary)] cursor-pointer whitespace-nowrap"
          >
            {copiedResume ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            <span>{copiedResume ? 'COPIED' : 'COPY CV TXT'}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto crt-scroll pr-1">
        {experiences.map((exp, idx) => (
          <div
            key={`${exp.company}-${exp.period}-${idx}`}
            className="border border-[var(--crt-muted)]/80 p-3 bg-[var(--crt-surface)]/35 space-y-1.5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-bold text-[var(--crt-bright)] crt-text-glow">
                {exp.role}
              </span>
              <span className="text-[11px] text-[var(--crt-dim)]">{exp.period}</span>
            </div>
            <div className="text-[11px] text-[var(--crt-dim)]">
              {exp.company} · {exp.location}
            </div>
            <ul className="space-y-1 pt-1 text-xs text-[var(--crt-primary)]">
              {(lang === 'id' ? exp.highlightsId : exp.highlightsEn).map((item, idx) => (
                <li key={idx} className="leading-relaxed">
                  · {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. DISPLAY & PORTFOLIO STUDIO CONFIG VIEW                                  */
/* -------------------------------------------------------------------------- */

interface ConfigViewProps {
  theme: CrtTheme;
  onThemeChange: (t: CrtTheme) => void;
  portraitMode: PortraitMode;
  onPortraitModeChange: (m: PortraitMode) => void;
  density: 'compact' | 'standard' | 'high';
  onDensityChange: (d: 'compact' | 'standard' | 'high') => void;
  scanlines: boolean;
  onScanlinesChange: (v: boolean) => void;
  shimmer: boolean;
  onShimmerChange: (v: boolean) => void;
  contrast: number;
  onContrastChange: (v: number) => void;
  lang: Language;
  onLangChange: (l: Language) => void;
  profile: ProfileData;
  onProfileChange: (p: ProfileData) => void;
  onResetProfile: () => void;
  onOpenAdmin?: () => void;
}

export const ConfigView: React.FC<ConfigViewProps> = ({
  theme,
  onThemeChange,
  portraitMode,
  onPortraitModeChange,
  density,
  onDensityChange,
  scanlines,
  onScanlinesChange,
  shimmer,
  onShimmerChange,
  contrast,
  onContrastChange,
  lang,
  onLangChange,
  profile,
  onProfileChange,
  onResetProfile,
  onOpenAdmin,
}) => {
  const themes: { id: CrtTheme; label: string }[] = [
    { id: 'amber', label: 'AMBER' },
    { id: 'green', label: 'GREEN' },
    { id: 'cyan', label: 'CYAN' },
    { id: 'mono', label: 'PAPER' },
  ];

  const densities: { id: 'compact' | 'standard' | 'high'; label: string }[] = [
    { id: 'compact', label: '64x34' },
    { id: 'standard', label: '82x42' },
    { id: 'high', label: '102x52' },
  ];

  return (
    <div className="flex flex-col h-full justify-between gap-3">
      <div className="flex items-center justify-between text-[11px] tracking-widest text-[var(--crt-dim)] border-b border-dotted border-[var(--crt-muted)] pb-2">
        <span>
          {lang === 'id' ? 'KONFIGURASI CRT & IDENTITAS' : 'CRT DISPLAY & IDENTITY STUDIO'}
        </span>
        <button
          type="button"
          onClick={onResetProfile}
          className="inline-flex items-center gap-1 px-2 py-0.5 border border-[var(--crt-muted)] text-[var(--crt-dim)] hover:text-[var(--crt-primary)] hover:border-[var(--crt-primary)] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>RESET</span>
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto crt-scroll pr-1 text-xs">
        {/* Phosphor Theme + Language */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="text-[11px] text-[var(--crt-dim)]">
              {lang === 'id' ? 'WARNA FOSFOR CRT [C]' : 'PHOSPHOR COLOR [C]'}
            </div>
            <div className="flex flex-wrap gap-1">
              {themes.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onThemeChange(t.id)}
                  className={`px-2 py-1 border text-[11px] cursor-pointer ${
                    theme === t.id
                      ? 'bg-[var(--crt-primary)] text-[var(--crt-invert-text)] border-[var(--crt-primary)] font-bold'
                      : 'border-[var(--crt-muted)] text-[var(--crt-primary)] hover:border-[var(--crt-primary)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] text-[var(--crt-dim)]">
              {lang === 'id' ? 'BAHASA INTERFACE' : 'INTERFACE LANGUAGE'}
            </div>
            <div className="flex gap-1">
              {(['en', 'id'] as Language[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => onLangChange(l)}
                  className={`px-3 py-1 border text-[11px] cursor-pointer ${
                    lang === l
                      ? 'bg-[var(--crt-primary)] text-[var(--crt-invert-text)] border-[var(--crt-primary)] font-bold'
                      : 'border-[var(--crt-muted)] text-[var(--crt-primary)] hover:border-[var(--crt-primary)]'
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Portrait Matrix Settings */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-dotted border-[var(--crt-muted)] pt-2.5">
          <div className="space-y-1.5">
            <div className="text-[11px] text-[var(--crt-dim)]">
              {lang === 'id' ? 'RESOLUSI MATRIKS FOTO' : 'PORTRAIT MATRIX GRID'}
            </div>
            <div className="flex flex-wrap gap-1">
              {densities.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onDensityChange(d.id)}
                  className={`px-2 py-1 border text-[11px] cursor-pointer ${
                    density === d.id
                      ? 'bg-[var(--crt-primary)] text-[var(--crt-invert-text)] border-[var(--crt-primary)] font-bold'
                      : 'border-[var(--crt-muted)] text-[var(--crt-primary)] hover:border-[var(--crt-primary)]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] text-[var(--crt-dim)]">
              {lang === 'id' ? 'EFEK CRT & ANIMASI' : 'CRT OPTICS & SHIMMER'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onScanlinesChange(!scanlines)}
                className={`px-2.5 py-1 border text-[11px] cursor-pointer ${
                  scanlines
                    ? 'bg-[var(--crt-primary)] text-[var(--crt-invert-text)] border-[var(--crt-primary)] font-bold'
                    : 'border-[var(--crt-muted)] text-[var(--crt-dim)]'
                }`}
              >
                SCANLINES: {scanlines ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => onShimmerChange(!shimmer)}
                className={`px-2.5 py-1 border text-[11px] cursor-pointer ${
                  shimmer
                    ? 'bg-[var(--crt-primary)] text-[var(--crt-invert-text)] border-[var(--crt-primary)] font-bold'
                    : 'border-[var(--crt-muted)] text-[var(--crt-dim)]'
                }`}
              >
                BIT SHIMMER: {shimmer ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>

        {/* Contrast & Mode */}
        <div className="border-t border-dotted border-[var(--crt-muted)] pt-2.5">
          <label className="space-y-1 block">
            <div className="flex justify-between text-[11px] text-[var(--crt-dim)]">
              <span>{lang === 'id' ? 'KONTRAS BINER' : 'BINARY CONTRAST'}</span>
              <span>{contrast.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.8"
              max="2.0"
              step="0.05"
              value={contrast}
              onChange={(e) => onContrastChange(parseFloat(e.target.value))}
              className="w-full accent-[var(--crt-primary)] cursor-pointer"
            />
          </label>
        </div>

        {/* Live Profile Identity Editor */}
        <div className="space-y-2 border-t border-dotted border-[var(--crt-muted)] pt-2.5">
          <div className="text-[11px] text-[var(--crt-dim)]">
            {lang === 'id'
              ? 'EDIT IDENTITAS PORTOFOLIO (LANGSUNG TERUPDATE)'
              : 'EDIT PORTFOLIO IDENTITY (LIVE UPDATE)'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={profile.handle}
              onChange={(e) => onProfileChange({ ...profile, handle: e.target.value })}
              placeholder="HEADER HANDLE"
              className="bg-[var(--crt-bg)] border border-[var(--crt-muted)] px-2.5 py-1.5 text-xs text-[var(--crt-primary)] focus:outline-none focus:border-[var(--crt-primary)]"
            />
            <input
              type="text"
              value={profile.domain}
              onChange={(e) => onProfileChange({ ...profile, domain: e.target.value })}
              placeholder="DOMAIN"
              className="bg-[var(--crt-bg)] border border-[var(--crt-muted)] px-2.5 py-1.5 text-xs text-[var(--crt-primary)] focus:outline-none focus:border-[var(--crt-primary)]"
            />
            <input
              type="text"
              value={profile.email}
              onChange={(e) => onProfileChange({ ...profile, email: e.target.value })}
              placeholder="EMAIL"
              className="bg-[var(--crt-bg)] border border-[var(--crt-muted)] px-2.5 py-1.5 text-xs text-[var(--crt-primary)] focus:outline-none focus:border-[var(--crt-primary)]"
            />
            <input
              type="text"
              value={profile.github}
              onChange={(e) => onProfileChange({ ...profile, github: e.target.value })}
              placeholder="GITHUB"
              className="bg-[var(--crt-bg)] border border-[var(--crt-muted)] px-2.5 py-1.5 text-xs text-[var(--crt-primary)] focus:outline-none focus:border-[var(--crt-primary)]"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--crt-dim)] pt-1">
            <div>
              MODE: {portraitMode.toUpperCase()}
              <button
                type="button"
                onClick={() => onPortraitModeChange('binary')}
                className="ml-2 underline hover:text-[var(--crt-primary)] cursor-pointer"
              >
                {lang === 'id' ? 'KEMBALI KE BINER' : 'SWITCH TO BINARY'}
              </button>
            </div>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-2.5 py-1 border border-[var(--crt-primary)] text-[var(--crt-primary)] hover:bg-[var(--crt-primary)] hover:text-[var(--crt-invert-text)] font-bold cursor-pointer"
              >
                {lang === 'id' ? 'BUKA DASHBOARD /ADMIN →' : 'OPEN /ADMIN DASHBOARD →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. OVERLAYS: SHORTCUTS & CONTACT                                           */
/* -------------------------------------------------------------------------- */

export const ShortcutsOverlay: React.FC<{
  lang: Language;
  onClose: () => void;
}> = ({ lang, onClose }) => (
  <div className="absolute inset-0 z-30 bg-[var(--crt-bg)]/95 p-5 sm:p-8 flex flex-col justify-between">
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[var(--crt-primary)] pb-2">
        <span className="text-sm font-bold tracking-widest text-[var(--crt-bright)] crt-text-glow">
          {lang === 'id' ? 'PINTASAN KEYBOARD & PERINTAH CLI' : 'KEYBOARD SHORTCUTS & CLI COMMANDS'}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close shortcuts"
          className="p-1 border border-[var(--crt-muted)] text-[var(--crt-primary)] hover:border-[var(--crt-primary)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
        {SHORTCUTS_LIST.map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between border-b border-dotted border-[var(--crt-muted)] py-1.5"
          >
            <span className="font-bold text-[var(--crt-bright)]">[{item.key}]</span>
            <span className="text-[var(--crt-primary)] text-right">
              {lang === 'id' ? item.descId : item.descEn}
            </span>
          </div>
        ))}
      </div>

      <div className="border border-dashed border-[var(--crt-muted)] p-3 text-xs space-y-1">
        <div className="text-[var(--crt-bright)] font-bold">
          {lang === 'id' ? 'CONTOH PERINTAH DI BARIS "YOU >":' : 'CLI COMMANDS AT "YOU >" PROMPT:'}
        </div>
        <div className="text-[var(--crt-dim)] leading-relaxed">
          whoami · binary · ascii · split · yic · nasfia · opsi · hemoscan · web · aidiagno · voltara · almos · mk · mlb · galeri · berita · projects · skills · awards · contact · admin · theme amber | green | cyan | mono · lang id | en · clear
        </div>
      </div>
    </div>

    <div className="flex justify-end">
      <button
        type="button"
        onClick={onClose}
        className="px-4 py-1.5 bg-[var(--crt-primary)] text-[var(--crt-invert-text)] text-xs font-bold cursor-pointer"
      >
        {lang === 'id' ? 'TUTUP [ESC]' : 'CLOSE [ESC]'}
      </button>
    </div>
  </div>
);

export const ContactOverlay: React.FC<{
  lang: Language;
  profile: ProfileData;
  onClose: () => void;
}> = ({ lang, profile, onClose }) => {
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSent(true);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="absolute inset-0 z-30 bg-[var(--crt-bg)]/95 p-5 sm:p-8 flex flex-col justify-between overflow-y-auto crt-scroll">
      <div className="space-y-4 max-w-2xl w-full mx-auto">
        <div className="flex items-center justify-between border-b border-[var(--crt-primary)] pb-2">
          <span className="text-sm font-bold tracking-widest text-[var(--crt-bright)] crt-text-glow">
            {lang === 'id' ? 'KIRIM PESAN & SALURAN KONTAK' : 'TRANSMIT MESSAGE & DIRECT CHANNELS'}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact"
            className="p-1 border border-[var(--crt-muted)] text-[var(--crt-primary)] hover:border-[var(--crt-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs border border-[var(--crt-muted)] p-3 bg-[var(--crt-surface)]/40">
          <div className="space-y-1 min-w-0">
            <div>EMAIL: {profile.email}</div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[var(--crt-dim)]">
              <a
                href={profile.github.startsWith('http') ? profile.github : `https://${profile.github}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-[var(--crt-bright)] underline underline-offset-4"
              >
                <span>GITHUB</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
              <span>·</span>
              <a
                href={profile.linkedin.startsWith('http') ? profile.linkedin : `https://${profile.linkedin}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-[var(--crt-bright)] underline underline-offset-4"
              >
                <span>LINKEDIN</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--crt-primary)] text-[var(--crt-primary)] hover:bg-[var(--crt-primary)] hover:text-[var(--crt-invert-text)] cursor-pointer"
          >
            {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedEmail ? 'COPIED' : 'COPY EMAIL'}</span>
          </button>
        </div>

        {sent ? (
          <div className="border border-[var(--crt-primary)] bg-[var(--crt-primary)] text-[var(--crt-invert-text)] p-4 space-y-2">
            <div className="font-bold text-sm">
              {lang === 'id' ? 'TRANSMISI TERKIRIM.' : 'TRANSMISSION QUEUED.'}
            </div>
            <p className="text-xs">
              {lang === 'id'
                ? `Terima kasih ${name}. Pesan Anda tercatat untuk ${profile.email}.`
                : `Thank you, ${name}. Your message is formatted for ${profile.email}.`}
            </p>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setMessage('');
              }}
              className="px-3 py-1 border border-[var(--crt-invert-text)] text-xs font-bold cursor-pointer"
            >
              {lang === 'id' ? 'KIRIM PESAN LAIN' : 'NEW MESSAGE'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-2.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === 'id' ? 'NAMA ANDA' : 'YOUR NAME'}
                className="bg-[var(--crt-bg)] border border-[var(--crt-muted)] px-3 py-2 text-[var(--crt-primary)] focus:outline-none focus:border-[var(--crt-primary)]"
              />
              <input
                type="email"
                required
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder={lang === 'id' ? 'EMAIL ANDA' : 'YOUR EMAIL'}
                className="bg-[var(--crt-bg)] border border-[var(--crt-muted)] px-3 py-2 text-[var(--crt-primary)] focus:outline-none focus:border-[var(--crt-primary)]"
              />
            </div>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                lang === 'id'
                  ? 'CERITAKAN PROYEK ATAU KOLABORASI ANDA...'
                  : 'DESCRIBE YOUR PROJECT, ROLE, OR COLLABORATION...'
              }
              className="w-full bg-[var(--crt-bg)] border border-[var(--crt-muted)] px-3 py-2 text-[var(--crt-primary)] focus:outline-none focus:border-[var(--crt-primary)]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 border border-[var(--crt-muted)] text-[var(--crt-dim)] hover:text-[var(--crt-primary)] cursor-pointer"
              >
                {lang === 'id' ? 'BATAL' : 'CANCEL'}
              </button>
              <button
                type="submit"
                className="px-5 py-1.5 bg-[var(--crt-primary)] text-[var(--crt-invert-text)] font-bold cursor-pointer"
              >
                {lang === 'id' ? 'KIRIM ↵' : 'TRANSMIT ↵'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. GALLERY & PRESS COVERAGE VIEW                                           */
/* -------------------------------------------------------------------------- */

interface GalleryNewsViewProps {
  lang: Language;
  tab: 'gallery' | 'news';
  onTabChange: (t: 'gallery' | 'news') => void;
  items: GalleryItem[];
  pressItems: PressItem[];
  onSelectPhoto: (item: GalleryItem) => void;
}

export const GalleryNewsView: React.FC<GalleryNewsViewProps> = ({
  lang,
  tab,
  onTabChange,
  items,
  pressItems,
  onSelectPhoto,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyUrl = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="flex flex-col h-full justify-between gap-3">
      {/* Header + Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-widest border-b border-dotted border-[var(--crt-muted)] pb-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onTabChange('gallery')}
            className={`px-2.5 py-1 border transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'gallery'
                ? 'bg-[var(--crt-primary)] text-[var(--crt-invert-text)] border-[var(--crt-primary)] font-bold'
                : 'border-[var(--crt-muted)] text-[var(--crt-dim)] hover:border-[var(--crt-primary)] hover:text-[var(--crt-primary)]'
            }`}
          >
            {lang === 'id' ? `GALERI MEDIA (${items.length})` : `MEDIA GALLERY (${items.length})`}
          </button>
          <button
            type="button"
            onClick={() => onTabChange('news')}
            className={`px-2.5 py-1 border transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'news'
                ? 'bg-[var(--crt-primary)] text-[var(--crt-invert-text)] border-[var(--crt-primary)] font-bold'
                : 'border-[var(--crt-muted)] text-[var(--crt-dim)] hover:border-[var(--crt-primary)] hover:text-[var(--crt-primary)]'
            }`}
          >
            {lang === 'id' ? `LIPUTAN BERITA (${pressItems.length})` : `PRESS & NEWS (${pressItems.length})`}
          </button>
        </div>

        <span className="text-[10px] text-[var(--crt-dim)]">
          {lang === 'id' ? 'ARSIP DOKUMENTASI RESMI' : 'OFFICIAL ARCHIVE'}
        </span>
      </div>

      {/* Tab Body */}
      {tab === 'gallery' ? (
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto crt-scroll pr-1">
          {items.map((item) => {
            const isVideo = item.mediaType === 'video' || Boolean(item.videoUrl && !item.imageUrl);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPhoto(item)}
                className="group text-left border border-[var(--crt-muted)] hover:border-[var(--crt-primary)] bg-[var(--crt-surface)]/45 p-2.5 flex flex-col justify-between gap-2 transition-colors cursor-pointer"
              >
                <div className="relative w-full aspect-[4/3] bg-[var(--crt-bg)] border border-[var(--crt-muted)]/60 overflow-hidden flex items-center justify-center">
                  {isVideo && item.videoUrl ? (
                    <>
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={lang === 'id' ? item.titleId : item.titleEn}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-200"
                        />
                      ) : (
                        <video
                          src={item.videoUrl}
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                        />
                      )}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/10 transition-colors">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--crt-bg)]/90 border border-[var(--crt-primary)] text-[var(--crt-bright)] text-[11px] font-bold">
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>VIDEO</span>
                        </span>
                      </div>
                    </>
                  ) : (
                    <img
                      src={item.imageUrl}
                      alt={lang === 'id' ? item.titleId : item.titleEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  )}
                  <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-[var(--crt-bg)]/90 border border-[var(--crt-primary)] text-[10px] text-[var(--crt-primary)]">
                    {isVideo
                      ? lang === 'id'
                        ? 'PUTAR ▶'
                        : 'PLAY ▶'
                      : lang === 'id'
                      ? 'PERBESAR ↗'
                      : 'ZOOM ↗'}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <div className="text-[10px] text-[var(--crt-dim)]">{item.date}</div>
                  <div className="text-xs font-bold text-[var(--crt-bright)] line-clamp-1">
                    {lang === 'id' ? item.titleId : item.titleEn}
                  </div>
                  <p className="text-[11px] text-[var(--crt-primary)]/90 line-clamp-2 leading-snug">
                    {lang === 'id' ? item.captionId : item.captionEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 space-y-3 overflow-y-auto crt-scroll pr-1">
          {pressItems.map((article) => (
            <div
              key={article.id}
              className="border border-[var(--crt-muted)] p-3.5 bg-[var(--crt-surface)]/45 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="bg-[var(--crt-primary)] text-[var(--crt-invert-text)] px-2 py-0.5 font-bold">
                  {article.source}
                </span>
                <span className="text-[var(--crt-dim)]">
                  {article.badge} · {article.date}
                </span>
              </div>

              <h3 className="text-xs sm:text-sm font-bold text-[var(--crt-bright)] crt-text-glow leading-snug">
                {lang === 'id' ? article.titleId : article.titleEn}
              </h3>

              <p className="text-xs text-[var(--crt-primary)] leading-relaxed">
                {lang === 'id' ? article.summaryId : article.summaryEn}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-dotted border-[var(--crt-muted)] text-[11px]">
                <span className="text-[var(--crt-dim)] truncate max-w-[260px] sm:max-w-[340px]">
                  {article.url}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(article.id, article.url)}
                    className="inline-flex items-center gap-1 px-2 py-1 border border-[var(--crt-muted)] text-[var(--crt-primary)] hover:border-[var(--crt-primary)] cursor-pointer"
                  >
                    {copiedId === article.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === article.id ? 'COPIED' : 'COPY URL'}</span>
                  </button>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--crt-primary)] text-[var(--crt-invert-text)] font-bold hover:bg-[var(--crt-bright)] transition-colors whitespace-nowrap"
                  >
                    <span>{lang === 'id' ? 'BUKA BERITA' : 'OPEN ARTICLE'}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const PhotoLightboxOverlay: React.FC<{
  lang: Language;
  item: GalleryItem;
  onClose: () => void;
}> = ({ lang, item, onClose }) => {
  const [crtTint, setCrtTint] = useState(false);
  const isVideo = item.mediaType === 'video' || Boolean(item.videoUrl && !item.imageUrl);

  return (
    <div className="absolute inset-0 z-30 bg-[var(--crt-bg)]/98 p-4 sm:p-6 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--crt-primary)] pb-2">
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-bold tracking-wider text-[var(--crt-bright)] crt-text-glow truncate">
            {lang === 'id' ? item.titleId : item.titleEn}
          </div>
          <div className="text-[10px] text-[var(--crt-dim)]">{item.date}</div>
        </div>
        <div className="flex items-center gap-2 shrink-0 text-[11px]">
          <button
            type="button"
            onClick={() => setCrtTint((v) => !v)}
            className={`px-2.5 py-1 border cursor-pointer ${
              crtTint
                ? 'bg-[var(--crt-primary)] text-[var(--crt-invert-text)] border-[var(--crt-primary)] font-bold'
                : 'border-[var(--crt-muted)] text-[var(--crt-primary)] hover:border-[var(--crt-primary)]'
            }`}
          >
            {crtTint ? 'CRT FILTER: ON' : isVideo ? 'ORIGINAL VIDEO' : 'ORIGINAL PHOTO'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 bg-[var(--crt-primary)] text-[var(--crt-invert-text)] font-bold cursor-pointer"
          >
            {lang === 'id' ? 'TUTUP [ESC]' : 'CLOSE [ESC]'}
          </button>
        </div>
      </div>

      <div className="flex-1 border border-[var(--crt-muted)] bg-[#0b0805] p-3 flex items-center justify-center overflow-auto crt-scroll">
        {isVideo && item.videoUrl ? (
          <video
            src={item.videoUrl}
            poster={item.imageUrl || undefined}
            controls
            autoPlay
            playsInline
            className={`max-w-full max-h-full outline-none transition-[filter] duration-200 ${
              crtTint ? 'grayscale contrast-125 sepia hue-rotate-[-15deg] saturate-200' : ''
            }`}
          />
        ) : (
          <img
            src={item.imageUrl}
            alt={lang === 'id' ? item.titleId : item.titleEn}
            referrerPolicy="no-referrer"
            className={`max-w-full max-h-full object-contain transition-[filter] duration-200 ${
              crtTint ? 'grayscale contrast-125 sepia hue-rotate-[-15deg] saturate-200' : ''
            }`}
          />
        )}
      </div>

      <p className="text-xs text-[var(--crt-primary)] leading-relaxed">
        {lang === 'id' ? item.captionId : item.captionEn}
      </p>
    </div>
  );
};



