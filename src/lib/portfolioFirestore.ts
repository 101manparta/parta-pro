import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_PORTFOLIO_DATA } from '../data/portfolioData';
import type {
  ExperienceItem,
  GalleryItem,
  PortfolioPayload,
  PressItem,
  ProfileData,
  ProjectItem,
  SkillGroup,
} from '../types/portfolio';
import { db, handleFirestoreError, OperationType } from './firebase';

export const ADMIN_EMAIL = 'manparta0101@gmail.com';

const COL_META = 'portfolio_meta';
const DOC_PROFILE = 'profile';
const COL_PROJECTS = 'portfolio_projects';
const COL_GALLERY = 'portfolio_gallery';
const COL_PRESS = 'portfolio_press';
const COL_SKILLS = 'portfolio_skills';
const COL_EXPERIENCES = 'portfolio_experiences';
const COL_ADMINS = 'admins';

function toSafeDocId(rawId: string, prefix: string, index: number): string {
  const cleaned = (rawId || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
  return cleaned || `${prefix}-${index + 1}`;
}

function clampStr(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeUrlOrEmpty(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim().slice(0, 600);
  if (!trimmed) return '';
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/uploads/')) {
    return trimmed.includes('..') ? '' : trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}

export async function isAuthorizedAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if ((user.email || '').toLowerCase() === ADMIN_EMAIL) {
    return true;
  }
  const path = `${COL_ADMINS}/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, COL_ADMINS, user.uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function ensureAdminRecord(user: User): Promise<void> {
  if (!user.emailVerified || (user.email || '').toLowerCase() !== ADMIN_EMAIL) {
    return;
  }
  const ref = doc(db, COL_ADMINS, user.uid);
  const path = `${COL_ADMINS}/${user.uid}`;
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email: clampStr(user.email || ADMIN_EMAIL, 160),
        role: 'admin',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function mapProfileDoc(data: Record<string, unknown>): ProfileData {
  const def = DEFAULT_PORTFOLIO_DATA.profile;
  return {
    name: typeof data.name === 'string' && data.name ? data.name : def.name,
    handle: typeof data.handle === 'string' && data.handle ? data.handle : def.handle,
    domain: typeof data.domain === 'string' && data.domain ? data.domain : def.domain,
    roleEn: typeof data.roleEn === 'string' ? data.roleEn : def.roleEn,
    roleId: typeof data.roleId === 'string' ? data.roleId : def.roleId,
    location: typeof data.location === 'string' ? data.location : def.location,
    email: typeof data.email === 'string' ? data.email : def.email,
    github: typeof data.github === 'string' ? data.github : def.github,
    linkedin: typeof data.linkedin === 'string' ? data.linkedin : def.linkedin,
    bannerTitleEn:
      typeof data.bannerTitleEn === 'string' ? data.bannerTitleEn : def.bannerTitleEn,
    bannerTitleId:
      typeof data.bannerTitleId === 'string' ? data.bannerTitleId : def.bannerTitleId,
    bannerBodyEn:
      typeof data.bannerBodyEn === 'string' ? data.bannerBodyEn : def.bannerBodyEn,
    bannerBodyId:
      typeof data.bannerBodyId === 'string' ? data.bannerBodyId : def.bannerBodyId,
    bioQuoteEn: typeof data.bioQuoteEn === 'string' ? data.bioQuoteEn : def.bioQuoteEn,
    bioQuoteId: typeof data.bioQuoteId === 'string' ? data.bioQuoteId : def.bioQuoteId,
    photoUrl: typeof data.photoUrl === 'string' && data.photoUrl ? data.photoUrl : def.photoUrl,
    cvPdfUrl: typeof data.cvPdfUrl === 'string' ? data.cvPdfUrl : def.cvPdfUrl,
    cvUpdatedAt: typeof data.cvUpdatedAt === 'string' ? data.cvUpdatedAt : def.cvUpdatedAt,
  };
}

function mapProjectDoc(id: string, data: Record<string, unknown>): ProjectItem & { sortOrder: number } {
  const hasSpec =
    Boolean(data.specBackend) ||
    Boolean(data.specDatabase) ||
    Boolean(data.specCache) ||
    Boolean(data.specLogic) ||
    Boolean(data.specSecurity);

  return {
    id,
    index: typeof data.index === 'string' ? data.index : '01',
    projectType: data.projectType === 'fullstack' ? 'fullstack' : 'research',
    title: typeof data.title === 'string' ? data.title : 'UNTITLED',
    year: typeof data.year === 'string' ? data.year : '2026',
    category: typeof data.category === 'string' ? data.category : '',
    role: typeof data.role === 'string' ? data.role : '',
    awardEn: typeof data.awardEn === 'string' && data.awardEn ? data.awardEn : undefined,
    awardId: typeof data.awardId === 'string' && data.awardId ? data.awardId : undefined,
    summaryEn: typeof data.summaryEn === 'string' ? data.summaryEn : '',
    summaryId: typeof data.summaryId === 'string' ? data.summaryId : '',
    impactEn: typeof data.impactEn === 'string' ? data.impactEn : '',
    impactId: typeof data.impactId === 'string' ? data.impactId : '',
    stack: Array.isArray(data.stack) ? data.stack.filter((s): s is string => typeof s === 'string') : [],
    asciiDiagram: Array.isArray(data.asciiDiagram)
      ? data.asciiDiagram.filter((s): s is string => typeof s === 'string')
      : [],
    engineeringSpec: hasSpec
      ? {
          backend: typeof data.specBackend === 'string' ? data.specBackend : '',
          database: typeof data.specDatabase === 'string' ? data.specDatabase : '',
          cache: typeof data.specCache === 'string' ? data.specCache : '',
          logic: typeof data.specLogic === 'string' ? data.specLogic : '',
          security: typeof data.specSecurity === 'string' ? data.specSecurity : '',
        }
      : undefined,
    pdfUrl: typeof data.pdfUrl === 'string' && data.pdfUrl ? data.pdfUrl : undefined,
    pressUrl: typeof data.pressUrl === 'string' && data.pressUrl ? data.pressUrl : undefined,
    repoUrl: typeof data.repoUrl === 'string' && data.repoUrl ? data.repoUrl : undefined,
    liveUrl: typeof data.liveUrl === 'string' && data.liveUrl ? data.liveUrl : undefined,
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 999,
  };
}

function mapGalleryDoc(id: string, data: Record<string, unknown>): GalleryItem & { sortOrder: number } {
  return {
    id,
    mediaType: data.mediaType === 'video' ? 'video' : 'image',
    titleEn: typeof data.titleEn === 'string' ? data.titleEn : '',
    titleId: typeof data.titleId === 'string' ? data.titleId : '',
    captionEn: typeof data.captionEn === 'string' ? data.captionEn : '',
    captionId: typeof data.captionId === 'string' ? data.captionId : '',
    date: typeof data.date === 'string' ? data.date : '',
    imageUrl: typeof data.imageUrl === 'string' && data.imageUrl ? data.imageUrl : undefined,
    videoUrl: typeof data.videoUrl === 'string' && data.videoUrl ? data.videoUrl : undefined,
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 999,
  };
}

function mapPressDoc(id: string, data: Record<string, unknown>): PressItem & { sortOrder: number } {
  return {
    id,
    source: typeof data.source === 'string' ? data.source : '',
    date: typeof data.date === 'string' ? data.date : '',
    badge: typeof data.badge === 'string' ? data.badge : '',
    titleEn: typeof data.titleEn === 'string' ? data.titleEn : '',
    titleId: typeof data.titleId === 'string' ? data.titleId : '',
    summaryEn: typeof data.summaryEn === 'string' ? data.summaryEn : '',
    summaryId: typeof data.summaryId === 'string' ? data.summaryId : '',
    url: typeof data.url === 'string' ? data.url : '',
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 999,
  };
}

function mapSkillDoc(data: Record<string, unknown>): SkillGroup & { sortOrder: number } {
  const rawItems = Array.isArray(data.items) ? data.items : [];
  return {
    group: typeof data.group === 'string' ? data.group : 'TECH STACK',
    items: rawItems
      .filter((item): item is { name: string; level: number; years: string } => {
        if (!item || typeof item !== 'object') return false;
        const r = item as Record<string, unknown>;
        return typeof r.name === 'string' && typeof r.level === 'number' && typeof r.years === 'string';
      })
      .map((item) => ({
        name: item.name,
        level: item.level,
        years: item.years,
      })),
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 999,
  };
}

function mapExperienceDoc(data: Record<string, unknown>): ExperienceItem & { sortOrder: number } {
  return {
    period: typeof data.period === 'string' ? data.period : '',
    role: typeof data.role === 'string' ? data.role : '',
    company: typeof data.company === 'string' ? data.company : '',
    location: typeof data.location === 'string' ? data.location : '',
    highlightsEn: Array.isArray(data.highlightsEn)
      ? data.highlightsEn.filter((s): s is string => typeof s === 'string')
      : [],
    highlightsId: Array.isArray(data.highlightsId)
      ? data.highlightsId.filter((s): s is string => typeof s === 'string')
      : [],
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 999,
  };
}

function getDefaultSyncKeys(): string[] {
  return [
    ...DEFAULT_PORTFOLIO_DATA.gallery.map((g) => clampStr(g.id, 140)),
    ...DEFAULT_PORTFOLIO_DATA.projects.map((p) => clampStr(`proj:${p.id}`, 140)),
  ]
    .filter(Boolean)
    .slice(0, 100);
}

export function subscribeToPortfolio(
  onData: (payload: PortfolioPayload) => void
): () => void {
  let profileData: ProfileData | null = null;
  let syncedBuiltInIds: string[] | null = null;
  let projectsData: ProjectItem[] | null = null;
  let galleryData: GalleryItem[] | null = null;
  let pressData: PressItem[] | null = null;
  let skillsData: SkillGroup[] | null = null;
  let experiencesData: ExperienceItem[] | null = null;

  const emit = () => {
    // Until profile doc exists in Firestore, use bundled defaults so public visitors always see full site
    if (!profileData) {
      onData(DEFAULT_PORTFOLIO_DATA);
      return;
    }

    const syncedSet = new Set(syncedBuiltInIds ?? []);

    const mergedProjects =
      projectsData && projectsData.length > 0 ? [...projectsData] : [...DEFAULT_PORTFOLIO_DATA.projects];
    if (projectsData && projectsData.length > 0) {
      for (const builtinProj of DEFAULT_PORTFOLIO_DATA.projects) {
        const key = `proj:${builtinProj.id}`;
        if (!syncedSet.has(key) && !mergedProjects.some((p) => p.id === builtinProj.id)) {
          mergedProjects.push(builtinProj);
        }
      }
    }

    const mergedGallery =
      galleryData && galleryData.length > 0 ? [...galleryData] : [...DEFAULT_PORTFOLIO_DATA.gallery];
    if (galleryData && galleryData.length > 0) {
      const missingVideos: GalleryItem[] = [];
      const missingOthers: GalleryItem[] = [];
      for (const builtinItem of DEFAULT_PORTFOLIO_DATA.gallery) {
        if (!syncedSet.has(builtinItem.id) && !mergedGallery.some((g) => g.id === builtinItem.id)) {
          if (builtinItem.mediaType === 'video') {
            missingVideos.push(builtinItem);
          } else {
            missingOthers.push(builtinItem);
          }
        }
      }
      if (missingVideos.length > 0) {
        const aladinIdx = mergedGallery.findIndex((g) => g.id === 'aladin-rabies-video-demo');
        const insertAt = aladinIdx >= 0 ? aladinIdx + 1 : 0;
        mergedGallery.splice(insertAt, 0, ...missingVideos);
      }
      if (missingOthers.length > 0) {
        const portraitIdx = mergedGallery.findIndex((g) => g.id === 'portrait-formal');
        if (portraitIdx >= 0) {
          mergedGallery.splice(portraitIdx, 0, ...missingOthers);
        } else {
          mergedGallery.push(...missingOthers);
        }
      }
    }

    onData({
      profile: profileData,
      projects: mergedProjects,
      gallery: mergedGallery,
      press: pressData && pressData.length > 0 ? pressData : DEFAULT_PORTFOLIO_DATA.press,
      skills: skillsData && skillsData.length > 0 ? skillsData : DEFAULT_PORTFOLIO_DATA.skills,
      experiences:
        experiencesData && experiencesData.length > 0
          ? experiencesData
          : DEFAULT_PORTFOLIO_DATA.experiences,
      syncedBuiltInIds: syncedBuiltInIds ?? undefined,
    });
  };

  const unsubProfile = onSnapshot(
    doc(db, COL_META, DOC_PROFILE),
    (snap) => {
      if (snap.exists()) {
        const raw = snap.data();
        profileData = mapProfileDoc(raw);
        syncedBuiltInIds = Array.isArray(raw.syncedBuiltInIds)
          ? raw.syncedBuiltInIds.filter((s): s is string => typeof s === 'string')
          : null;
      } else {
        profileData = null;
        syncedBuiltInIds = null;
      }
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.GET, `${COL_META}/${DOC_PROFILE}`)
  );

  const unsubProjects = onSnapshot(
    collection(db, COL_PROJECTS),
    (snap) => {
      projectsData = snap.docs
        .map((d) => mapProjectDoc(d.id, d.data()))
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map(({ sortOrder: _s, ...rest }) => rest);
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, COL_PROJECTS)
  );

  const unsubGallery = onSnapshot(
    collection(db, COL_GALLERY),
    (snap) => {
      galleryData = snap.docs
        .map((d) => mapGalleryDoc(d.id, d.data()))
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map(({ sortOrder: _s, ...rest }) => rest);
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, COL_GALLERY)
  );

  const unsubPress = onSnapshot(
    collection(db, COL_PRESS),
    (snap) => {
      pressData = snap.docs
        .map((d) => mapPressDoc(d.id, d.data()))
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map(({ sortOrder: _s, ...rest }) => rest);
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, COL_PRESS)
  );

  const unsubSkills = onSnapshot(
    collection(db, COL_SKILLS),
    (snap) => {
      skillsData = snap.docs
        .map((d) => mapSkillDoc(d.data()))
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map(({ sortOrder: _s, ...rest }) => rest);
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, COL_SKILLS)
  );

  const unsubExperiences = onSnapshot(
    collection(db, COL_EXPERIENCES),
    (snap) => {
      experiencesData = snap.docs
        .map((d) => mapExperienceDoc(d.data()))
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map(({ sortOrder: _s, ...rest }) => rest);
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, COL_EXPERIENCES)
  );

  return () => {
    unsubProfile();
    unsubProjects();
    unsubGallery();
    unsubPress();
    unsubSkills();
    unsubExperiences();
  };
}

export async function savePortfolioToFirestore(
  payload: PortfolioPayload,
  uid: string
): Promise<PortfolioPayload> {
  const batch = writeBatch(db);
  const now = serverTimestamp();

  // 1. Profile singleton
  const sanitizedProfile: ProfileData = {
    name: clampStr(payload.profile.name, 120) || DEFAULT_PORTFOLIO_DATA.profile.name,
    handle: clampStr(payload.profile.handle, 160) || DEFAULT_PORTFOLIO_DATA.profile.handle,
    domain: clampStr(payload.profile.domain, 120) || DEFAULT_PORTFOLIO_DATA.profile.domain,
    roleEn: clampStr(payload.profile.roleEn, 200),
    roleId: clampStr(payload.profile.roleId, 200),
    location: clampStr(payload.profile.location, 120),
    email: clampStr(payload.profile.email, 160),
    github: clampStr(payload.profile.github, 300),
    linkedin: clampStr(payload.profile.linkedin, 300),
    bannerTitleEn: clampStr(payload.profile.bannerTitleEn, 240),
    bannerTitleId: clampStr(payload.profile.bannerTitleId, 240),
    bannerBodyEn: clampStr(payload.profile.bannerBodyEn, 600),
    bannerBodyId: clampStr(payload.profile.bannerBodyId, 600),
    bioQuoteEn: clampStr(payload.profile.bioQuoteEn, 320),
    bioQuoteId: clampStr(payload.profile.bioQuoteId, 320),
    photoUrl: sanitizeUrlOrEmpty(payload.profile.photoUrl),
    cvPdfUrl: sanitizeUrlOrEmpty(payload.profile.cvPdfUrl),
    cvUpdatedAt: clampStr(payload.profile.cvUpdatedAt, 60),
  };

  const syncedBuiltInIds = getDefaultSyncKeys();

  batch.set(doc(db, COL_META, DOC_PROFILE), {
    ...sanitizedProfile,
    syncedBuiltInIds,
    updatedBy: uid,
    updatedAt: now,
  });

  // Read existing doc IDs in parallel to clean up deleted entries
  let existingSnapshots;
  try {
    existingSnapshots = await Promise.all([
      getDocs(collection(db, COL_PROJECTS)),
      getDocs(collection(db, COL_GALLERY)),
      getDocs(collection(db, COL_PRESS)),
      getDocs(collection(db, COL_SKILLS)),
      getDocs(collection(db, COL_EXPERIENCES)),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COL_PROJECTS);
  }

  const [projSnap, galSnap, pressSnap, skillSnap, expSnap] = existingSnapshots;

  // 2. Projects
  const nextProjects: ProjectItem[] = [];
  const nextProjectIds = new Set<string>();
  payload.projects.forEach((p, idx) => {
    const id = toSafeDocId(p.id, 'project', idx);
    nextProjectIds.add(id);
    const cleanStack = (p.stack || [])
      .map((s) => clampStr(s, 400))
      .filter(Boolean)
      .slice(0, 20);
    const cleanDiagram = (p.asciiDiagram || [])
      .map((line) => clampStr(line, 600))
      .slice(0, 25);

    const projectType = p.projectType === 'fullstack' ? 'fullstack' : 'research';
    const hasSpec = Boolean(p.engineeringSpec);
    const cleanProj: ProjectItem = {
      id,
      index: clampStr(p.index, 10) || String(idx + 1).padStart(2, '0'),
      projectType,
      title: clampStr(p.title, 160) || 'UNTITLED',
      year: clampStr(p.year, 20) || String(new Date().getFullYear()),
      category: clampStr(p.category, 120),
      role: clampStr(p.role, 160),
      awardEn: clampStr(p.awardEn, 240) || undefined,
      awardId: clampStr(p.awardId, 240) || undefined,
      summaryEn: clampStr(p.summaryEn, 2000),
      summaryId: clampStr(p.summaryId, 2000),
      impactEn: clampStr(p.impactEn, 400),
      impactId: clampStr(p.impactId, 400),
      stack: cleanStack,
      asciiDiagram: cleanDiagram,
      engineeringSpec: hasSpec
        ? {
            backend: clampStr(p.engineeringSpec?.backend, 600),
            database: clampStr(p.engineeringSpec?.database, 600),
            cache: clampStr(p.engineeringSpec?.cache, 600),
            logic: clampStr(p.engineeringSpec?.logic, 600),
            security: clampStr(p.engineeringSpec?.security, 600),
          }
        : undefined,
      pdfUrl: sanitizeUrlOrEmpty(p.pdfUrl) || undefined,
      pressUrl: sanitizeUrlOrEmpty(p.pressUrl) || undefined,
      repoUrl: sanitizeUrlOrEmpty(p.repoUrl) || undefined,
      liveUrl: sanitizeUrlOrEmpty(p.liveUrl) || undefined,
    };
    nextProjects.push(cleanProj);

    batch.set(doc(db, COL_PROJECTS, id), {
      index: cleanProj.index,
      projectType: cleanProj.projectType,
      title: cleanProj.title,
      year: cleanProj.year,
      category: cleanProj.category,
      role: cleanProj.role,
      awardEn: cleanProj.awardEn || '',
      awardId: cleanProj.awardId || '',
      summaryEn: cleanProj.summaryEn,
      summaryId: cleanProj.summaryId,
      impactEn: cleanProj.impactEn,
      impactId: cleanProj.impactId,
      stack: cleanProj.stack,
      asciiDiagram: cleanProj.asciiDiagram,
      specBackend: cleanProj.engineeringSpec?.backend || '',
      specDatabase: cleanProj.engineeringSpec?.database || '',
      specCache: cleanProj.engineeringSpec?.cache || '',
      specLogic: cleanProj.engineeringSpec?.logic || '',
      specSecurity: cleanProj.engineeringSpec?.security || '',
      pdfUrl: cleanProj.pdfUrl || '',
      pressUrl: cleanProj.pressUrl || '',
      repoUrl: cleanProj.repoUrl || '',
      liveUrl: cleanProj.liveUrl || '',
      sortOrder: idx,
      updatedBy: uid,
      updatedAt: now,
    });
  });
  projSnap.docs.forEach((d) => {
    if (!nextProjectIds.has(d.id)) batch.delete(d.ref);
  });

  // 3. Gallery
  const nextGallery: GalleryItem[] = [];
  const nextGalleryIds = new Set<string>();
  payload.gallery.forEach((g, idx) => {
    const id = toSafeDocId(g.id, 'media', idx);
    nextGalleryIds.add(id);
    const cleanGallery: GalleryItem = {
      id,
      mediaType: g.mediaType === 'video' ? 'video' : 'image',
      titleEn: clampStr(g.titleEn, 200) || 'MEDIA ITEM',
      titleId: clampStr(g.titleId, 200) || 'DOKUMENTASI',
      captionEn: clampStr(g.captionEn, 1000),
      captionId: clampStr(g.captionId, 1000),
      date: clampStr(g.date, 80),
      imageUrl: sanitizeUrlOrEmpty(g.imageUrl) || undefined,
      videoUrl: sanitizeUrlOrEmpty(g.videoUrl) || undefined,
    };
    nextGallery.push(cleanGallery);

    batch.set(doc(db, COL_GALLERY, id), {
      mediaType: cleanGallery.mediaType,
      titleEn: cleanGallery.titleEn,
      titleId: cleanGallery.titleId,
      captionEn: cleanGallery.captionEn,
      captionId: cleanGallery.captionId,
      date: cleanGallery.date,
      imageUrl: cleanGallery.imageUrl || '',
      videoUrl: cleanGallery.videoUrl || '',
      sortOrder: idx,
      updatedBy: uid,
      updatedAt: now,
    });
  });
  galSnap.docs.forEach((d) => {
    if (!nextGalleryIds.has(d.id)) batch.delete(d.ref);
  });

  // 4. Press
  const nextPress: PressItem[] = [];
  const nextPressIds = new Set<string>();
  payload.press.forEach((pr, idx) => {
    const id = toSafeDocId(pr.id, 'press', idx);
    nextPressIds.add(id);
    const safeUrl = sanitizeUrlOrEmpty(pr.url) || 'https://example.com';
    const cleanPress: PressItem = {
      id,
      source: clampStr(pr.source, 120) || 'MEDIA',
      date: clampStr(pr.date, 80),
      badge: clampStr(pr.badge, 80),
      titleEn: clampStr(pr.titleEn, 300) || 'PRESS COVERAGE',
      titleId: clampStr(pr.titleId, 300) || 'LIPUTAN BERITA',
      summaryEn: clampStr(pr.summaryEn, 1000),
      summaryId: clampStr(pr.summaryId, 1000),
      url: safeUrl,
    };
    nextPress.push(cleanPress);

    batch.set(doc(db, COL_PRESS, id), {
      source: cleanPress.source,
      date: cleanPress.date,
      badge: cleanPress.badge,
      titleEn: cleanPress.titleEn,
      titleId: cleanPress.titleId,
      summaryEn: cleanPress.summaryEn,
      summaryId: cleanPress.summaryId,
      url: cleanPress.url,
      sortOrder: idx,
      updatedBy: uid,
      updatedAt: now,
    });
  });
  pressSnap.docs.forEach((d) => {
    if (!nextPressIds.has(d.id)) batch.delete(d.ref);
  });

  // 5. Skills
  const nextSkills: SkillGroup[] = [];
  const nextSkillIds = new Set<string>();
  payload.skills.forEach((sg, idx) => {
    const id = toSafeDocId(`skill-${idx + 1}-${sg.group}`, 'skill', idx);
    const cleanItems = (sg.items || [])
      .map((item) => ({
        name: clampStr(item.name, 160) || 'Skill',
        level: Math.max(1, Math.min(10, Math.round(Number(item.level) || 5))),
        years: clampStr(item.years, 40) || '1 YR',
      }))
      .slice(0, 20);
    if (cleanItems.length === 0) {
      cleanItems.push({ name: 'Core Competency', level: 8, years: '1 YR' });
    }
    nextSkillIds.add(id);
    const cleanSkill: SkillGroup = {
      group: clampStr(sg.group, 160) || `GROUP ${idx + 1}`,
      items: cleanItems,
    };
    nextSkills.push(cleanSkill);

    batch.set(doc(db, COL_SKILLS, id), {
      group: cleanSkill.group,
      items: cleanSkill.items,
      sortOrder: idx,
      updatedBy: uid,
      updatedAt: now,
    });
  });
  skillSnap.docs.forEach((d) => {
    if (!nextSkillIds.has(d.id)) batch.delete(d.ref);
  });

  // 6. Experiences
  const nextExperiences: ExperienceItem[] = [];
  const nextExpIds = new Set<string>();
  payload.experiences.forEach((exp, idx) => {
    const id = toSafeDocId(`exp-${idx + 1}-${exp.period}-${exp.company}`, 'exp', idx);
    nextExpIds.add(id);
    const cleanExp: ExperienceItem = {
      period: clampStr(exp.period, 80) || String(new Date().getFullYear()),
      role: clampStr(exp.role, 240) || 'ROLE',
      company: clampStr(exp.company, 240) || 'ORGANIZATION',
      location: clampStr(exp.location, 160),
      highlightsEn: (exp.highlightsEn || [])
        .map((s) => clampStr(s, 600))
        .filter(Boolean)
        .slice(0, 20),
      highlightsId: (exp.highlightsId || [])
        .map((s) => clampStr(s, 600))
        .filter(Boolean)
        .slice(0, 20),
    };
    nextExperiences.push(cleanExp);

    batch.set(doc(db, COL_EXPERIENCES, id), {
      period: cleanExp.period,
      role: cleanExp.role,
      company: cleanExp.company,
      location: cleanExp.location,
      highlightsEn: cleanExp.highlightsEn,
      highlightsId: cleanExp.highlightsId,
      sortOrder: idx,
      updatedBy: uid,
      updatedAt: now,
    });
  });
  expSnap.docs.forEach((d) => {
    if (!nextExpIds.has(d.id)) batch.delete(d.ref);
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COL_META}/${DOC_PROFILE}`);
  }

  return {
    profile: sanitizedProfile,
    projects: nextProjects,
    gallery: nextGallery,
    press: nextPress,
    skills: nextSkills,
    experiences: nextExperiences,
    syncedBuiltInIds,
  };
}
