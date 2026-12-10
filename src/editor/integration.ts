import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import {
  sanitizeStyleOverride,
  VALID_STYLE_ID_RE,
  type StyleOverride,
  type StyleOverridesMap,
} from './styles-runtime';

const IMAGE_EXTENSIONS = new Set([
  '.webp',
  '.png',
  '.jpg',
  '.jpeg',
  '.avif',
  '.gif',
  '.svg',
]);

const MEDIA_EXTENSIONS = new Set([...IMAGE_EXTENSIONS, '.mp4', '.webm']);
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

interface SaveChange {
  file: string;
  field: string;
  value: string | string[];
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readJsonBody<T>(req: IncomingMessage, maxBytes: number): Promise<T> {
  const chunks: Buffer[] = [];
  let total = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error('Payload troppo grande.');
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8');
  return JSON.parse(raw) as T;
}

function resolveContentFile(contentRoot: string, relFile: string): string | null {
  if (!relFile || typeof relFile !== 'string') return null;
  if (relFile.includes('..') || path.isAbsolute(relFile)) return null;

  const resolved = path.resolve(contentRoot, relFile);
  if (!resolved.startsWith(contentRoot + path.sep)) return null;

  const ext = path.extname(resolved).toLowerCase();
  if (ext !== '.json' && ext !== '.md') return null;

  return resolved;
}

function setJsonPath(rootObj: Record<string, unknown>, field: string, value: unknown): void {
  const parts = field.split('.');
  if (parts.some((p) => !p || FORBIDDEN_KEYS.has(p))) {
    throw new Error(`Campo non valido: ${field}`);
  }

  let cursor: unknown = rootObj;
  for (let i = 0; i < parts.length; i++) {
    const key = parts[i];
    const isLast = i === parts.length - 1;

    if (Array.isArray(cursor)) {
      if (!/^\d+$/.test(key)) {
        throw new Error(`Indice array non valido: ${key}`);
      }
      const idx = Number(key);
      if (isLast) {
        cursor[idx] = value;
        return;
      }
      if (typeof cursor[idx] !== 'object' || cursor[idx] === null) {
        cursor[idx] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      }
      cursor = cursor[idx];
    } else if (cursor && typeof cursor === 'object') {
      const rec = cursor as Record<string, unknown>;
      if (isLast) {
        rec[key] = value;
        return;
      }
      if (typeof rec[key] !== 'object' || rec[key] === null) {
        rec[key] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      }
      cursor = rec[key];
    } else {
      throw new Error(`Percorso JSON non attraversabile: ${field}`);
    }
  }
}

function sanitizeFilename(rawName: string): { stem: string; ext: string } | null {
  const base = path.basename(rawName || '').trim();
  const ext = path.extname(base).toLowerCase();
  if (!IMAGE_EXTENSIONS.has(ext)) return null;

  const rawStem = base.slice(0, base.length - ext.length).toLowerCase();
  const stem = rawStem
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'immagine';

  return { stem, ext };
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export function inlineVisualEditor(): AstroIntegration {
  let rootDir = process.cwd();

  return {
    name: 'inline-visual-editor',
    hooks: {
      'astro:config:setup'({ config, command, injectScript }) {
        rootDir = fileURLToPath(config.root);
        if (command !== 'dev') return;
        injectScript('page', "import '/src/editor/client.ts';");
      },

      'astro:server:setup'({ server }) {
        const contentRoot = path.resolve(rootDir, 'src', 'content');
        const mediaRoot = path.resolve(rootDir, 'public', 'media');
        const projectRequire = createRequire(path.join(rootDir, 'package.json'));
        const { parseDocument } = projectRequire('yaml') as typeof import('yaml');

        server.middlewares.use('/__editor', async (req, res, next) => {
          try {
            const url = new URL(req.url || '/', 'http://localhost');
            const pathname = url.pathname;

            if (req.method === 'GET' && pathname === '/status') {
              let branch = 'unknown';
              try {
                branch = execFileSync('git', ['branch', '--show-current'], {
                  cwd: rootDir,
                  encoding: 'utf8',
                }).trim() || 'detached';
              } catch {
                branch = 'unknown';
              }
              return sendJson(res, 200, { ok: true, branch });
            }

            if (req.method === 'GET' && pathname === '/media') {
              await fs.mkdir(mediaRoot, { recursive: true });
              const entries = await fs.readdir(mediaRoot, { withFileTypes: true });
              const files = entries
                .filter((entry) => entry.isFile())
                .map((entry) => {
                  const ext = path.extname(entry.name).toLowerCase();
                  if (!MEDIA_EXTENSIONS.has(ext)) return null;
                  const kind = IMAGE_EXTENSIONS.has(ext) ? 'image' : 'video';
                  return {
                    path: `/media/${entry.name}`,
                    name: entry.name,
                    kind,
                  };
                })
                .filter((item): item is { path: string; name: string; kind: 'image' | 'video' } => item !== null)
                .sort((a, b) => a.name.localeCompare(b.name));

              return sendJson(res, 200, { ok: true, files });
            }

            if (req.method === 'GET' && pathname === '/styles') {
              const stylesPath = path.resolve(contentRoot, 'pages', 'styles.json');
              let styles: StyleOverridesMap = {};
              try {
                const raw = await fs.readFile(stylesPath, 'utf8');
                styles = JSON.parse(raw) as StyleOverridesMap;
              } catch {
                styles = {};
              }
              return sendJson(res, 200, { ok: true, styles });
            }

            if (req.method === 'POST' && pathname === '/save') {
              const body = await readJsonBody<{
                changes?: SaveChange[];
                styleChanges?: Record<string, StyleOverride | null>;
              }>(req, 2 * 1024 * 1024);
              const changes = Array.isArray(body?.changes) ? body.changes : [];
              const styleChanges =
                body?.styleChanges &&
                typeof body.styleChanges === 'object' &&
                !Array.isArray(body.styleChanges)
                  ? body.styleChanges
                  : null;
              const styleEntries = styleChanges ? Object.entries(styleChanges) : [];

              if (changes.length === 0 && styleEntries.length === 0) {
                return sendJson(res, 400, { ok: false, error: 'Nessuna modifica ricevuta.' });
              }

              const byFile = new Map<string, { resolved: string; items: SaveChange[] }>();
              for (const item of changes) {
                if (!item || typeof item.field !== 'string') {
                  return sendJson(res, 400, { ok: false, error: 'Formato modifica non valido.' });
                }
                const resolved = resolveContentFile(contentRoot, item.file);
                if (!resolved) {
                  return sendJson(res, 400, { ok: false, error: `Percorso file non consentito: ${item.file}` });
                }
                const group = byFile.get(item.file) ?? { resolved, items: [] };
                group.items.push(item);
                byFile.set(item.file, group);
              }

              const savedFiles: string[] = [];

              for (const [relFile, group] of byFile.entries()) {
                const ext = path.extname(group.resolved).toLowerCase();
                const raw = await fs.readFile(group.resolved, 'utf8');

                if (ext === '.json') {
                  const data = JSON.parse(raw) as Record<string, unknown>;
                  for (const item of group.items) {
                    setJsonPath(data, item.field, item.value);
                  }
                  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
                  const formatted = JSON.stringify(data, null, 2).replace(/\n/g, eol) + eol;
                  await fs.writeFile(group.resolved, formatted, 'utf8');
                } else {
                  const match = raw.match(/^---(\r?\n)([\s\S]*?)\1---(\r?\n[\s\S]*)?$/);
                  if (!match) {
                    return sendJson(res, 400, {
                      ok: false,
                      error: `Frontmatter YAML non trovato in ${relFile}.`,
                    });
                  }
                  const eol = match[1];
                  const frontmatterRaw = match[2];
                  let bodyRest = match[3] ?? eol;

                  const fmItems = group.items.filter((i) => i.field !== '__body');
                  const bodyItems = group.items.filter((i) => i.field === '__body');

                  let updatedFrontmatter = frontmatterRaw;
                  if (fmItems.length > 0) {
                    const doc = parseDocument(frontmatterRaw);
                    for (const item of fmItems) {
                      const rawParts = item.field.split('.');
                      if (rawParts.some((p) => !p || FORBIDDEN_KEYS.has(p))) {
                        return sendJson(res, 400, { ok: false, error: `Campo non valido: ${item.field}` });
                      }
                      const yamlParts = rawParts.map((p) => (/^\d+$/.test(p) ? Number(p) : p));
                      doc.setIn(yamlParts, item.value);
                    }
                    updatedFrontmatter = doc
                      .toString({ lineWidth: 0 })
                      .replace(/\r?\n$/, '')
                      .replace(/\r?\n/g, eol);
                  }

                  if (bodyItems.length > 0) {
                    const latestBody = String(bodyItems[bodyItems.length - 1].value ?? '').trim();
                    bodyRest = latestBody
                      ? `${eol}${eol}${latestBody.replace(/\r?\n/g, eol)}${eol}`
                      : eol;
                  }

                  const rebuilt = `---${eol}${updatedFrontmatter}${eol}---${bodyRest}`;
                  await fs.writeFile(group.resolved, rebuilt, 'utf8');
                }

                savedFiles.push(relFile);
              }

              if (styleEntries.length > 0) {
                const stylesPath = path.resolve(contentRoot, 'pages', 'styles.json');
                let currentStyles: StyleOverridesMap = {};
                let eol = '\n';
                try {
                  const rawStyles = await fs.readFile(stylesPath, 'utf8');
                  if (rawStyles.includes('\r\n')) eol = '\r\n';
                  currentStyles = JSON.parse(rawStyles) as StyleOverridesMap;
                } catch {
                  currentStyles = {};
                }

                for (const [id, rawVal] of styleEntries) {
                  if (!VALID_STYLE_ID_RE.test(id)) {
                    return sendJson(res, 400, {
                      ok: false,
                      error: `Identificatore stile non valido: ${id}`,
                    });
                  }
                  if (rawVal === null) {
                    delete currentStyles[id];
                  } else {
                    const sanitized = sanitizeStyleOverride(rawVal);
                    if (!sanitized) {
                      delete currentStyles[id];
                    } else {
                      currentStyles[id] = sanitized;
                    }
                  }
                }

                await fs.mkdir(path.dirname(stylesPath), { recursive: true });
                const formattedStyles =
                  JSON.stringify(currentStyles, null, 2).replace(/\n/g, eol) + eol;
                await fs.writeFile(stylesPath, formattedStyles, 'utf8');
                savedFiles.push('pages/styles.json');
              }

              return sendJson(res, 200, { ok: true, savedFiles });
            }

            if (req.method === 'POST' && pathname === '/upload') {
              const body = await readJsonBody<{ filename?: string; dataBase64?: string }>(
                req,
                20 * 1024 * 1024
              );
              if (!body?.filename || !body?.dataBase64) {
                return sendJson(res, 400, { ok: false, error: 'File o dati mancanti.' });
              }

              const parsed = sanitizeFilename(body.filename);
              if (!parsed) {
                return sendJson(res, 400, {
                  ok: false,
                  error: 'Estensione immagine non supportata (usa webp, png, jpg, avif, gif o svg).',
                });
              }

              await fs.mkdir(mediaRoot, { recursive: true });
              let candidate = `${parsed.stem}${parsed.ext}`;
              let targetPath = path.resolve(mediaRoot, candidate);
              let counter = 2;

              while (await fileExists(targetPath)) {
                candidate = `${parsed.stem}-${counter}${parsed.ext}`;
                targetPath = path.resolve(mediaRoot, candidate);
                counter++;
              }

              if (!targetPath.startsWith(mediaRoot + path.sep)) {
                return sendJson(res, 400, { ok: false, error: 'Percorso destinazione non valido.' });
              }

              const cleanBase64 = body.dataBase64.replace(/^data:[^;]+;base64,/, '');
              const buffer = Buffer.from(cleanBase64, 'base64');
              if (buffer.length === 0) {
                return sendJson(res, 400, { ok: false, error: 'Immagine vuota.' });
              }

              await fs.writeFile(targetPath, buffer);
              return sendJson(res, 200, {
                ok: true,
                path: `/media/${candidate}`,
                name: candidate,
              });
            }

            return next();
          } catch (err) {
            const message = err instanceof Error ? err.message : 'Errore interno editor.';
            return sendJson(res, 500, { ok: false, error: message });
          }
        });
      },
    },
  };
}
