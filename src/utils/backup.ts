import type { Sin } from '../store';
import type { Temptation } from '../components/TemptationTracker';
import type { ReminderSettings } from './reminderEngine';

export const BACKUP_SCHEMA = 'pomoshch-kayushchimsya-backup';
export const BACKUP_FORMAT_VERSION = 1;
const MAX_BACKUP_BYTES = 2 * 1024 * 1024; // 2 MB safety cap

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export interface AppBackupData {
  p_sins: Record<string, boolean>;
  p_notes: Record<string, string>;
  p_user_sins: Sin[];
  pravoslav_temptations: Temptation[];
  p_bookmarks: Record<string, string>;
  ortho_holiday_reminders_v1?: ReminderSettings;
}

export interface AppBackupPayload {
  schema: typeof BACKUP_SCHEMA;
  version: number;
  exportedAt: string;
  data: AppBackupData;
}

export interface BackupSummary {
  selectedSinsCount: number;
  notesCount: number;
  customSinsCount: number;
  temptationsCount: number;
  bookmarksCount: number;
  hasReminders: boolean;
  totalItems: number;
}

function readJsonKey<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function sanitizeBooleanRecord(input: unknown): Record<string, boolean> {
  const result: Record<string, boolean> = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return result;
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(k)) continue;
    if (typeof v === 'boolean' && v) {
      result[k] = true;
    }
  }
  return result;
}

function sanitizeStringRecord(input: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return result;
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(k)) continue;
    if (typeof v === 'string' && v.trim().length > 0) {
      result[k] = v;
    }
  }
  return result;
}

const VALID_PASSIONS = new Set([
  'Чревоугодие',
  'Блуд',
  'Сребролюбие',
  'Гнев',
  'Печаль',
  'Уныние',
  'Тщеславие',
  'Гордость'
]);

const VALID_SEVERITIES = new Set(['Смертный', 'Тяжкий', 'Простительный']);

function sanitizeCustomSins(input: unknown): Sin[] {
  if (!Array.isArray(input)) return [];
  const valid: Sin[] = [];
  for (const item of input) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.id === 'string' &&
      typeof obj.title === 'string' &&
      obj.title.trim() &&
      typeof obj.passion === 'string' &&
      VALID_PASSIONS.has(obj.passion)
    ) {
      const severity =
        typeof obj.severity === 'string' && VALID_SEVERITIES.has(obj.severity)
          ? (obj.severity as Sin['severity'])
          : 'Тяжкий';
      valid.push({
        id: obj.id,
        passion: obj.passion as Sin['passion'],
        title: obj.title,
        description: typeof obj.description === 'string' ? obj.description : '',
        severity,
        isCustom: true
      });
    }
  }
  return valid;
}

const VALID_TEMPTATION_STATUSES = new Set(['stopped', 'less', 'often', 'custom']);

function sanitizeTemptations(input: unknown): Temptation[] {
  if (!Array.isArray(input)) return [];
  const valid: Temptation[] = [];
  for (const item of input) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if (typeof obj.id === 'string' && typeof obj.name === 'string' && obj.name.trim()) {
      const status =
        typeof obj.status === 'string' && VALID_TEMPTATION_STATUSES.has(obj.status)
          ? (obj.status as Temptation['status'])
          : 'often';
      valid.push({
        id: obj.id,
        name: obj.name,
        explanation: typeof obj.explanation === 'string' ? obj.explanation : '',
        status,
        customStatusText: typeof obj.customStatusText === 'string' ? obj.customStatusText : undefined,
        createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString()
      });
    }
  }
  return valid;
}

function sanitizeReminderSettings(input: unknown): ReminderSettings | undefined {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return undefined;
  const obj = input as Record<string, unknown>;
  const validSounds = new Set(['blagovest', 'prazdnichny', 'trezvon', 'soft', 'bilo']);
  return {
    enabled: Boolean(obj.enabled),
    notifyToday: obj.notifyToday !== false,
    notify1Day: obj.notify1Day !== false,
    notify3Days: Boolean(obj.notify3Days),
    notify7Days: Boolean(obj.notify7Days),
    soundEnabled: obj.soundEnabled !== false,
    soundType:
      typeof obj.soundType === 'string' && validSounds.has(obj.soundType)
        ? (obj.soundType as ReminderSettings['soundType'])
        : 'blagovest',
    twelveFeasts: obj.twelveFeasts !== false,
    greatFeasts: obj.greatFeasts !== false,
    fasts: obj.fasts !== false,
    lastNotifiedDate: typeof obj.lastNotifiedDate === 'string' ? obj.lastNotifiedDate : ''
  };
}

export function readCurrentUserData(): AppBackupData {
  const remindersRaw = readJsonKey<unknown>('ortho_holiday_reminders_v1', undefined);
  return {
    p_sins: sanitizeBooleanRecord(readJsonKey<unknown>('p_sins', {})),
    p_notes: sanitizeStringRecord(readJsonKey<unknown>('p_notes', {})),
    p_user_sins: sanitizeCustomSins(readJsonKey<unknown>('p_user_sins', [])),
    pravoslav_temptations: sanitizeTemptations(readJsonKey<unknown>('pravoslav_temptations', [])),
    p_bookmarks: sanitizeStringRecord(readJsonKey<unknown>('p_bookmarks', {})),
    ortho_holiday_reminders_v1: sanitizeReminderSettings(remindersRaw)
  };
}

export function getBackupSummary(data?: AppBackupData): BackupSummary {
  const source = data || readCurrentUserData();
  const selectedSinsCount = Object.values(source.p_sins).filter(Boolean).length;
  const notesCount = Object.values(source.p_notes).filter(v => v.trim().length > 0).length;
  const customSinsCount = source.p_user_sins.length;
  const temptationsCount = source.pravoslav_temptations.length;
  const bookmarksCount = Object.keys(source.p_bookmarks).length;
  const hasReminders = Boolean(source.ortho_holiday_reminders_v1);
  return {
    selectedSinsCount,
    notesCount,
    customSinsCount,
    temptationsCount,
    bookmarksCount,
    hasReminders,
    totalItems: selectedSinsCount + notesCount + customSinsCount + temptationsCount + bookmarksCount
  };
}

export function createBackupPayload(): { payload: AppBackupPayload; json: string; fileName: string } {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const payload: AppBackupPayload = {
    schema: BACKUP_SCHEMA,
    version: BACKUP_FORMAT_VERSION,
    exportedAt: now.toISOString(),
    data: readCurrentUserData()
  };
  return {
    payload,
    json: JSON.stringify(payload, null, 2),
    fileName: `pomoshch-kayushchimsya-backup-${y}-${m}-${d}.json`
  };
}

export function downloadBackupFile(): { fileName: string; summary: BackupSummary } {
  const { payload, json, fileName } = createBackupPayload();
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
  return { fileName, summary: getBackupSummary(payload.data) };
}

export function canShareBackupFile(): boolean {
  try {
    if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) return false;
    const testFile = new File(['{}'], 'backup.json', { type: 'application/json' });
    return navigator.canShare({ files: [testFile] });
  } catch {
    return false;
  }
}

export async function shareBackupFile(): Promise<boolean> {
  const { json, fileName } = createBackupPayload();
  const file = new File([json], fileName, { type: 'application/json' });
  if (!navigator.share || !navigator.canShare?.({ files: [file] })) {
    return false;
  }
  await navigator.share({
    title: 'Резервная копия «Помощь кающимся»',
    text: 'Резервная копия записей (грехи, заметки, услаждения, закладки).',
    files: [file]
  });
  return true;
}

export interface ParseBackupResult {
  ok: boolean;
  payload?: AppBackupPayload;
  summary?: BackupSummary;
  error?: string;
}

export function parseAndValidateBackup(rawText: string): ParseBackupResult {
  if (!rawText || typeof rawText !== 'string') {
    return { ok: false, error: 'Файл резервной копии пуст.' };
  }
  if (rawText.length > MAX_BACKUP_BYTES) {
    return { ok: false, error: 'Файл слишком большой (максимум 2 МБ).' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText.trim());
  } catch {
    return { ok: false, error: 'Не удалось прочитать файл: некорректный формат JSON.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Некорректная структура файла резервной копии.' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.schema !== BACKUP_SCHEMA) {
    return { ok: false, error: 'Этот файл не является резервной копией приложения «Помощь кающимся».' };
  }

  if (!obj.data || typeof obj.data !== 'object' || Array.isArray(obj.data)) {
    return { ok: false, error: 'В файле резервной копии отсутствует раздел с данными.' };
  }

  const rawData = obj.data as Record<string, unknown>;
  const cleanData: AppBackupData = {
    p_sins: sanitizeBooleanRecord(rawData.p_sins),
    p_notes: sanitizeStringRecord(rawData.p_notes),
    p_user_sins: sanitizeCustomSins(rawData.p_user_sins),
    pravoslav_temptations: sanitizeTemptations(rawData.pravoslav_temptations),
    p_bookmarks: sanitizeStringRecord(rawData.p_bookmarks),
    ortho_holiday_reminders_v1: sanitizeReminderSettings(rawData.ortho_holiday_reminders_v1)
  };

  const payload: AppBackupPayload = {
    schema: BACKUP_SCHEMA,
    version: typeof obj.version === 'number' ? obj.version : BACKUP_FORMAT_VERSION,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    data: cleanData
  };

  return {
    ok: true,
    payload,
    summary: getBackupSummary(cleanData)
  };
}

export function applyBackup(payload: AppBackupPayload, mode: 'merge' | 'replace' = 'merge'): BackupSummary {
  const incoming = payload.data;
  const current = readCurrentUserData();

  let nextData: AppBackupData;

  if (mode === 'replace') {
    nextData = incoming;
  } else {
    // Merge mode: preserve all current records and add/update from backup without data loss
    const mergedSins: Record<string, boolean> = { ...current.p_sins, ...incoming.p_sins };
    const mergedNotes: Record<string, string> = { ...current.p_notes, ...incoming.p_notes };
    const mergedBookmarks: Record<string, string> = { ...current.p_bookmarks, ...incoming.p_bookmarks };

    const customSinsMap = new Map<string, Sin>();
    for (const sin of current.p_user_sins) customSinsMap.set(sin.id, sin);
    for (const sin of incoming.p_user_sins) customSinsMap.set(sin.id, sin);

    const temptationsMap = new Map<string, Temptation>();
    for (const t of current.pravoslav_temptations) temptationsMap.set(t.id, t);
    for (const t of incoming.pravoslav_temptations) temptationsMap.set(t.id, t);

    nextData = {
      p_sins: mergedSins,
      p_notes: mergedNotes,
      p_user_sins: Array.from(customSinsMap.values()),
      pravoslav_temptations: Array.from(temptationsMap.values()),
      p_bookmarks: mergedBookmarks,
      ortho_holiday_reminders_v1: incoming.ortho_holiday_reminders_v1 || current.ortho_holiday_reminders_v1
    };
  }

  localStorage.setItem('p_sins', JSON.stringify(nextData.p_sins));
  localStorage.setItem('p_notes', JSON.stringify(nextData.p_notes));
  localStorage.setItem('p_user_sins', JSON.stringify(nextData.p_user_sins));
  localStorage.setItem('pravoslav_temptations', JSON.stringify(nextData.pravoslav_temptations));
  localStorage.setItem('p_bookmarks', JSON.stringify(nextData.p_bookmarks));
  if (nextData.ortho_holiday_reminders_v1) {
    localStorage.setItem('ortho_holiday_reminders_v1', JSON.stringify(nextData.ortho_holiday_reminders_v1));
  }

  window.dispatchEvent(new CustomEvent('app-data-restored'));
  return getBackupSummary(nextData);
}
