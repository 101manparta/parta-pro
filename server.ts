import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { DEFAULT_PORTFOLIO_DATA } from './src/data/portfolioData.ts';
import type { PortfolioPayload } from './src/types/portfolio.ts';

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT_DIR = import.meta.dirname;
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const PORTFOLIO_FILE = path.resolve(DATA_DIR, 'portfolio.json');
const AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'public', 'uploads');

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

interface StoredAuth {
  salt: string;
  hash: string;
  createdAt: string;
}

interface RateRecord {
  count: number;
  resetAt: number;
}

const authAttempts = new Map<string, RateRecord>();

function getDefaultBuiltInIds(): string[] {
  return [
    ...DEFAULT_PORTFOLIO_DATA.gallery.map((g) => g.id),
    ...DEFAULT_PORTFOLIO_DATA.projects.map((p) => `proj:${p.id}`),
  ];
}

function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(PORTFOLIO_FILE)) {
    const initial: PortfolioPayload = {
      ...DEFAULT_PORTFOLIO_DATA,
      syncedBuiltInIds: getDefaultBuiltInIds(),
    };
    fs.writeFileSync(
      PORTFOLIO_FILE,
      JSON.stringify(initial, null, 2),
      'utf8'
    );
  }
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function readStoredAuth(): StoredAuth | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAuth>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: parsed.createdAt || new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function constantTimeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyScryptPasscode(passcode: string, stored: StoredAuth): boolean {
  const derived = crypto.scryptSync(passcode, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signAdminToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  if (!constantTimeCompareStrings(sig, expectedSig)) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as { role?: string; exp?: number };
    if (decoded.role !== 'admin') return false;
    if (typeof decoded.exp !== 'number' || decoded.exp < Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

const ADMIN_GOOGLE_EMAIL = 'manparta0101@gmail.com';

const FIREBASE_PROJECT_ID: string = (() => {
  try {
    const cfgPath = path.resolve(ROOT_DIR, 'firebase-applet-config.json');
    if (!fs.existsSync(cfgPath)) return '';
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: unknown };
    return typeof parsed.projectId === 'string' ? parsed.projectId.trim() : '';
  } catch {
    return '';
  }
})();

let cachedCerts: Record<string, string> = {};
let certsExpiresAt = 0;
let lastCertFetchAt = 0;

async function getGoogleSecureTokenCerts(forceRefresh = false): Promise<Record<string, string>> {
  const now = Date.now();
  if (!forceRefresh && now < certsExpiresAt && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }
  if (forceRefresh && now - lastCertFetchAt < 10_000) {
    return cachedCerts;
  }
  lastCertFetchAt = now;
  const res = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch Google public keys (${res.status})`);
  }
  const json = (await res.json()) as Record<string, string>;
  const cc = res.headers.get('cache-control') || '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cc);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  cachedCerts = json;
  certsExpiresAt = now + Math.max(60, maxAgeSec) * 1000;
  return cachedCerts;
}

async function verifyFirebaseAdminToken(token: string): Promise<boolean> {
  if (!FIREBASE_PROJECT_ID) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return false;

  try {
    const header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8')) as {
      alg?: unknown;
      kid?: unknown;
    };
    if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
      return false;
    }

    let certs = await getGoogleSecureTokenCerts(false);
    let certPem = certs[header.kid];
    if (!certPem) {
      certs = await getGoogleSecureTokenCerts(true);
      certPem = certs[header.kid];
    }
    if (!certPem) return false;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    const signatureOk = verifier.verify(certPem, Buffer.from(sigB64, 'base64url'));
    if (!signatureOk) return false;

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      aud?: unknown;
      iss?: unknown;
      sub?: unknown;
      exp?: unknown;
      iat?: unknown;
      auth_time?: unknown;
      email?: unknown;
      email_verified?: unknown;
    };

    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.aud !== FIREBASE_PROJECT_ID) return false;
    if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) return false;
    if (typeof payload.sub !== 'string' || payload.sub.length < 1 || payload.sub.length > 128) {
      return false;
    }
    if (typeof payload.exp !== 'number' || payload.exp <= nowSec) return false;
    if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) return false;
    if (typeof payload.auth_time !== 'number' || payload.auth_time > nowSec + 300) return false;
    if (payload.email_verified !== true) return false;
    if (
      typeof payload.email !== 'string' ||
      payload.email.toLowerCase() !== ADMIN_GOOGLE_EMAIL
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader);
  const token = match ? match[1].trim() : '';
  if (!token) {
    res.status(401).json({ error: 'Unauthorized admin session.' });
    return;
  }

  try {
    const ok = verifyAdminToken(token) || (await verifyFirebaseAdminToken(token));
    if (!ok) {
      res.status(401).json({ error: 'Unauthorized admin session.' });
      return;
    }
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized admin session.' });
  }
}

function checkRateLimit(req: Request, res: Response): boolean {
  const ip = req.ip || req.socket.remoteAddress || 'local';
  const now = Date.now();
  const entry = authAttempts.get(ip);
  if (entry && now < entry.resetAt) {
    if (entry.count >= 12) {
      res.status(429).json({
        error: 'Terlalu banyak percobaan login. Tunggu beberapa menit sebelum mencoba lagi.',
      });
      return false;
    }
    entry.count += 1;
  } else {
    authAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
  }
  return true;
}

function clearRateLimit(req: Request): void {
  const ip = req.ip || req.socket.remoteAddress || 'local';
  authAttempts.delete(ip);
}

function isSafeUrl(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return true;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/uploads/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function validatePortfolioPayload(body: unknown): body is PortfolioPayload {
  if (!body || typeof body !== 'object') return false;
  const p = body as Partial<PortfolioPayload>;
  if (
    !p.profile ||
    !Array.isArray(p.projects) ||
    !Array.isArray(p.gallery) ||
    !Array.isArray(p.press) ||
    !Array.isArray(p.skills) ||
    !Array.isArray(p.experiences)
  ) {
    return false;
  }

  if (!isSafeUrl(p.profile.photoUrl) || !isSafeUrl(p.profile.cvPdfUrl)) {
    return false;
  }

  for (const proj of p.projects) {
    if (!proj || typeof proj.title !== 'string') return false;
    if (
      !isSafeUrl(proj.pdfUrl) ||
      !isSafeUrl(proj.pressUrl) ||
      !isSafeUrl(proj.repoUrl) ||
      !isSafeUrl(proj.liveUrl)
    ) {
      return false;
    }
  }

  for (const item of p.gallery) {
    if (!item || typeof item.id !== 'string') return false;
    if (!isSafeUrl(item.imageUrl) || !isSafeUrl(item.videoUrl)) return false;
  }

  for (const article of p.press) {
    if (!article || typeof article.id !== 'string') return false;
    if (!isSafeUrl(article.url)) return false;
  }

  return true;
}

function readPortfolio(): PortfolioPayload {
  try {
    ensureDirectories();
    const raw = fs.readFileSync(PORTFOLIO_FILE, 'utf8');
    const parsed = JSON.parse(raw) as PortfolioPayload;
    if (!validatePortfolioPayload(parsed)) {
      return DEFAULT_PORTFOLIO_DATA;
    }

    let changed = false;
    const syncedSet = new Set<string>(
      Array.isArray(parsed.syncedBuiltInIds)
        ? parsed.syncedBuiltInIds
        : [
            ...parsed.gallery.map((g) => g.id),
            ...parsed.projects.map((p) => `proj:${p.id}`),
          ]
    );

    const nextProfile = { ...parsed.profile };
    if (nextProfile.email === 'iotparta@gmail.com') {
      nextProfile.email = DEFAULT_PORTFOLIO_DATA.profile.email;
      changed = true;
    }
    if (nextProfile.github === 'github.com/partayasa') {
      nextProfile.github = DEFAULT_PORTFOLIO_DATA.profile.github;
      changed = true;
    }
    if (nextProfile.linkedin === 'linkedin.com/in/nyoman-parta-yasa') {
      nextProfile.linkedin = DEFAULT_PORTFOLIO_DATA.profile.linkedin;
      changed = true;
    }

    const nextGallery = parsed.gallery.map((item) => {
      if (item.id === 'aladin-rabies-video-demo' && !item.imageUrl) {
        changed = true;
        return { ...item, imageUrl: '/assets/aistudio/IMG_1944_cover.jpg' };
      }
      return item;
    });

    for (const builtin of DEFAULT_PORTFOLIO_DATA.gallery) {
      const alreadyExists = nextGallery.some((g) => g.id === builtin.id);
      if (!syncedSet.has(builtin.id) && !alreadyExists) {
        const portraitIdx = nextGallery.findIndex((g) => g.id === 'portrait-formal');
        if (portraitIdx >= 0) {
          nextGallery.splice(portraitIdx, 0, builtin);
        } else {
          nextGallery.push(builtin);
        }
        changed = true;
      }
      if (!syncedSet.has(builtin.id)) {
        syncedSet.add(builtin.id);
        changed = true;
      }
    }

    const nextProjects = parsed.projects.map((p) => ({ ...p }));
    for (const builtinProj of DEFAULT_PORTFOLIO_DATA.projects) {
      const key = `proj:${builtinProj.id}`;
      const alreadyExists = nextProjects.some((p) => p.id === builtinProj.id);
      if (!syncedSet.has(key) && !alreadyExists) {
        if (builtinProj.projectType === 'fullstack') {
          nextProjects.push(builtinProj);
        } else {
          const binIdx = nextProjects.findIndex((p) => p.id === 'binary-matrix');
          if (binIdx >= 0) {
            nextProjects.splice(binIdx, 0, builtinProj);
            const updatedBin = nextProjects.find((p) => p.id === 'binary-matrix');
            if (updatedBin && updatedBin.index === '04') {
              updatedBin.index = '05';
            }
          } else {
            nextProjects.push(builtinProj);
          }
        }
        changed = true;
      }
      if (!syncedSet.has(key)) {
        syncedSet.add(key);
        changed = true;
      }
    }

    const upgradedSoftwareSkill = DEFAULT_PORTFOLIO_DATA.skills.find(
      (g) => g.group === 'SOFTWARE, FULL-STACK & SECURITY ENGINEERING'
    );
    const hasUpgradedSkill = parsed.skills.some(
      (g) => g.group === 'SOFTWARE, FULL-STACK & SECURITY ENGINEERING'
    );
    const nextSkills =
      upgradedSoftwareSkill && !hasUpgradedSkill
        ? parsed.skills.map((grp) => {
            if (grp.group === 'SOFTWARE & WEB ENGINEERING') {
              changed = true;
              return upgradedSoftwareSkill;
            }
            return grp;
          })
        : parsed.skills;

    const result: PortfolioPayload = {
      ...parsed,
      profile: nextProfile,
      projects: nextProjects,
      gallery: nextGallery,
      skills: nextSkills,
      syncedBuiltInIds: Array.from(syncedSet),
    };

    if (changed) {
      writePortfolioAtomic(result);
    }

    return result;
  } catch {
    return DEFAULT_PORTFOLIO_DATA;
  }
}

function writePortfolioAtomic(data: PortfolioPayload): void {
  ensureDirectories();
  const tempFile = path.resolve(
    DATA_DIR,
    `portfolio.${process.pid}.${Date.now()}.tmp`
  );
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempFile, PORTFOLIO_FILE);
}

function detectFileSignature(buf: Buffer, ext: string): boolean {
  if (buf.length < 8) return false;
  if (ext === '.pdf') {
    return buf.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (ext === '.png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === '.webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (ext === '.mp4') {
    return buf.subarray(4, 8).toString('ascii') === 'ftyp';
  }
  if (ext === '.webm') {
    return (
      buf[0] === 0x1a &&
      buf[1] === 0x45 &&
      buf[2] === 0xdf &&
      buf[3] === 0xa3
    );
  }
  return false;
}

const ALLOWED_EXTENSIONS: Record<string, Set<string>> = {
  image: new Set(['.png', '.jpg', '.jpeg', '.webp']),
  video: new Set(['.mp4', '.webm']),
  pdf: new Set(['.pdf']),
};

async function startServer(): Promise<void> {
  ensureDirectories();
  const app = express();

  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '1d' }));

  const jsonParser = express.json({ limit: '2mb' });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/admin/auth/status', (_req, res) => {
    const envPasscode = getEnvPasscode();
    const stored = readStoredAuth();
    res.json({
      envManaged: envPasscode.length > 0,
      setupRequired: envPasscode.length === 0 && stored === null,
    });
  });

  app.post('/api/admin/auth/setup', jsonParser, (req, res) => {
    if (!checkRateLimit(req, res)) return;

    if (getEnvPasscode().length > 0 || readStoredAuth() !== null) {
      res.status(409).json({ error: 'Kata sandi admin sudah dikonfigurasi.' });
      return;
    }

    const passcode =
      typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res
        .status(400)
        .json({ error: 'Kata sandi admin minimal 6 karakter.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
    const record: StoredAuth = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };

    try {
      ensureDirectories();
      fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), {
        encoding: 'utf8',
        flag: 'wx',
      });
    } catch {
      res.status(409).json({ error: 'Kata sandi admin sudah terdaftar.' });
      return;
    }

    clearRateLimit(req);
    const token = signAdminToken();
    res.status(201).json({ token });
  });

  app.post('/api/admin/auth/login', jsonParser, (req, res) => {
    if (!checkRateLimit(req, res)) return;

    const passcode =
      typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Masukkan kata sandi admin.' });
      return;
    }

    const envPasscode = getEnvPasscode();
    if (envPasscode.length > 0) {
      if (!constantTimeCompareStrings(passcode, envPasscode)) {
        res.status(401).json({ error: 'Kata sandi admin tidak valid.' });
        return;
      }
      clearRateLimit(req);
      res.json({ token: signAdminToken() });
      return;
    }

    const stored = readStoredAuth();
    if (!stored) {
      res.status(409).json({ error: 'Admin belum diinisialisasi. Buat kata sandi baru.' });
      return;
    }

    if (!verifyScryptPasscode(passcode, stored)) {
      res.status(401).json({ error: 'Kata sandi admin tidak valid.' });
      return;
    }

    clearRateLimit(req);
    res.json({ token: signAdminToken() });
  });

  app.post('/api/admin/auth/verify', requireAdmin, (_req, res) => {
    res.json({ valid: true });
  });

  app.get('/api/portfolio', (_req, res) => {
    res.json(readPortfolio());
  });

  app.put('/api/portfolio', requireAdmin, jsonParser, (req, res) => {
    if (!validatePortfolioPayload(req.body)) {
      res.status(400).json({
        error: 'Struktur data portofolio atau tautan URL tidak valid.',
      });
      return;
    }
    const mergedSynced = Array.from(
      new Set([
        ...(Array.isArray(req.body.syncedBuiltInIds) ? req.body.syncedBuiltInIds : []),
        ...getDefaultBuiltInIds(),
      ])
    );
    const nextPayload: PortfolioPayload = {
      ...req.body,
      syncedBuiltInIds: mergedSynced,
    };
    writePortfolioAtomic(nextPayload);
    res.json({ ok: true, portfolio: nextPayload });
  });

  app.post('/api/portfolio/reset', requireAdmin, (_req, res) => {
    const resetPayload: PortfolioPayload = {
      ...DEFAULT_PORTFOLIO_DATA,
      syncedBuiltInIds: getDefaultBuiltInIds(),
    };
    writePortfolioAtomic(resetPayload);
    res.json({ ok: true, portfolio: resetPayload });
  });

  app.post(
    '/api/upload',
    requireAdmin,
    express.raw({ type: 'application/octet-stream', limit: '60mb' }),
    (req, res) => {
      const kindHeader = String(req.headers['x-upload-kind'] || '').toLowerCase();
      const rawName = String(req.headers['x-file-name'] || 'file');

      const allowedSet = ALLOWED_EXTENSIONS[kindHeader];
      if (!allowedSet) {
        res.status(400).json({ error: 'Kategori unggahan tidak valid.' });
        return;
      }

      const ext = path.extname(rawName).toLowerCase();
      if (!allowedSet.has(ext)) {
        res.status(400).json({
          error: `Format file ${ext || '(tanpa ekstensi)'} tidak diizinkan untuk kategori ${kindHeader}.`,
        });
        return;
      }

      const buffer = req.body;
      if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        res.status(400).json({ error: 'Berkas unggahan kosong.' });
        return;
      }

      if (!detectFileSignature(buffer, ext)) {
        res.status(400).json({
          error: 'Isi berkas tidak cocok dengan format ekstensi yang diminta.',
        });
        return;
      }

      const baseSlug = path
        .basename(rawName, ext)
        .replace(/[^a-zA-Z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40) || kindHeader;

      const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${baseSlug}${ext}`;
      const destination = path.resolve(UPLOADS_DIR, uniqueName);
      if (!destination.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Path tujuan tidak valid.' });
        return;
      }

      ensureDirectories();
      fs.writeFileSync(destination, buffer);
      res.status(201).json({
        url: `/uploads/${uniqueName}`,
        filename: uniqueName,
        size: buffer.length,
      });
    }
  );

  app.delete('/api/upload/:filename', requireAdmin, (req, res) => {
    const filename = path.basename(String(req.params.filename || ''));
    const target = path.resolve(UPLOADS_DIR, filename);
    if (!target.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Nama berkas tidak valid.' });
      return;
    }
    if (fs.existsSync(target)) {
      fs.unlinkSync(target);
    }
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
