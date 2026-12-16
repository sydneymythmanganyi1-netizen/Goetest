import { GameProject, RuntimeGameState } from '../types/game';

const DB_NAME = 'chancery_offline_db';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_SAVES = 'saves';
const LS_PROJECTS_KEY = 'chancery_projects_v1';
const LS_SAVES_KEY = 'chancery_saves_v1';
const LS_ACTIVE_PROJECT_KEY = 'chancery_active_project_v1';

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function openDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
          db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_SAVES)) {
          db.createObjectStore(STORE_SAVES, { keyPath: 'projectId' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadAllProjects(): Promise<GameProject[]> {
  const db = await openDB();
  if (db) {
    try {
      const items = await new Promise<GameProject[]>((resolve, reject) => {
        const tx = db.transaction(STORE_PROJECTS, 'readonly');
        const store = tx.objectStore(STORE_PROJECTS);
        const req = store.getAll();
        req.onsuccess = () => resolve((req.result as GameProject[]) || []);
        req.onerror = () => reject(req.error);
      });
      if (items.length > 0) {
        return items.sort((a, b) => b.updatedAt - a.updatedAt);
      }
    } catch {
      // Fallback to localStorage below
    }
  }
  try {
    const raw = localStorage.getItem(LS_PROJECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GameProject[];
      return parsed.sort((a, b) => b.updatedAt - a.updatedAt);
    }
  } catch {
    // ignore
  }
  return [];
}

export async function saveProjectToStorage(project: GameProject): Promise<void> {
  const updated = { ...project, updatedAt: Date.now() };
  const db = await openDB();
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_PROJECTS, 'readwrite');
        tx.objectStore(STORE_PROJECTS).put(updated);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // continue to fallback
    }
  }
  try {
    const raw = localStorage.getItem(LS_PROJECTS_KEY);
    const list: GameProject[] = raw ? JSON.parse(raw) : [];
    const idx = list.findIndex((p) => p.id === updated.id);
    if (idx >= 0) list[idx] = updated;
    else list.push(updated);
    localStorage.setItem(LS_PROJECTS_KEY, JSON.stringify(list));
  } catch {
    // LocalStorage quota might be full when many large images are embedded; IndexedDB handles primary storage.
  }
}

export async function removeProjectPermanently(projectId: string): Promise<void> {
  const db = await openDB();
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_PROJECTS, 'readwrite');
        tx.objectStore(STORE_PROJECTS).delete(projectId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // ignore
    }
  }
  try {
    const raw = localStorage.getItem(LS_PROJECTS_KEY);
    if (raw) {
      const list = (JSON.parse(raw) as GameProject[]).filter((p) => p.id !== projectId);
      localStorage.setItem(LS_PROJECTS_KEY, JSON.stringify(list));
    }
  } catch {
    // ignore
  }
}

export async function saveRuntimeState(state: RuntimeGameState): Promise<void> {
  const db = await openDB();
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_SAVES, 'readwrite');
        tx.objectStore(STORE_SAVES).put(state);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // ignore
    }
  }
  try {
    const raw = localStorage.getItem(LS_SAVES_KEY);
    const map: Record<string, RuntimeGameState> = raw ? JSON.parse(raw) : {};
    map[state.projectId] = state;
    localStorage.setItem(LS_SAVES_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export async function loadRuntimeState(projectId: string): Promise<RuntimeGameState | null> {
  const db = await openDB();
  if (db) {
    try {
      const found = await new Promise<RuntimeGameState | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE_SAVES, 'readonly');
        const req = tx.objectStore(STORE_SAVES).get(projectId);
        req.onsuccess = () => resolve(req.result as RuntimeGameState | undefined);
        req.onerror = () => reject(req.error);
      });
      if (found) return found;
    } catch {
      // ignore
    }
  }
  try {
    const raw = localStorage.getItem(LS_SAVES_KEY);
    if (raw) {
      const map = JSON.parse(raw) as Record<string, RuntimeGameState>;
      return map[projectId] || null;
    }
  } catch {
    // ignore
  }
  return null;
}

export async function clearRuntimeState(projectId: string): Promise<void> {
  const db = await openDB();
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_SAVES, 'readwrite');
        tx.objectStore(STORE_SAVES).delete(projectId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // ignore
    }
  }
  try {
    const raw = localStorage.getItem(LS_SAVES_KEY);
    if (raw) {
      const map = JSON.parse(raw) as Record<string, RuntimeGameState>;
      delete map[projectId];
      localStorage.setItem(LS_SAVES_KEY, JSON.stringify(map));
    }
  } catch {
    // ignore
  }
}

export function getActiveProjectId(): string | null {
  try {
    return localStorage.getItem(LS_ACTIVE_PROJECT_KEY);
  } catch {
    return null;
  }
}

export function setActiveProjectId(id: string): void {
  try {
    localStorage.setItem(LS_ACTIVE_PROJECT_KEY, id);
  } catch {
    // ignore
  }
}

/**
 * Converts a local uploaded image File into a resized, compressed DataURL
 * so everything works 100% offline in IndexedDB and standalone HTML exports.
 */
export function fileToDataUrl(
  file: File,
  maxDim = 640,
  quality = 0.86,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/webp', quality));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export const compressImageFileToDataUrl = fileToDataUrl;

/**
 * Converts local static asset paths (like /src/assets/images/...) into inline base64 DataURLs
 * so exported HTML files remain 100% self-contained offline.
 */
export async function urlToDataUrl(url?: string): Promise<string | undefined> {
  if (!url) return undefined;
  if (url.startsWith('data:')) return url;
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}
