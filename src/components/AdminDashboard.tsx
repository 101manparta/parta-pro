import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User as FirebaseUser } from 'firebase/auth';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  Video,
} from 'lucide-react';
import { DEFAULT_PORTFOLIO_DATA } from '../data/portfolioData';
import { auth, googleAuthProvider } from '../lib/firebase';
import {
  ADMIN_EMAIL,
  ensureAdminRecord,
  isAuthorizedAdminUser,
  savePortfolioToFirestore,
} from '../lib/portfolioFirestore';
import {
  ExperienceItem,
  GalleryItem,
  PortfolioPayload,
  PressItem,
  ProjectItem,
  SkillGroup,
} from '../types/portfolio';

type AdminTab = 'profile' | 'projects' | 'gallery' | 'skills' | 'experiences';

interface AdminDashboardProps {
  portfolio: PortfolioPayload;
  onPortfolioSaved: (next: PortfolioPayload) => void;
  onNavigateHome: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  portfolio,
  onPortfolioSaved,
  onNavigateHome,
}) => {
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('profile');
  const [draft, setDraft] = useState<PortfolioPayload>(portfolio);
  const [selectedProjectIdx, setSelectedProjectIdx] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!dirty) {
      setDraft(portfolio);
    }
  }, [portfolio, dirty]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAuthUser(null);
        setAuthChecking(false);
        return;
      }
      try {
        const ok = await isAuthorizedAdminUser(user);
        if (!ok) {
          setAuthError(
            `Akun ${user.email || 'ini'} tidak memiliki akses admin. Gunakan akun Google ${ADMIN_EMAIL}.`
          );
          await signOut(auth);
          setAuthUser(null);
        } else {
          await ensureAdminRecord(user);
          setAuthError(null);
          setAuthUser(user);
        }
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Gagal memverifikasi otorisasi admin.');
        setAuthUser(null);
      } finally {
        setAuthChecking(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const showNotice = useCallback((type: 'success' | 'error', text: string) => {
    setStatusNotice({ type, text });
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  }, []);

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const ok = await isAuthorizedAdminUser(cred.user);
      if (!ok) {
        setAuthError(
          `Akun ${cred.user.email || 'ini'} bukan admin terdaftar. Masuk dengan ${ADMIN_EMAIL}.`
        );
        await signOut(auth);
        setAuthUser(null);
        return;
      }
      await ensureAdminRecord(cred.user);
      setAuthUser(cred.user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login Google dibatalkan atau gagal.';
      if (msg.includes('auth/unauthorized-domain')) {
        setAuthError(
          `Domain "${window.location.hostname}" belum diizinkan. Tambahkan domain ini di Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const persistDraft = useCallback(
    async (
      nextPayload: PortfolioPayload,
      successMsg = 'Semua perubahan berhasil disimpan ke database cloud.'
    ) => {
      if (!authUser) return;
      setSaving(true);
      try {
        const saved = await savePortfolioToFirestore(nextPayload, authUser.uid);
        setDraft(saved);
        setDirty(false);
        onPortfolioSaved(saved);
        showNotice('success', successMsg);
      } catch (err) {
        showNotice('error', err instanceof Error ? err.message : 'Gagal menyimpan ke database.');
      } finally {
        setSaving(false);
      }
    },
    [authUser, onPortfolioSaved, showNotice]
  );

  const uploadBinaryFile = useCallback(
    async (
      file: File,
      kind: 'image' | 'video' | 'pdf',
      keyId: string
    ): Promise<string | null> => {
      if (!authUser) return null;
      setUploadingKey(keyId);
      try {
        const token = await authUser.getIdToken();
        const buffer = await file.arrayBuffer();
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/octet-stream',
            'X-Upload-Kind': kind,
            'X-File-Name': file.name,
            Authorization: `Bearer ${token}`,
          },
          body: buffer,
        });
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error(
            'Upload berkas langsung hanya tersedia saat server Node aktif. Pada hosting statis (Cloudflare/Vercel), tempel URL berkas pada kolom URL.'
          );
        }
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          throw new Error(data.error || 'Gagal mengunggah berkas.');
        }
        return data.url;
      } catch (err) {
        showNotice('error', err instanceof Error ? err.message : 'Gagal mengunggah berkas.');
        return null;
      } finally {
        setUploadingKey(null);
      }
    },
    [authUser, showNotice]
  );

  const handleResetDefaults = async () => {
    if (!authUser) return;
    setSaving(true);
    try {
      const saved = await savePortfolioToFirestore(DEFAULT_PORTFOLIO_DATA, authUser.uid);
      setDraft(saved);
      setDirty(false);
      setSelectedProjectIdx(0);
      onPortfolioSaved(saved);
      showNotice('success', 'Data portofolio dikembalikan ke bawaan awal.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Gagal mereset data.');
    } finally {
      setSaving(false);
    }
  };

  const updateDraft = (updater: (prev: PortfolioPayload) => PortfolioPayload) => {
    setDraft((prev) => updater(prev));
    setDirty(true);
  };

  /* ------------------------------------------------------------------------ */
  /* AUTHENTICATION GATE                                                      */
  /* ------------------------------------------------------------------------ */

  if (!authUser) {
    return (
      <div className="min-h-screen bg-[#0c0d10] text-zinc-100 font-crt flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#14161b] border border-zinc-800 rounded-lg p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-wider text-amber-400">
                  ADMIN CONSOLE // /ADMIN
                </h1>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Masuk dengan Google Admin untuk mengelola portofolio
                </p>
              </div>
            </div>
          </div>

          {authError && (
            <div className="p-3 bg-red-500/10 border border-red-500/40 rounded text-xs text-red-300 leading-relaxed">
              {authError}
            </div>
          )}

          {authChecking ? (
            <div className="py-6 text-center text-xs text-zinc-400">
              Memeriksa sesi autentikasi...
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded text-xs text-amber-200 leading-relaxed">
                Akses tulis database cloud hanya diizinkan untuk akun admin terverifikasi ({ADMIN_EMAIL}).
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={authLoading}
                className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs tracking-wider rounded transition-colors cursor-pointer disabled:opacity-50"
              >
                {authLoading ? 'MEMVERIFIKASI AKUN...' : 'MASUK DENGAN GOOGLE (ADMIN)'}
              </button>
            </div>
          )}

          <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-amber-400 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Portofolio</span>
            </button>
            <span className="text-[11px] text-zinc-500">Cloud Database Sync</span>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* DASHBOARD WORKSPACE                                                      */
  /* ------------------------------------------------------------------------ */

  const navTabs: { id: AdminTab; num: string; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', num: '01', label: 'Profil, Foto & CV', icon: <User className="w-4 h-4" /> },
    { id: 'projects', num: '02', label: 'Riset, Full-Stack & PDF', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'gallery', num: '03', label: 'Galeri & Berita', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'skills', num: '04', label: 'Keahlian Teknis', icon: <Cpu className="w-4 h-4" /> },
    { id: 'experiences', num: '05', label: 'Prestasi & Riwayat', icon: <Award className="w-4 h-4" /> },
  ];

  const activeProject: ProjectItem | undefined = draft.projects[selectedProjectIdx];

  return (
    <div className="min-h-screen bg-[#0c0d10] text-zinc-100 font-crt flex flex-col lg:flex-row">
      {/* Left Sidebar */}
      <aside className="w-full lg:w-64 bg-[#121419] border-b lg:border-b-0 lg:border-r border-zinc-800 flex flex-col justify-between shrink-0">
        <div className="p-4 sm:p-5 space-y-5">
          <div className="border-b border-zinc-800 pb-4">
            <div className="text-xs font-bold tracking-widest text-amber-400">
              {draft.profile.domain} // ADMIN
            </div>
            <div className="text-[11px] text-zinc-400 mt-1 truncate">{draft.profile.name}</div>
          </div>

          <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5">
            {navTabs.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded text-xs text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-zinc-950 font-bold'
                      : 'text-zinc-300 hover:bg-zinc-800/80 hover:text-white'
                  }`}
                >
                  {t.icon}
                  <span className="truncate">
                    {t.num} · {t.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-zinc-800 space-y-2 text-xs">
          <button
            type="button"
            onClick={onNavigateHome}
            className="w-full flex items-center justify-between px-3 py-2 rounded border border-zinc-700 text-zinc-200 hover:border-amber-400 hover:text-amber-300 cursor-pointer"
          >
            <span>Lihat Portofolio (/)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            disabled={saving}
            className="w-full flex items-center justify-between px-3 py-2 rounded border border-zinc-800 text-zinc-400 hover:border-red-500/60 hover:text-red-300 cursor-pointer"
          >
            <span>Reset Bawaan</span>
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => void signOut(auth)}
            className="w-full flex items-center justify-between px-3 py-2 rounded text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
          >
            <span>Keluar ({authUser.email?.split('@')[0]})</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 bg-[#121419]/95 backdrop-blur border-b border-zinc-800 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-zinc-400">
              CMS TERMINAL / {navTabs.find((t) => t.id === activeTab)?.label}
            </div>
            <div className="text-xs text-zinc-300 mt-0.5 flex items-center gap-2">
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  dirty ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
              />
              <span>{dirty ? 'Ada perubahan belum disimpan' : 'Tersinkronisasi dengan server'}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            {statusNotice && (
              <div
                className={`px-3 py-1.5 rounded text-xs flex items-center gap-1.5 border max-w-full break-words ${
                  statusNotice.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                    : 'bg-red-500/10 border-red-500/40 text-red-300'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{statusNotice.text}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => persistDraft(draft)}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs rounded transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'MENYIMPAN...' : 'SIMPAN PERUBAHAN'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-6">
          {/* ================================================================ */}
          {/* TAB 1: PROFILE, BINARY PHOTO & CV UPLOAD                         */}
          {/* ================================================================ */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              {/* Upload Cards: Portrait Photo & CV PDF */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Portrait Upload */}
                <div className="bg-[#14161b] border border-zinc-800 rounded-lg p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-amber-400">
                        Foto Profil (Sumber Matriks Biner)
                      </h2>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Foto ini otomatis dikonversi menjadi kode biner (0/1) di menu 01.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-24 h-24 rounded border border-zinc-700 bg-black overflow-hidden shrink-0 flex items-center justify-center">
                      {draft.profile.photoUrl ? (
                        <img
                          src={draft.profile.photoUrl}
                          alt="Preview Foto Profil"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-8 h-8 text-zinc-600" />
                      )}
                    </div>
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="text-[11px] text-zinc-400 truncate">
                        Path: {draft.profile.photoUrl || '—'}
                      </div>
                      <label className="inline-flex items-center gap-2 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 rounded text-xs text-zinc-100 cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-amber-400" />
                        <span>
                          {uploadingKey === 'profile-photo'
                            ? 'Mengunggah...'
                            : 'Upload Foto Baru (PNG/JPG/WEBP)'}
                        </span>
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            const url = await uploadBinaryFile(file, 'image', 'profile-photo');
                            if (url) {
                              const next: PortfolioPayload = {
                                ...draft,
                                profile: { ...draft.profile, photoUrl: url },
                              };
                              await persistDraft(next, 'Foto profil berhasil diunggah & disimpan.');
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <FieldInput
                    label="URL / Path Foto Profil (bisa tempel tautan gambar langsung)"
                    value={draft.profile.photoUrl}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, profile: { ...p.profile, photoUrl: v } }))
                    }
                  />
                </div>

                {/* CV PDF Upload */}
                <div className="bg-[#14161b] border border-zinc-800 rounded-lg p-5 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-bold text-amber-400">
                        Dokumen CV / Resume (PDF)
                      </h2>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Akan muncul sebagai tombol "LIHAT CV (PDF)" di menu 05 Prestasi &amp; CV.
                      </p>
                    </div>
                    {draft.profile.cvPdfUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, cvPdfUrl: '', cvUpdatedAt: '' },
                          }))
                        }
                        className="p-1.5 text-zinc-400 hover:text-red-400 cursor-pointer"
                        title="Hapus CV"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="p-3 bg-[#0c0d10] border border-zinc-800 rounded flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-5 h-5 text-amber-400 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">
                          {draft.profile.cvPdfUrl ? 'CV PDF Terpasang' : 'Belum ada file CV PDF'}
                        </div>
                        <div className="text-[11px] text-zinc-400 truncate">
                          {draft.profile.cvPdfUrl || 'Unggah file .pdf di bawah ini'}
                        </div>
                      </div>
                    </div>
                    {draft.profile.cvPdfUrl && (
                      <a
                        href={draft.profile.cvPdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 border border-zinc-700 hover:border-amber-400 rounded text-[11px] text-amber-300 shrink-0"
                      >
                        Buka PDF
                      </a>
                    )}
                  </div>

                  <label className="inline-flex items-center gap-2 px-3 py-2 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 rounded text-xs text-amber-300 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingKey === 'cv-pdf' ? 'Mengunggah CV...' : 'Upload File CV (.pdf)'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        const url = await uploadBinaryFile(file, 'pdf', 'cv-pdf');
                        if (url) {
                          const next: PortfolioPayload = {
                            ...draft,
                            profile: {
                              ...draft.profile,
                              cvPdfUrl: url,
                              cvUpdatedAt: new Date().toISOString().slice(0, 10),
                            },
                          };
                          await persistDraft(next, 'CV PDF berhasil diunggah & aktif di portofolio.');
                        }
                      }}
                    />
                  </label>
                  <FieldInput
                    label="URL / Path Dokumen CV PDF (bisa tempel tautan PDF eksternal)"
                    value={draft.profile.cvPdfUrl || ''}
                    onChange={(v) =>
                      updateDraft((p) => ({
                        ...p,
                        profile: {
                          ...p.profile,
                          cvPdfUrl: v,
                          cvUpdatedAt: v ? p.profile.cvUpdatedAt || new Date().toISOString().slice(0, 10) : '',
                        },
                      }))
                    }
                  />
                </div>
              </div>

              {/* Profile Fields */}
              <div className="bg-[#14161b] border border-zinc-800 rounded-lg p-5 space-y-4">
                <h2 className="text-sm font-bold text-amber-400">Identitas &amp; Teks Terminal</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <FieldInput
                    label="Nama Lengkap"
                    value={draft.profile.name}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, profile: { ...p.profile, name: v } }))
                    }
                  />
                  <FieldInput
                    label="Header Handle (Kiri Atas)"
                    value={draft.profile.handle}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, profile: { ...p.profile, handle: v } }))
                    }
                  />
                  <FieldInput
                    label="Domain (Kanan Atas)"
                    value={draft.profile.domain}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, profile: { ...p.profile, domain: v } }))
                    }
                  />
                  <FieldInput
                    label="Lokasi"
                    value={draft.profile.location}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, profile: { ...p.profile, location: v } }))
                    }
                  />
                  <FieldInput
                    label="Email"
                    value={draft.profile.email}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, profile: { ...p.profile, email: v } }))
                    }
                  />
                  <FieldInput
                    label="GitHub"
                    value={draft.profile.github}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, profile: { ...p.profile, github: v } }))
                    }
                  />
                  <FieldInput
                    label="LinkedIn"
                    value={draft.profile.linkedin}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, profile: { ...p.profile, linkedin: v } }))
                    }
                  />
                  <FieldInput
                    label="Judul Banner Utama (ID)"
                    value={draft.profile.bannerTitleId}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, profile: { ...p.profile, bannerTitleId: v } }))
                    }
                  />
                  <FieldInput
                    label="Main Banner Title (EN)"
                    value={draft.profile.bannerTitleEn}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, profile: { ...p.profile, bannerTitleEn: v } }))
                    }
                  />
                  <FieldInput
                    label="Kutipan Bio (ID)"
                    value={draft.profile.bioQuoteId}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, profile: { ...p.profile, bioQuoteId: v } }))
                    }
                  />
                  <FieldInput
                    label="Bio Quote (EN)"
                    value={draft.profile.bioQuoteEn}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, profile: { ...p.profile, bioQuoteEn: v } }))
                    }
                  />
                  <FieldTextarea
                    label="Deskripsi Banner (ID)"
                    value={draft.profile.bannerBodyId}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, profile: { ...p.profile, bannerBodyId: v } }))
                    }
                  />
                  <FieldTextarea
                    label="Banner Description (EN)"
                    value={draft.profile.bannerBodyEn}
                    onChange={(v) =>
                      updateDraft((p) => ({ ...p, profile: { ...p.profile, bannerBodyEn: v } }))
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 2: PROJECTS & PDF PAPERS                                     */}
          {/* ================================================================ */}
          {activeTab === 'projects' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* List */}
              <div className="lg:col-span-4 bg-[#14161b] border border-zinc-800 rounded-lg p-4 space-y-3 h-fit">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Daftar Karya ({draft.projects.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = draft.projects.length;
                      const num = String(nextIdx + 1).padStart(2, '0');
                      const created: ProjectItem = {
                        id: `project-${Date.now()}`,
                        index: num,
                        projectType: 'research',
                        title: 'KARYA BARU',
                        year: String(new Date().getFullYear()),
                        category: 'IOT / FULL-STACK',
                        role: 'LEAD ENGINEER',
                        awardId: '',
                        awardEn: '',
                        summaryId: 'Ringkasan sistem atau penelitian dalam Bahasa Indonesia.',
                        summaryEn: 'System architecture or research summary in English.',
                        impactId: 'HASIL PENGUJIAN & ARSITEKTUR',
                        impactEn: 'VALIDATION & ARCHITECTURE RESULT',
                        stack: ['TypeScript', 'Node.js', 'Database'],
                        asciiDiagram: ['  [ CLIENT ] ──▶ [ API + SECURITY ] ──▶ [ DATABASE ]'],
                        pdfUrl: '',
                        liveUrl: '',
                      };
                      updateDraft((p) => ({ ...p, projects: [...p.projects, created] }));
                      setSelectedProjectIdx(nextIdx);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-500 text-zinc-950 font-bold text-[11px] rounded cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  {draft.projects.map((proj, idx) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => setSelectedProjectIdx(idx)}
                      className={`w-full text-left p-2.5 rounded border text-xs transition-colors cursor-pointer ${
                        idx === selectedProjectIdx
                          ? 'bg-amber-500/15 border-amber-400 text-amber-300 font-bold'
                          : 'bg-[#0c0d10] border-zinc-800 text-zinc-300 hover:border-zinc-600'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="truncate">
                          {proj.index}. {proj.title}
                        </span>
                        <span className="text-[10px] text-zinc-500 shrink-0 ml-2">{proj.year}</span>
                      </div>
                      <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                        {proj.projectType === 'fullstack' ? 'FULL-STACK' : 'RISET & IOT'} ·{' '}
                        {proj.liveUrl
                          ? 'Live Web'
                          : proj.pdfUrl
                          ? 'PDF Terpasang'
                          : 'Tanpa PDF/Live'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Editor */}
              {activeProject && (
                <div className="lg:col-span-8 bg-[#14161b] border border-zinc-800 rounded-lg p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                    <h3 className="text-sm font-bold text-amber-400">
                      Edit Karya: {activeProject.index}. {activeProject.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        const filtered = draft.projects.filter((_, i) => i !== selectedProjectIdx);
                        updateDraft((p) => ({ ...p, projects: filtered }));
                        setSelectedProjectIdx(Math.max(0, selectedProjectIdx - 1));
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-red-500/40 text-red-300 hover:bg-red-500/10 rounded text-xs cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Karya</span>
                    </button>
                  </div>

                  {/* PDF Paper Upload for Project */}
                  <div className="p-3.5 bg-[#0c0d10] border border-zinc-800 rounded flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-zinc-200">Paper Makalah (PDF)</div>
                      <div className="text-[11px] text-zinc-400 truncate">
                        {activeProject.pdfUrl || 'Belum ada PDF makalah terunggah'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {activeProject.pdfUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            const updated = draft.projects.map((item, i) =>
                              i === selectedProjectIdx ? { ...item, pdfUrl: '' } : item
                            );
                            updateDraft((p) => ({ ...p, projects: updated }));
                          }}
                          className="px-2.5 py-1.5 border border-zinc-700 text-zinc-400 hover:text-red-300 rounded text-xs cursor-pointer"
                        >
                          Lepas PDF
                        </button>
                      )}
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 rounded text-xs cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {uploadingKey === `proj-pdf-${activeProject.id}`
                            ? 'Mengunggah...'
                            : 'Upload Paper (.pdf)'}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            const url = await uploadBinaryFile(
                              file,
                              'pdf',
                              `proj-pdf-${activeProject.id}`
                            );
                            if (url) {
                              const nextProjects = draft.projects.map((item, i) =>
                                i === selectedProjectIdx ? { ...item, pdfUrl: url } : item
                              );
                              await persistDraft(
                                { ...draft, projects: nextProjects },
                                'PDF makalah berhasil diunggah & disimpan.'
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <FieldInput
                    label="URL / Path Paper Makalah PDF (opsional, tempel URL langsung jika hosting statis)"
                    value={activeProject.pdfUrl || ''}
                    onChange={(v) => patchProject(selectedProjectIdx, { pdfUrl: v })}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0c0d10] border border-zinc-800 rounded px-3.5 py-2.5 text-xs">
                    <span className="text-zinc-300 font-bold">Tipe Proyek / Modul Tampilan</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => patchProject(selectedProjectIdx, { projectType: 'research' })}
                        className={`px-3 py-1 rounded border text-[11px] font-bold cursor-pointer ${
                          activeProject.projectType !== 'fullstack'
                            ? 'bg-amber-500 text-zinc-950 border-amber-500'
                            : 'border-zinc-700 text-zinc-300 hover:border-zinc-500'
                        }`}
                      >
                        Riset &amp; IoT
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          patchProject(selectedProjectIdx, {
                            projectType: 'fullstack',
                            engineeringSpec: activeProject.engineeringSpec || {
                              backend: '',
                              database: '',
                              cache: '',
                              logic: '',
                              security: '',
                            },
                          })
                        }
                        className={`px-3 py-1 rounded border text-[11px] font-bold cursor-pointer ${
                          activeProject.projectType === 'fullstack'
                            ? 'bg-amber-500 text-zinc-950 border-amber-500'
                            : 'border-zinc-700 text-zinc-300 hover:border-zinc-500'
                        }`}
                      >
                        Full-Stack &amp; Backend
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <FieldInput
                      label="Nomor Urut (misal 01)"
                      value={activeProject.index}
                      onChange={(v) => patchProject(selectedProjectIdx, { index: v })}
                    />
                    <FieldInput
                      label="Tahun"
                      value={activeProject.year}
                      onChange={(v) => patchProject(selectedProjectIdx, { year: v })}
                    />
                    <FieldInput
                      label="Judul Karya"
                      value={activeProject.title}
                      onChange={(v) => patchProject(selectedProjectIdx, { title: v })}
                    />
                    <FieldInput
                      label="Kategori"
                      value={activeProject.category}
                      onChange={(v) => patchProject(selectedProjectIdx, { category: v })}
                    />
                    <FieldInput
                      label="Peran / Tim"
                      value={activeProject.role}
                      onChange={(v) => patchProject(selectedProjectIdx, { role: v })}
                    />
                    <FieldInput
                      label="Tech Stack (pisahkan dengan koma)"
                      value={activeProject.stack.join(', ')}
                      onChange={(v) =>
                        patchProject(selectedProjectIdx, {
                          stack: v
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                    <FieldInput
                      label="Penghargaan / Sub-judul (ID)"
                      value={activeProject.awardId || ''}
                      onChange={(v) => patchProject(selectedProjectIdx, { awardId: v })}
                    />
                    <FieldInput
                      label="Award Badge / Subtitle (EN)"
                      value={activeProject.awardEn || ''}
                      onChange={(v) => patchProject(selectedProjectIdx, { awardEn: v })}
                    />
                    <FieldTextarea
                      label="Ringkasan (ID)"
                      value={activeProject.summaryId}
                      onChange={(v) => patchProject(selectedProjectIdx, { summaryId: v })}
                    />
                    <FieldTextarea
                      label="Summary (EN)"
                      value={activeProject.summaryEn}
                      onChange={(v) => patchProject(selectedProjectIdx, { summaryEn: v })}
                    />
                    <FieldInput
                      label="Hasil & Validasi (ID)"
                      value={activeProject.impactId}
                      onChange={(v) => patchProject(selectedProjectIdx, { impactId: v })}
                    />
                    <FieldInput
                      label="Impact / Validation (EN)"
                      value={activeProject.impactEn}
                      onChange={(v) => patchProject(selectedProjectIdx, { impactEn: v })}
                    />
                    <FieldInput
                      label="Tautan Live Web (Vercel / Production URL)"
                      value={activeProject.liveUrl || ''}
                      onChange={(v) => patchProject(selectedProjectIdx, { liveUrl: v })}
                    />
                    <FieldInput
                      label="Tautan Berita (Press URL)"
                      value={activeProject.pressUrl || ''}
                      onChange={(v) => patchProject(selectedProjectIdx, { pressUrl: v })}
                    />
                    <FieldInput
                      label="Tautan Repo / Source Code"
                      value={activeProject.repoUrl || ''}
                      onChange={(v) => patchProject(selectedProjectIdx, { repoUrl: v })}
                    />
                  </div>

                  {(activeProject.projectType === 'fullstack' || activeProject.engineeringSpec) && (
                    <div className="p-4 bg-[#0c0d10] border border-zinc-800 rounded space-y-3 text-xs">
                      <div className="text-xs font-bold text-amber-400">
                        Spesifikasi Arsitektur Full-Stack (Backend, Database, Cache, Logic &amp; Security)
                      </div>
                      <FieldTextarea
                        label="Backend & API"
                        rows={2}
                        value={activeProject.engineeringSpec?.backend || ''}
                        onChange={(v) =>
                          patchProject(selectedProjectIdx, {
                            engineeringSpec: {
                              backend: v,
                              database: activeProject.engineeringSpec?.database || '',
                              cache: activeProject.engineeringSpec?.cache || '',
                              logic: activeProject.engineeringSpec?.logic || '',
                              security: activeProject.engineeringSpec?.security || '',
                            },
                          })
                        }
                      />
                      <FieldTextarea
                        label="Database & Skema"
                        rows={2}
                        value={activeProject.engineeringSpec?.database || ''}
                        onChange={(v) =>
                          patchProject(selectedProjectIdx, {
                            engineeringSpec: {
                              backend: activeProject.engineeringSpec?.backend || '',
                              database: v,
                              cache: activeProject.engineeringSpec?.cache || '',
                              logic: activeProject.engineeringSpec?.logic || '',
                              security: activeProject.engineeringSpec?.security || '',
                            },
                          })
                        }
                      />
                      <FieldTextarea
                        label="Cache & Performa"
                        rows={2}
                        value={activeProject.engineeringSpec?.cache || ''}
                        onChange={(v) =>
                          patchProject(selectedProjectIdx, {
                            engineeringSpec: {
                              backend: activeProject.engineeringSpec?.backend || '',
                              database: activeProject.engineeringSpec?.database || '',
                              cache: v,
                              logic: activeProject.engineeringSpec?.logic || '',
                              security: activeProject.engineeringSpec?.security || '',
                            },
                          })
                        }
                      />
                      <FieldTextarea
                        label="Logika Bisnis & State"
                        rows={2}
                        value={activeProject.engineeringSpec?.logic || ''}
                        onChange={(v) =>
                          patchProject(selectedProjectIdx, {
                            engineeringSpec: {
                              backend: activeProject.engineeringSpec?.backend || '',
                              database: activeProject.engineeringSpec?.database || '',
                              cache: activeProject.engineeringSpec?.cache || '',
                              logic: v,
                              security: activeProject.engineeringSpec?.security || '',
                            },
                          })
                        }
                      />
                      <FieldTextarea
                        label="Keamanan / Security"
                        rows={2}
                        value={activeProject.engineeringSpec?.security || ''}
                        onChange={(v) =>
                          patchProject(selectedProjectIdx, {
                            engineeringSpec: {
                              backend: activeProject.engineeringSpec?.backend || '',
                              database: activeProject.engineeringSpec?.database || '',
                              cache: activeProject.engineeringSpec?.cache || '',
                              logic: activeProject.engineeringSpec?.logic || '',
                              security: v,
                            },
                          })
                        }
                      />
                    </div>
                  )}

                  <FieldTextarea
                    label="Diagram Alur Sistem ASCII (1 baris per baris diagram)"
                    rows={4}
                    value={activeProject.asciiDiagram.join('\n')}
                    onChange={(v) =>
                      patchProject(selectedProjectIdx, { asciiDiagram: v.split('\n') })
                    }
                  />
                </div>
              )}
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 3: GALLERY (PHOTOS & VIDEOS) & PRESS NEWS                    */}
          {/* ================================================================ */}
          {activeTab === 'gallery' && (
            <div className="space-y-6">
              {/* Gallery Section */}
              <div className="bg-[#14161b] border border-zinc-800 rounded-lg p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
                  <div>
                    <h2 className="text-sm font-bold text-amber-400">
                      Galeri Foto &amp; Video ({draft.gallery.length})
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Unggah foto dokumentasi (.png/.jpg/.webp) atau video riset (.mp4/.webm).
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 text-zinc-950 font-bold text-xs rounded cursor-pointer hover:bg-amber-400">
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>
                        {uploadingKey === 'new-gallery-img'
                          ? 'Mengunggah...'
                          : '+ Upload Foto Baru'}
                      </span>
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          const url = await uploadBinaryFile(file, 'image', 'new-gallery-img');
                          if (url) {
                            const newItem: GalleryItem = {
                              id: `img-${Date.now()}`,
                              mediaType: 'image',
                              titleId: file.name.replace(/\.[^.]+$/, '').toUpperCase(),
                              titleEn: file.name.replace(/\.[^.]+$/, '').toUpperCase(),
                              captionId: 'Dokumentasi kegiatan penelitian dan prestasi.',
                              captionEn: 'Research activity and achievement documentation.',
                              date: new Date().toISOString().slice(0, 10),
                              imageUrl: url,
                            };
                            await persistDraft(
                              { ...draft, gallery: [newItem, ...draft.gallery] },
                              'Foto baru berhasil diunggah ke galeri.'
                            );
                          }
                        }}
                      />
                    </label>

                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 border border-amber-500/40 text-amber-300 font-bold text-xs rounded cursor-pointer hover:bg-zinc-700">
                      <Video className="w-3.5 h-3.5" />
                      <span>
                        {uploadingKey === 'new-gallery-vid'
                          ? 'Mengunggah Video...'
                          : '+ Upload Video Baru (MP4/WebM)'}
                      </span>
                      <input
                        type="file"
                        accept=".mp4,.webm,video/mp4,video/webm"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          const videoUrl = await uploadBinaryFile(file, 'video', 'new-gallery-vid');
                          if (videoUrl) {
                            let coverUrl = '';
                            const autoCoverFile = await captureVideoFrameAsPng(file);
                            if (autoCoverFile) {
                              coverUrl =
                                (await uploadBinaryFile(
                                  autoCoverFile,
                                  'image',
                                  'new-gallery-vid'
                                )) || '';
                            }
                            const newItem: GalleryItem = {
                              id: `vid-${Date.now()}`,
                              mediaType: 'video',
                              titleId: file.name.replace(/\.[^.]+$/, '').toUpperCase(),
                              titleEn: file.name.replace(/\.[^.]+$/, '').toUpperCase(),
                              captionId: 'Video dokumentasi pengujian prototipe riset.',
                              captionEn: 'Prototype testing & research demonstration video.',
                              date: new Date().toISOString().slice(0, 10),
                              imageUrl: coverUrl || undefined,
                              videoUrl,
                            };
                            await persistDraft(
                              { ...draft, gallery: [newItem, ...draft.gallery] },
                              coverUrl
                                ? 'Video & cover otomatis berhasil diunggah ke galeri.'
                                : 'Video berhasil diunggah. Unggah cover pada kartu video jika diperlukan.'
                            );
                          }
                        }}
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        const created: GalleryItem = {
                          id: `img-${Date.now()}`,
                          mediaType: 'image',
                          titleId: 'DOKUMENTASI FOTO BARU',
                          titleEn: 'NEW PHOTO DOCUMENTATION',
                          captionId: 'Keterangan foto dokumentasi riset atau kegiatan.',
                          captionEn: 'Research activity or event photo documentation.',
                          date: new Date().toISOString().slice(0, 10),
                          imageUrl: '',
                        };
                        updateDraft((p) => ({ ...p, gallery: [created, ...p.gallery] }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 border border-zinc-700 text-zinc-200 hover:border-amber-400 font-bold text-xs rounded cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Foto URL</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const created: GalleryItem = {
                          id: `vid-${Date.now()}`,
                          mediaType: 'video',
                          titleId: 'VIDEO DOKUMENTASI BARU',
                          titleEn: 'NEW VIDEO DOCUMENTATION',
                          captionId: 'Keterangan video demonstrasi atau uji alat.',
                          captionEn: 'Prototype demonstration or testing video.',
                          date: new Date().toISOString().slice(0, 10),
                          imageUrl: '',
                          videoUrl: '',
                        };
                        updateDraft((p) => ({ ...p, gallery: [created, ...p.gallery] }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 border border-zinc-700 text-zinc-200 hover:border-amber-400 font-bold text-xs rounded cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Video URL</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {draft.gallery.map((item, idx) => {
                    const isVideo =
                      item.mediaType === 'video' || Boolean(item.videoUrl && !item.imageUrl);
                    return (
                      <div
                        key={item.id}
                        className="bg-[#0c0d10] border border-zinc-800 rounded-lg p-3.5 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-amber-300">
                            {isVideo ? 'VIDEO' : 'FOTO'} · #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((p) => ({
                                ...p,
                                gallery: p.gallery.filter((_, i) => i !== idx),
                              }))
                            }
                            className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                            title="Hapus item galeri"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="w-full aspect-video bg-black border border-zinc-800 rounded overflow-hidden flex items-center justify-center">
                          {isVideo && item.videoUrl ? (
                            <video
                              src={item.videoUrl}
                              poster={item.imageUrl || undefined}
                              controls
                              playsInline
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <img
                              src={item.imageUrl}
                              alt={item.titleId}
                              className="w-full h-full object-contain"
                            />
                          )}
                        </div>

                        {isVideo && (
                          <div className="p-2.5 bg-[#14161b] border border-zinc-800 rounded flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <div className="w-14 h-10 rounded border border-zinc-700 bg-black overflow-hidden shrink-0 flex items-center justify-center">
                                {item.imageUrl ? (
                                  <img
                                    src={item.imageUrl}
                                    alt="Cover Video"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <ImageIcon className="w-4 h-4 text-zinc-600" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-bold text-zinc-200">
                                  Cover Video Galeri
                                </div>
                                <div className="text-[10px] text-zinc-400 truncate">
                                  {item.imageUrl
                                    ? 'Cover terpasang'
                                    : 'Belum ada cover (unggah agar tidak kosong)'}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {item.imageUrl && (
                                <button
                                  type="button"
                                  onClick={() => patchGallery(idx, { imageUrl: '' })}
                                  className="p-1.5 text-zinc-400 hover:text-red-400 cursor-pointer"
                                  title="Hapus cover video"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <label className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-amber-500/40 rounded text-[11px] text-amber-300 cursor-pointer">
                                <Upload className="w-3 h-3" />
                                <span>
                                  {uploadingKey === `cover-${item.id}`
                                    ? 'Mengunggah...'
                                    : item.imageUrl
                                    ? 'Ganti Cover'
                                    : 'Upload Cover'}
                                </span>
                                <input
                                  type="file"
                                  accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    e.target.value = '';
                                    if (!file) return;
                                    const url = await uploadBinaryFile(
                                      file,
                                      'image',
                                      `cover-${item.id}`
                                    );
                                    if (url) {
                                      const nextGallery = draft.gallery.map((g, i) =>
                                        i === idx ? { ...g, imageUrl: url } : g
                                      );
                                      await persistDraft(
                                        { ...draft, gallery: nextGallery },
                                        'Cover video berhasil diperbarui.'
                                      );
                                    }
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                        )}

                        <div className="space-y-2 text-xs">
                          <FieldInput
                            label={isVideo ? 'URL Cover Video (.jpg/.png/.webp)' : 'URL Foto (.jpg/.png/.webp)'}
                            value={item.imageUrl || ''}
                            onChange={(v) => patchGallery(idx, { imageUrl: v })}
                          />
                          {isVideo && (
                            <FieldInput
                              label="URL Video (.mp4/.webm)"
                              value={item.videoUrl || ''}
                              onChange={(v) => patchGallery(idx, { videoUrl: v })}
                            />
                          )}
                          <FieldInput
                            label="Tanggal / Label"
                            value={item.date}
                            onChange={(v) => patchGallery(idx, { date: v })}
                          />
                          <FieldInput
                            label="Judul (ID)"
                            value={item.titleId}
                            onChange={(v) => patchGallery(idx, { titleId: v })}
                          />
                          <FieldInput
                            label="Title (EN)"
                            value={item.titleEn}
                            onChange={(v) => patchGallery(idx, { titleEn: v })}
                          />
                          <FieldTextarea
                            label="Keterangan (ID)"
                            rows={2}
                            value={item.captionId}
                            onChange={(v) => patchGallery(idx, { captionId: v })}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Press / News Section */}
              <div className="bg-[#14161b] border border-zinc-800 rounded-lg p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <div>
                    <h2 className="text-sm font-bold text-amber-400">
                      Liputan Berita &amp; Publikasi ({draft.press.length})
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Kelola tautan berita media nasional/internasional pada tab Berita.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const created: PressItem = {
                        id: `press-${Date.now()}`,
                        source: 'MEDIA NASIONAL',
                        date: String(new Date().getFullYear()),
                        badge: 'LIPUTAN',
                        titleId: 'Judul Artikel Berita Baru',
                        titleEn: 'New Press Coverage Title',
                        summaryId: 'Ringkasan isi berita mengenai prestasi atau penelitian.',
                        summaryEn: 'Press summary covering the research achievement.',
                        url: 'https://',
                      };
                      updateDraft((p) => ({ ...p, press: [created, ...p.press] }));
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 text-zinc-950 font-bold text-xs rounded cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Berita</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.press.map((article, idx) => (
                    <div
                      key={article.id}
                      className="bg-[#0c0d10] border border-zinc-800 rounded-lg p-4 space-y-3 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-300">
                          Berita #{idx + 1}: {article.source}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => ({
                              ...p,
                              press: p.press.filter((_, i) => i !== idx),
                            }))
                          }
                          className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <FieldInput
                          label="Sumber Media (misal TEMPO.CO)"
                          value={article.source}
                          onChange={(v) => patchPress(idx, { source: v })}
                        />
                        <FieldInput
                          label="Lencana / Kategori"
                          value={article.badge}
                          onChange={(v) => patchPress(idx, { badge: v })}
                        />
                        <FieldInput
                          label="Tanggal"
                          value={article.date}
                          onChange={(v) => patchPress(idx, { date: v })}
                        />
                      </div>

                      <FieldInput
                        label="Tautan URL Berita"
                        value={article.url}
                        onChange={(v) => patchPress(idx, { url: v })}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <FieldInput
                          label="Judul Berita (ID)"
                          value={article.titleId}
                          onChange={(v) => patchPress(idx, { titleId: v })}
                        />
                        <FieldInput
                          label="Article Title (EN)"
                          value={article.titleEn}
                          onChange={(v) => patchPress(idx, { titleEn: v })}
                        />
                        <FieldTextarea
                          label="Ringkasan (ID)"
                          rows={2}
                          value={article.summaryId}
                          onChange={(v) => patchPress(idx, { summaryId: v })}
                        />
                        <FieldTextarea
                          label="Summary (EN)"
                          rows={2}
                          value={article.summaryEn}
                          onChange={(v) => patchPress(idx, { summaryEn: v })}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 4: SKILLS MATRIX                                             */}
          {/* ================================================================ */}
          {activeTab === 'skills' && (
            <div className="bg-[#14161b] border border-zinc-800 rounded-lg p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                <h2 className="text-sm font-bold text-amber-400">
                  Kelompok Keahlian Teknis ({draft.skills.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const created: SkillGroup = {
                      group: 'KELOMPOK KEAHLIAN BARU',
                      items: [{ name: 'Keahlian Baru', level: 8, years: '2 YRS' }],
                    };
                    updateDraft((p) => ({ ...p, skills: [...p.skills, created] }));
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 text-zinc-950 font-bold text-xs rounded cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Kelompok</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.skills.map((grp, gIdx) => (
                  <div
                    key={gIdx}
                    className="bg-[#0c0d10] border border-zinc-800 rounded-lg p-4 space-y-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={grp.group}
                        onChange={(e) => {
                          const next = draft.skills.map((g, i) =>
                            i === gIdx ? { ...g, group: e.target.value } : g
                          );
                          updateDraft((p) => ({ ...p, skills: next }));
                        }}
                        className="min-w-0 flex-1 bg-[#14161b] border border-zinc-700 px-3 py-1.5 rounded font-bold text-amber-300 focus:outline-none focus:border-amber-400"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = draft.skills.map((g, i) =>
                            i === gIdx
                              ? {
                                  ...g,
                                  items: [
                                    ...g.items,
                                    { name: 'Skill Baru', level: 8, years: '1 YR' },
                                  ],
                                }
                              : g
                          );
                          updateDraft((p) => ({ ...p, skills: next }));
                        }}
                        className="px-2.5 py-1.5 border border-zinc-700 hover:border-amber-400 rounded text-zinc-200 cursor-pointer shrink-0"
                      >
                        + Item
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            skills: p.skills.filter((_, i) => i !== gIdx),
                          }))
                        }
                        className="p-1.5 text-zinc-500 hover:text-red-400 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      {grp.items.map((sk, sIdx) => (
                        <div
                          key={sIdx}
                          className="grid grid-cols-12 items-center gap-2 bg-[#14161b] p-2 rounded border border-zinc-800/80"
                        >
                          <input
                            type="text"
                            value={sk.name}
                            onChange={(e) => {
                              const next = draft.skills.map((g, i) =>
                                i === gIdx
                                  ? {
                                      ...g,
                                      items: g.items.map((item, j) =>
                                        j === sIdx ? { ...item, name: e.target.value } : item
                                      ),
                                    }
                                  : g
                              );
                              updateDraft((p) => ({ ...p, skills: next }));
                            }}
                            className="col-span-12 sm:col-span-6 bg-[#0c0d10] border border-zinc-700 px-2.5 py-1 rounded text-zinc-100 focus:outline-none focus:border-amber-400"
                          />
                          <div className="col-span-6 sm:col-span-3 flex items-center gap-2">
                            <input
                              type="range"
                              min={1}
                              max={10}
                              value={sk.level}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                const next = draft.skills.map((g, i) =>
                                  i === gIdx
                                    ? {
                                        ...g,
                                        items: g.items.map((item, j) =>
                                          j === sIdx ? { ...item, level: val } : item
                                        ),
                                      }
                                    : g
                                );
                                updateDraft((p) => ({ ...p, skills: next }));
                              }}
                              className="w-full accent-amber-400 cursor-pointer"
                            />
                            <span className="w-7 text-right text-amber-300 tabular-nums">
                              {sk.level}/10
                            </span>
                          </div>
                          <input
                            type="text"
                            value={sk.years}
                            onChange={(e) => {
                              const next = draft.skills.map((g, i) =>
                                i === gIdx
                                  ? {
                                      ...g,
                                      items: g.items.map((item, j) =>
                                        j === sIdx ? { ...item, years: e.target.value } : item
                                      ),
                                    }
                                  : g
                              );
                              updateDraft((p) => ({ ...p, skills: next }));
                            }}
                            className="col-span-4 sm:col-span-2 bg-[#0c0d10] border border-zinc-700 px-2 py-1 rounded text-center text-zinc-300 focus:outline-none focus:border-amber-400"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = draft.skills.map((g, i) =>
                                i === gIdx
                                  ? { ...g, items: g.items.filter((_, j) => j !== sIdx) }
                                  : g
                              );
                              updateDraft((p) => ({ ...p, skills: next }));
                            }}
                            className="col-span-2 sm:col-span-1 flex justify-center text-zinc-500 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 5: EXPERIENCES & AWARDS                                      */}
          {/* ================================================================ */}
          {activeTab === 'experiences' && (
            <div className="bg-[#14161b] border border-zinc-800 rounded-lg p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-amber-400">
                    Prestasi &amp; Pengalaman ({draft.experiences.length})
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Untuk mengunggah file CV PDF, buka tab 01 Profil, Foto &amp; CV.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const created: ExperienceItem = {
                      period: String(new Date().getFullYear()),
                      role: 'PENGHARGAAN / PERAN BARU',
                      company: 'PENYELENGGARA / INSTITUSI',
                      location: 'BALI, INDONESIA',
                      highlightsId: ['Deskripsi pencapaian utama dalam Bahasa Indonesia.'],
                      highlightsEn: ['Key achievement highlight in English.'],
                    };
                    updateDraft((p) => ({
                      ...p,
                      experiences: [created, ...p.experiences],
                    }));
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 text-zinc-950 font-bold text-xs rounded cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Prestasi</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.experiences.map((exp, idx) => (
                  <div
                    key={idx}
                    className="bg-[#0c0d10] border border-zinc-800 rounded-lg p-4 space-y-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-300">
                        Entri #{idx + 1}: {exp.period}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            experiences: p.experiences.filter((_, i) => i !== idx),
                          }))
                        }
                        className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <FieldInput
                        label="Periode / Tanggal"
                        value={exp.period}
                        onChange={(v) => patchExperience(idx, { period: v })}
                      />
                      <FieldInput
                        label="Lokasi / Tim"
                        value={exp.location}
                        onChange={(v) => patchExperience(idx, { location: v })}
                      />
                      <FieldInput
                        label="Judul Prestasi / Jabatan"
                        value={exp.role}
                        onChange={(v) => patchExperience(idx, { role: v })}
                      />
                      <FieldInput
                        label="Institusi / Ajang"
                        value={exp.company}
                        onChange={(v) => patchExperience(idx, { company: v })}
                      />
                      <FieldTextarea
                        label="Poin Sorotan (ID - 1 poin per baris)"
                        rows={3}
                        value={exp.highlightsId.join('\n')}
                        onChange={(v) =>
                          patchExperience(idx, {
                            highlightsId: v.split('\n').filter((line) => line.trim().length > 0),
                          })
                        }
                      />
                      <FieldTextarea
                        label="Highlights (EN - 1 per line)"
                        rows={3}
                        value={exp.highlightsEn.join('\n')}
                        onChange={(v) =>
                          patchExperience(idx, {
                            highlightsEn: v.split('\n').filter((line) => line.trim().length > 0),
                          })
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );

  function patchProject(idx: number, patch: Partial<ProjectItem>) {
    updateDraft((p) => ({
      ...p,
      projects: p.projects.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  }

  function patchGallery(idx: number, patch: Partial<GalleryItem>) {
    updateDraft((p) => ({
      ...p,
      gallery: p.gallery.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  }

  function patchPress(idx: number, patch: Partial<PressItem>) {
    updateDraft((p) => ({
      ...p,
      press: p.press.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  }

  function patchExperience(idx: number, patch: Partial<ExperienceItem>) {
    updateDraft((p) => ({
      ...p,
      experiences: p.experiences.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  }
};

const FieldInput: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
}> = ({ label, value, onChange }) => (
  <label className="block space-y-1">
    <span className="text-[11px] text-zinc-400">{label}</span>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-[#0c0d10] border border-zinc-700 focus:border-amber-400 rounded px-3 py-1.5 text-xs text-zinc-100 focus:outline-none"
    />
  </label>
);

const FieldTextarea: React.FC<{
  label: string;
  value: string;
  rows?: number;
  onChange: (value: string) => void;
}> = ({ label, value, rows = 3, onChange }) => (
  <label className="block space-y-1">
    <span className="text-[11px] text-zinc-400">{label}</span>
    <textarea
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-[#0c0d10] border border-zinc-700 focus:border-amber-400 rounded px-3 py-1.5 text-xs text-zinc-100 focus:outline-none"
    />
  </label>
);

async function captureVideoFrameAsPng(videoFile: File): Promise<File | null> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(videoFile);
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';

    let settled = false;
    const finish = (result: File | null) => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(objectUrl);
      video.removeAttribute('src');
      video.load();
      resolve(result);
    };

    const timer = window.setTimeout(() => finish(null), 5000);

    video.onloadedmetadata = () => {
      const targetTime =
        Number.isFinite(video.duration) && video.duration > 1.5
          ? Math.min(1.5, video.duration * 0.25)
          : 0.2;
      try {
        video.currentTime = targetTime;
      } catch {
        window.clearTimeout(timer);
        finish(null);
      }
    };

    video.onseeked = () => {
      window.clearTimeout(timer);
      try {
        const w = video.videoWidth || 640;
        const h = video.videoHeight || 360;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish(null);
          return;
        }
        ctx.drawImage(video, 0, 0, w, h);
        canvas.toBlob((blob) => {
          if (!blob) {
            finish(null);
            return;
          }
          const baseName = videoFile.name.replace(/\.[^.]+$/, '') || 'video';
          finish(new File([blob], `${baseName}-cover.png`, { type: 'image/png' }));
        }, 'image/png');
      } catch {
        finish(null);
      }
    };

    video.onerror = () => {
      window.clearTimeout(timer);
      finish(null);
    };

    video.src = objectUrl;
  });
}
