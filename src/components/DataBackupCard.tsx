import React, { useState, useRef, useEffect } from 'react';
import { Download, Upload, Share2, Copy, Check, ShieldCheck, FileJson, ClipboardPaste, AlertCircle } from 'lucide-react';
import {
  getBackupSummary,
  downloadBackupFile,
  canShareBackupFile,
  shareBackupFile,
  createBackupPayload,
  parseAndValidateBackup,
  applyBackup,
  AppBackupPayload,
  BackupSummary
} from '../utils/backup';
import { toast } from '../hooks/useToast';

export default function DataBackupCard() {
  const [summary, setSummary] = useState<BackupSummary>(() => getBackupSummary());
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);
  const [pendingRestore, setPendingRestore] = useState<{
    payload: AppBackupPayload;
    summary: BackupSummary;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCanShare(canShareBackupFile());
    const refresh = () => setSummary(getBackupSummary());
    window.addEventListener('app-data-restored', refresh);
    return () => window.removeEventListener('app-data-restored', refresh);
  }, []);

  const handleDownload = () => {
    try {
      const { fileName } = downloadBackupFile();
      toast.success(`Резервная копия сохранена: ${fileName}`);
    } catch {
      toast.error('Не удалось скачать файл. Попробуйте скопировать копию текстом.');
    }
  };

  const handleShare = async () => {
    try {
      const shared = await shareBackupFile();
      if (shared) {
        toast.success('Резервная копия отправлена');
      } else {
        handleDownload();
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        handleDownload();
      }
    }
  };

  const handleCopyText = async () => {
    try {
      const { json } = createBackupPayload();
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(json);
      } else {
        const ta = document.createElement('textarea');
        ta.value = json;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      toast.success('Резервная копия скопирована в буфер обмена');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('Не удалось скопировать текст резервной копии.');
    }
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    setParseError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseAndValidateBackup(text);
      if (result.ok && result.payload && result.summary) {
        setPendingRestore({ payload: result.payload, summary: result.summary });
      } else {
        const msg = result.error || 'Некорректный файл резервной копии.';
        setParseError(msg);
        toast.error(msg);
      }
    };
    reader.onerror = () => {
      const msg = 'Не удалось прочитать выбранный файл.';
      setParseError(msg);
      toast.error(msg);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleParsePastedText = () => {
    setParseError(null);
    const result = parseAndValidateBackup(pasteText);
    if (result.ok && result.payload && result.summary) {
      setPendingRestore({ payload: result.payload, summary: result.summary });
      setShowPasteBox(false);
      setPasteText('');
    } else {
      const msg = result.error || 'Некорректный текст резервной копии.';
      setParseError(msg);
      toast.error(msg);
    }
  };

  const handleConfirmRestore = (mode: 'merge' | 'replace') => {
    if (!pendingRestore) return;
    try {
      const updated = applyBackup(pendingRestore.payload, mode);
      setSummary(updated);
      setPendingRestore(null);
      setParseError(null);
      toast.success(
        mode === 'merge'
          ? 'Записи успешно объединены и восстановлены!'
          : 'Все записи полностью восстановлены из копии!'
      );
    } catch {
      toast.error('Не удалось сохранить восстановленные записи в память устройства.');
    }
  };

  const formatBackupDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return iso;
    }
  };

  return (
    <div
      id="backup"
      className="bg-[var(--color-parchment)] border border-[var(--color-cinnabar)]/20 p-6 rounded-2xl shadow-sm space-y-5"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-[var(--color-cinnabar)]/10 rounded-xl flex items-center justify-center text-[var(--color-cinnabar)] shrink-0">
          <ShieldCheck size={22} />
        </div>
        <div>
          <h3 className="font-izhitsa text-xl text-[var(--color-cinnabar)] leading-tight">
            Резервная копия ваших записей
          </h3>
          <p className="text-xs text-[var(--color-ink)]/70 font-sans mt-1 leading-relaxed">
            Сохраните копию перед переустановкой приложения или для переноса на другой смартфон. Все данные остаются только у вас.
          </p>
        </div>
      </div>

      {/* Live Summary of Stored Records */}
      <div className="bg-white/50 border border-[var(--color-ink)]/10 rounded-xl p-3.5">
        <p className="text-[11px] uppercase tracking-wider font-sans font-semibold text-[var(--color-ink)]/50 mb-2">
          Сейчас сохранено на этом устройстве:
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-sans">
          <div className="bg-[var(--color-parchment)]/70 rounded-lg px-2.5 py-2 flex items-center justify-between">
            <span className="text-[var(--color-ink)]/70">Отмеч. грехи</span>
            <strong className="text-[var(--color-cinnabar)]">{summary.selectedSinsCount}</strong>
          </div>
          <div className="bg-[var(--color-parchment)]/70 rounded-lg px-2.5 py-2 flex items-center justify-between">
            <span className="text-[var(--color-ink)]/70">Свои грехи</span>
            <strong className="text-[var(--color-cinnabar)]">{summary.customSinsCount}</strong>
          </div>
          <div className="bg-[var(--color-parchment)]/70 rounded-lg px-2.5 py-2 flex items-center justify-between">
            <span className="text-[var(--color-ink)]/70">Заметки</span>
            <strong className="text-[var(--color-cinnabar)]">{summary.notesCount}</strong>
          </div>
          <div className="bg-[var(--color-parchment)]/70 rounded-lg px-2.5 py-2 flex items-center justify-between">
            <span className="text-[var(--color-ink)]/70">Услаждения</span>
            <strong className="text-[var(--color-cinnabar)]">{summary.temptationsCount}</strong>
          </div>
          <div className="bg-[var(--color-parchment)]/70 rounded-lg px-2.5 py-2 flex items-center justify-between">
            <span className="text-[var(--color-ink)]/70">Закладки</span>
            <strong className="text-[var(--color-cinnabar)]">{summary.bookmarksCount}</strong>
          </div>
          <div className="bg-[var(--color-parchment)]/70 rounded-lg px-2.5 py-2 flex items-center justify-between">
            <span className="text-[var(--color-ink)]/70">Напоминания</span>
            <strong className="text-[var(--color-cinnabar)]">{summary.hasReminders ? 'Да' : '—'}</strong>
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={handleDownload}
          className="w-full py-3.5 px-4 bg-[var(--color-cinnabar)] text-white rounded-xl font-izhitsa text-base shadow-sm hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download size={18} />
          <span>Сохранить копию в файл (.json)</span>
        </button>

        <div className={`grid gap-2 ${canShare ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {canShare && (
            <button
              type="button"
              onClick={handleShare}
              className="py-2.5 px-3 bg-white/70 border border-[var(--color-cinnabar)]/25 text-[var(--color-cinnabar)] rounded-xl text-xs font-sans font-semibold hover:bg-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Share2 size={15} />
              <span>Отправить файл</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyText}
            className="py-2.5 px-3 bg-white/70 border border-[var(--color-ink)]/15 text-[var(--color-ink)]/80 rounded-xl text-xs font-sans font-semibold hover:bg-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
            <span>{copied ? 'Скопировано' : 'Скопировать текстом'}</span>
          </button>
        </div>
      </div>

      {/* Import Section */}
      <div className="pt-3 border-t border-[var(--color-cinnabar)]/10 space-y-2.5">
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileSelected}
          className="hidden"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="py-3 px-4 bg-white/80 border border-[var(--color-cinnabar)]/30 text-[var(--color-cinnabar)] rounded-xl font-izhitsa text-base hover:bg-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Upload size={17} />
            <span>Восстановить из файла</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowPasteBox(prev => !prev);
              setParseError(null);
            }}
            className="py-3 px-4 bg-white/50 border border-[var(--color-ink)]/15 text-[var(--color-ink)]/80 rounded-xl text-xs font-sans font-semibold hover:bg-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ClipboardPaste size={15} />
            <span>Вставить из буфера</span>
          </button>
        </div>

        {showPasteBox && (
          <div className="bg-white/70 border border-[var(--color-ink)]/15 rounded-xl p-3 space-y-2.5">
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              rows={4}
              placeholder="Вставьте сюда ранее скопированный текст резервной копии..."
              className="w-full text-xs font-mono bg-white border border-[var(--color-ink)]/15 rounded-lg p-2.5 focus:outline-none focus:border-[var(--color-cinnabar)]"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleParsePastedText}
                disabled={!pasteText.trim()}
                className="flex-1 py-2 bg-[var(--color-cinnabar)] text-white rounded-lg text-xs font-sans font-semibold disabled:opacity-40 cursor-pointer"
              >
                Проверить копию
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPasteBox(false);
                  setPasteText('');
                }}
                className="px-3 py-2 bg-black/5 text-[var(--color-ink)]/70 rounded-lg text-xs font-sans cursor-pointer"
              >
                Отмена
              </button>
            </div>
          </div>
        )}

        {parseError && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-sans">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{parseError}</span>
          </div>
        )}

        {/* Restore Preview & Confirmation */}
        {pendingRestore && (
          <div className="bg-amber-50/90 border border-[var(--color-cinnabar)]/25 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-[var(--color-cinnabar)]">
              <FileJson size={18} />
              <span className="font-izhitsa text-base">Найдена резервная копия</span>
            </div>
            <p className="text-xs font-sans text-[var(--color-ink)]/75">
              Дата создания: <strong>{formatBackupDate(pendingRestore.payload.exportedAt)}</strong>
            </p>
            <ul className="text-xs font-sans text-[var(--color-ink)]/80 space-y-1 bg-white/70 rounded-lg p-2.5">
              <li>• Отмеченных грехов: <strong>{pendingRestore.summary.selectedSinsCount}</strong></li>
              <li>• Своих грехов: <strong>{pendingRestore.summary.customSinsCount}</strong></li>
              <li>• Заметок к грехам: <strong>{pendingRestore.summary.notesCount}</strong></li>
              <li>• Записей по услаждениям: <strong>{pendingRestore.summary.temptationsCount}</strong></li>
              <li>• Закладок: <strong>{pendingRestore.summary.bookmarksCount}</strong></li>
            </ul>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleConfirmRestore('merge')}
                className="w-full py-2.5 bg-[var(--color-cinnabar)] text-white rounded-xl font-izhitsa text-sm shadow-xs hover:brightness-110 cursor-pointer"
              >
                Объединить с текущими (рекомендуется)
              </button>
              <button
                type="button"
                onClick={() => handleConfirmRestore('replace')}
                className="w-full py-2 bg-white border border-[var(--color-cinnabar)]/30 text-[var(--color-cinnabar)] rounded-xl text-xs font-sans font-semibold hover:bg-red-50 cursor-pointer"
              >
                Полностью заменить текущие записи
              </button>
              <button
                type="button"
                onClick={() => setPendingRestore(null)}
                className="w-full py-1.5 text-xs font-sans text-[var(--color-ink)]/60 hover:text-[var(--color-ink)] cursor-pointer"
              >
                Отмена
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
