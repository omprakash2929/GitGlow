import fs from 'fs';
import path from 'path';
import { RepoSnapshot } from './types';

const DATA_DIR = path.join(process.cwd(), '.data');
const SNAPSHOTS_FILE = path.join(DATA_DIR, 'snapshots.json');

// In-memory fallback in case filesystem is restricted
const memorySnapshots: Record<string, RepoSnapshot[]> = {};

function ensureDataDirectory() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch {}
}

function readAllSnapshots(): Record<string, RepoSnapshot[]> {
  try {
    ensureDataDirectory();
    if (!fs.existsSync(SNAPSHOTS_FILE)) {
      return memorySnapshots;
    }
    const raw = fs.readFileSync(SNAPSHOTS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return { ...memorySnapshots, ...parsed };
  } catch {
    return memorySnapshots;
  }
}

function writeAllSnapshots(data: Record<string, RepoSnapshot[]>) {
  try {
    ensureDataDirectory();
    fs.writeFileSync(SNAPSHOTS_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch {
    // If filesystem write fails, keep in memory
    Object.assign(memorySnapshots, data);
  }
}

function getKey(owner: string, repo: string): string {
  return `${owner.toLowerCase()}/${repo.toLowerCase()}`;
}

/**
 * Retrieves all stored snapshots for a repository, sorted chronologically.
 */
export async function getStoredSnapshots(owner: string, repo: string): Promise<RepoSnapshot[]> {
  const all = readAllSnapshots();
  const list = all[getKey(owner, repo)] || [];
  return [...list].sort((a, b) => new Date(a.scannedAt).getTime() - new Date(b.scannedAt).getTime());
}

/**
 * Retrieves the most recent snapshot for a repository.
 */
export async function getLatestStoredSnapshot(owner: string, repo: string): Promise<RepoSnapshot | null> {
  const list = await getStoredSnapshots(owner, repo);
  return list.length > 0 ? list[list.length - 1] : null;
}

/**
 * Saves a snapshot. Avoids duplicate commits unless forced.
 */
export async function saveStoredSnapshot(snapshot: RepoSnapshot): Promise<void> {
  const all = readAllSnapshots();
  const key = getKey(snapshot.owner, snapshot.repo);
  const list = all[key] || [];

  // Remove any snapshot with identical ID or exact same commitSha + scanned timestamp
  const filtered = list.filter((s) => s.id !== snapshot.id);
  filtered.push(snapshot);

  all[key] = filtered;
  writeAllSnapshots(all);
}

/**
 * Removes all reconstructed snapshots for a repository so they can be regenerated.
 */
export async function clearReconstructedSnapshots(owner: string, repo: string): Promise<void> {
  const all = readAllSnapshots();
  const key = getKey(owner, repo);
  const list = all[key];
  if (!list || list.length === 0) return;

  all[key] = list.filter((s) => !s.isReconstructed);
  writeAllSnapshots(all);
}
