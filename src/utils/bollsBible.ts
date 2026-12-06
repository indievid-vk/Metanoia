// Client-side authentic Bible Readings fetcher using free open Bolls Bible API (Synodal translation) with CORS: *
// Guarantees authentic scripture readings in standalone PWAs, mobile devices, and offline/proxyless environments.

export interface BibleVerse {
  pk?: number;
  verse: number;
  chapter?: number;
  text: string;
}

export interface BookMeta {
  id: number;
  title: string;
  abbr: string;
  altAbbrs?: string[];
}

export const BOOK_METAS: Record<string, BookMeta> = {
  // New Testament
  Mt: { id: 40, title: "Евангелие от Матфея", abbr: "Мф." },
  Mk: { id: 41, title: "Евангелие от Марка", abbr: "Мк." },
  Lk: { id: 42, title: "Евангелие от Луки", abbr: "Лк." },
  Jn: { id: 43, title: "Евангелие от Иоанна", abbr: "Ин." },
  Act: { id: 44, title: "Деяния святых апостолов", abbr: "Деян." },
  Rom: { id: 45, title: "Послание к Римлянам", abbr: "Рим." },
  "1Cor": { id: 46, title: "Первое послание к Коринфянам", abbr: "1Кор.", altAbbrs: ["1 Кор."] },
  "2Cor": { id: 47, title: "Второе послание к Коринфянам", abbr: "2Кор.", altAbbrs: ["2 Кор."] },
  Gal: { id: 48, title: "Послание к Галатам", abbr: "Гал." },
  Eph: { id: 49, title: "Послание к Ефесянам", abbr: "Еф." },
  Phil: { id: 50, title: "Послание к Филиппийцам", abbr: "Флп." },
  Col: { id: 51, title: "Послание к Колоссянам", abbr: "Кол." },
  "1Thess": { id: 52, title: "Первое послание к Фессалоникийцам", abbr: "1Фес.", altAbbrs: ["1Сол.", "1 Сол.", "1 Фес."] },
  "1Thes": { id: 52, title: "Первое послание к Фессалоникийцам", abbr: "1Фес.", altAbbrs: ["1Сол.", "1 Сол.", "1 Фес."] },
  "2Thess": { id: 53, title: "Второе послание к Фессалоникийцам", abbr: "2Фес.", altAbbrs: ["2Сол.", "2 Сол.", "2 Фес."] },
  "2Thes": { id: 53, title: "Второе послание к Фессалоникийцам", abbr: "2Фес.", altAbbrs: ["2Сол.", "2 Сол.", "2 Фес."] },
  "1Tim": { id: 54, title: "Первое послание к Тимофею", abbr: "1Тим.", altAbbrs: ["1 Тим."] },
  "2Tim": { id: 55, title: "Второе послание к Тимофею", abbr: "2Тим.", altAbbrs: ["2 Тим."] },
  Tit: { id: 56, title: "Послание к Титу", abbr: "Тит." },
  Phlm: { id: 57, title: "Послание к Филимону", abbr: "Флм." },
  Heb: { id: 58, title: "Послание к Евреям", abbr: "Евр." },
  Hebr: { id: 58, title: "Послание к Евреям", abbr: "Евр." },
  Jas: { id: 59, title: "Соборное послание святого апостола Иакова", abbr: "Иак." },
  "1Pet": { id: 60, title: "Первое соборное послание святого апостола Петра", abbr: "1Пет.", altAbbrs: ["1 Пет."] },
  "2Pet": { id: 61, title: "Второе соборное послание святого апостола Петра", abbr: "2Пет.", altAbbrs: ["2 Пет."] },
  "1Jn": { id: 62, title: "Первое соборное послание святого апостола Иоанна", abbr: "1Ин.", altAbbrs: ["1 Ин."] },
  "2Jn": { id: 63, title: "Второе соборное послание святого апостола Иоанна", abbr: "2Ин.", altAbbrs: ["2 Ин."] },
  "3Jn": { id: 64, title: "Третье соборное послание святого апостола Иоанна", abbr: "3Ин.", altAbbrs: ["3 Ин."] },
  Jud: { id: 65, title: "Соборное послание святого апостола Иуды", abbr: "Иуд." },
  Rev: { id: 66, title: "Откровение святого Иоанна Богослова (Апокалипсис)", abbr: "Откр.", altAbbrs: ["Апок."] },
  Apoc: { id: 66, title: "Откровение святого Иоанна Богослова (Апокалипсис)", abbr: "Откр.", altAbbrs: ["Апок."] },
  // Old Testament Paremias & Prophecies
  Gen: { id: 1, title: "Книга Бытия", abbr: "Быт." },
  Ex: { id: 2, title: "Книга Исход", abbr: "Исх." },
  Lev: { id: 3, title: "Книга Левит", abbr: "Лев." },
  Num: { id: 4, title: "Книга Числа", abbr: "Чис." },
  Deut: { id: 5, title: "Книга Второзаконие", abbr: "Втор." },
  Josh: { id: 6, title: "Книга Иисуса Навина", abbr: "Нав." },
  Judg: { id: 7, title: "Книга Судей", abbr: "Суд." },
  Ruth: { id: 8, title: "Книга Руфь", abbr: "Руфь" },
  "1Sam": { id: 9, title: "Первая книга Царств", abbr: "1Цар.", altAbbrs: ["1 Цар."] },
  "2Sam": { id: 10, title: "Вторая книга Царств", abbr: "2Цар.", altAbbrs: ["2 Цар."] },
  "1Kgs": { id: 11, title: "Третья книга Царств", abbr: "3Цар.", altAbbrs: ["3 Цар."] },
  "2Kgs": { id: 12, title: "Четвертая книга Царств", abbr: "4Цар.", altAbbrs: ["4 Цар."] },
  Job: { id: 18, title: "Книга Иова", abbr: "Иов" },
  Ps: { id: 19, title: "Псалтирь", abbr: "Пс." },
  Prov: { id: 20, title: "Книга притчей Соломоновых", abbr: "Притч." },
  Eccl: { id: 21, title: "Книга Екклесиаста", abbr: "Еккл." },
  Song: { id: 22, title: "Песнь песней Соломона", abbr: "Песн." },
  Isa: { id: 23, title: "Книга пророка Исаии", abbr: "Ис." },
  Jer: { id: 24, title: "Книга пророка Иеремии", abbr: "Иер." },
  Ezek: { id: 26, title: "Книга пророка Иезекииля", abbr: "Иез." },
  Dan: { id: 27, title: "Книга пророка Даниила", abbr: "Дан." },
  Joel: { id: 29, title: "Книга пророка Иоиля", abbr: "Иоил." },
  Jonah: { id: 32, title: "Книга пророка Ионы", abbr: "Ион." },
  Mic: { id: 33, title: "Книга пророка Михея", abbr: "Мих." },
  Hab: { id: 35, title: "Книга пророка Аввакума", abbr: "Авв." },
  Zeph: { id: 36, title: "Книга пророка Софонии", abbr: "Соф." },
  Zech: { id: 38, title: "Книга пророка Захарии", abbr: "Зах." },
  Mal: { id: 39, title: "Книга пророка Малахии", abbr: "Мал." },
  Wis: { id: 70, title: "Книга Премудрости Соломона", abbr: "Прем." },
  Sir: { id: 71, title: "Книга Премудрости Иисуса, сына Сирахова", abbr: "Сир." }
};

const CANONICAL_BOOK_CODE: Record<string, string> = {
  "1Thes": "1Thess",
  "2Thes": "2Thess",
  Hebr: "Heb",
  Apoc: "Rev"
};

export function normalizeScriptureRef(refStr: string): string {
  const clean = refStr.trim().replace(/[–—]/g, "-").replace(/[*.,;]+$/, "");
  const dotIdx = clean.indexOf(".");
  if (dotIdx === -1) return clean;
  const rawCode = clean.slice(0, dotIdx);
  const code = CANONICAL_BOOK_CODE[rawCode] || rawCode;
  const passage = clean.slice(dotIdx + 1).replace(/\s+/g, "");
  return `${code}.${passage}`;
}

export interface PassageSegment {
  startCh: number;
  startV: number;
  endCh: number;
  endV: number;
}

export interface ParsedRef {
  bookInfo: BookMeta;
  segments: PassageSegment[];
  passageDisplay: string;
}

export function parseScriptureRef(refStr: string): ParsedRef | null {
  const cleanRef = normalizeScriptureRef(refStr);
  const dotIdx = cleanRef.indexOf(".");
  if (dotIdx === -1) return null;

  const bookCode = cleanRef.slice(0, dotIdx);
  const passagePart = cleanRef.slice(dotIdx + 1).trim();
  const bookInfo = BOOK_METAS[bookCode];
  if (!bookInfo) return null;

  try {
    const rawParts = passagePart.split(",").map(s => s.trim()).filter(Boolean);
    const segments: PassageSegment[] = [];
    let currentChapter = 1;

    for (const part of rawParts) {
      if (part.includes(":")) {
        // Split ONLY on the first colon so cross-chapter ranges like "2:20-3:8" keep "20-3:8" intact!
        const firstColonIdx = part.indexOf(":");
        const chStr = part.slice(0, firstColonIdx);
        const vRange = part.slice(firstColonIdx + 1);
        currentChapter = parseInt(chStr, 10) || currentChapter;
        if (vRange.includes("-")) {
          const [startVStr, endVStr] = vRange.split("-");
          if (endVStr.includes(":")) {
            // cross chapter e.g. 2:20-3:8 or 7:26-8:2
            const [endChStr, realEndV] = endVStr.split(":");
            const endCh = parseInt(endChStr, 10) || currentChapter;
            segments.push({
              startCh: currentChapter,
              startV: parseInt(startVStr, 10) || 1,
              endCh: endCh,
              endV: parseInt(realEndV, 10) || 999
            });
            currentChapter = endCh;
          } else {
            segments.push({
              startCh: currentChapter,
              startV: parseInt(startVStr, 10) || 1,
              endCh: currentChapter,
              endV: parseInt(endVStr, 10) || 999
            });
          }
        } else {
          const v = parseInt(vRange, 10) || 1;
          segments.push({
            startCh: currentChapter,
            startV: v,
            endCh: currentChapter,
            endV: v
          });
        }
      } else if (part.includes("-")) {
        const [startVStr, endVStr] = part.split("-");
        segments.push({
          startCh: currentChapter,
          startV: parseInt(startVStr, 10) || 1,
          endCh: currentChapter,
          endV: parseInt(endVStr, 10) || 999
        });
      } else {
        const v = parseInt(part, 10) || 1;
        segments.push({
          startCh: currentChapter,
          startV: v,
          endCh: currentChapter,
          endV: v
        });
      }
    }

    if (segments.length === 0) return null;

    return {
      bookInfo,
      segments,
      passageDisplay: passagePart
    };
  } catch {
    return null;
  }
}

// Russian book abbreviation to canonical code map (includes both Фес. and Сол. for Thessalonians)
export const RU_ABBR_TO_CODE: Record<string, string> = {
  "Мф": "Mt", "Мк": "Mk", "Лк": "Lk", "Ин": "Jn", "Деян": "Act",
  "Иак": "Jas", "1Пет": "1Pet", "2Пет": "2Pet", "1Ин": "1Jn", "2Ин": "2Jn", "3Ин": "3Jn",
  "Иуд": "Jud", "Рим": "Rom", "1Кор": "1Cor", "2Кор": "2Cor", "Гал": "Gal",
  "Еф": "Eph", "Флп": "Phil", "Кол": "Col",
  "1Фес": "1Thess", "2Фес": "2Thess",
  "1Сол": "1Thess", "2Сол": "2Thess", "Сол": "1Thess",
  "1Тим": "1Tim", "2Тим": "2Tim", "Тит": "Tit", "Флм": "Phlm", "Евр": "Heb",
  "Откр": "Rev", "Апок": "Rev",
  "Быт": "Gen", "Исх": "Ex", "Лев": "Lev", "Чис": "Num", "Втор": "Deut",
  "Нав": "Josh", "Суд": "Judg", "Руфь": "Ruth", "1Цар": "1Sam", "2Цар": "2Sam",
  "3Цар": "1Kgs", "4Цар": "2Kgs", "Иов": "Job", "Пс": "Ps", "Притч": "Prov",
  "Еккл": "Eccl", "Песн": "Song", "Ис": "Isa", "Иер": "Jer", "Иез": "Ezek",
  "Дан": "Dan", "Иоил": "Joel", "Ион": "Jonah", "Мих": "Mic", "Авв": "Hab",
  "Соф": "Zeph", "Зах": "Zech", "Мал": "Mal", "Прем": "Wis", "Сир": "Sir"
};

// In-memory cache and in-flight request deduplication for chapters
const CHAPTER_MEMORY_CACHE = new Map<string, BibleVerse[]>();
const IN_FLIGHT_CHAPTERS = new Map<string, Promise<BibleVerse[]>>();

async function getChapterVerses(bookId: number, chapter: number): Promise<BibleVerse[]> {
  const cacheKey = `${bookId}-${chapter}`;
  if (CHAPTER_MEMORY_CACHE.has(cacheKey)) {
    return CHAPTER_MEMORY_CACHE.get(cacheKey)!;
  }

  // Try persistent localStorage cache on client
  const storageKey = `ortho_synod_ch_${cacheKey}`;
  if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
    try {
      const cachedStr = localStorage.getItem(storageKey);
      if (cachedStr) {
        const parsed: BibleVerse[] = JSON.parse(cachedStr);
        if (Array.isArray(parsed) && parsed.length > 0) {
          CHAPTER_MEMORY_CACHE.set(cacheKey, parsed);
          return parsed;
        }
      }
    } catch {
      // ignore storage read error
    }
  }

  if (IN_FLIGHT_CHAPTERS.has(cacheKey)) {
    return IN_FLIGHT_CHAPTERS.get(cacheKey)!;
  }

  const fetchPromise = (async () => {
    try {
      const url = `https://bolls.life/get-chapter/SYNOD/${bookId}/${chapter}/`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`Bolls API error: ${res.status}`);
      }
      const data: BibleVerse[] = await res.json();
      CHAPTER_MEMORY_CACHE.set(cacheKey, data);

      if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
        try {
          localStorage.setItem(storageKey, JSON.stringify(data));
        } catch {
          // ignore quota error
        }
      }
      return data;
    } finally {
      IN_FLIGHT_CHAPTERS.delete(cacheKey);
    }
  })();

  IN_FLIGHT_CHAPTERS.set(cacheKey, fetchPromise);
  return fetchPromise;
}

export function extractRefsFromDayTexts(texts?: { text: string; refs?: string[] }[]): string[] {
  if (!texts || texts.length === 0) return [];
  const refs: string[] = [];

  for (const t of texts) {
    if (Array.isArray(t.refs) && t.refs.length > 0) {
      refs.push(...t.refs);
    }
    if (t.text) {
      // 1. Azbyka bibref links: href="https://azbyka.ru/biblia/?Jn.10:9-16"
      const linkMatches = [...t.text.matchAll(/href="https:\/\/azbyka\.ru\/biblia\/\?([^"#]+)"/g)];
      for (const m of linkMatches) {
        refs.push(decodeURIComponent(m[1]));
      }
      // 2. Latin abbreviations: e.g. Jn.10:9-16, 1Thes.2:20-3:8, Lk.18:15-17,26-30
      const rawMatches = [...t.text.matchAll(/\b([1-3]?[A-Za-z]+)\.(\d+:\d+(?:[–-]\d+(?::\d+)?)?(?:,\s*\d+(?::\d+)?(?:[–-]\d+(?::\d+)?)?)*)/g)];
      for (const m of rawMatches) {
        refs.push(`${m[1]}.${m[2].replace(/\s+/g, '')}`);
      }
      // 3. Russian abbreviations: e.g. 1Сол.2:20-3:8, 1Фес. 2:20–3:8, Ин. 10:9–16, Лк.18:15-17,26-30
      const cleanPlain = t.text.replace(/&ndash;/g, "-").replace(/&nbsp;/g, " ").replace(/<[^>]+>/g, " ");
      const ruMatches = [...cleanPlain.matchAll(/(?:^|[\s(;—–-])([1-4]?\s*[А-ЯЁ][а-яё]+)\.\s*(\d+:\d+(?:\s*[–-]\s*\d+(?::\d+)?)?(?:\s*,\s*\d+(?::\d+)?(?:\s*[–-]\s*\d+(?::\d+)?)?)*)/g)];
      for (const m of ruMatches) {
        const ruBook = m[1].replace(/\s+/g, "");
        const code = RU_ABBR_TO_CODE[ruBook];
        if (code) {
          refs.push(`${code}.${m[2].replace(/\s+/g, '')}`);
        }
      }
    }
  }

  return Array.from(new Set(refs.map(r => normalizeScriptureRef(r)).filter(Boolean)));
}

// In-memory cache for fetched reading cards by normalized ref
const REF_CARD_MEMORY_CACHE = new Map<string, BibleVerse[]>();

function buildVerseNumbers(startV: number, endV: number): number[] {
  const safeStart = Math.max(1, startV || 1);
  const safeEnd = Math.min(safeStart + 80, Math.max(safeStart, endV || safeStart));
  const arr: number[] = [];
  for (let v = safeStart; v <= safeEnd; v++) {
    arr.push(v);
  }
  return arr;
}

export async function fetchReadingsFromRefs(
  refs: string[],
  rawHtmlSummary: string = ""
): Promise<string> {
  const seenRefs = new Set<string>();
  const validParsed: { cleanRef: string; parsed: ParsedRef }[] = [];

  for (const rawRef of refs) {
    const cleanRef = normalizeScriptureRef(rawRef);
    if (!cleanRef || seenRefs.has(cleanRef)) continue;

    const parsed = parseScriptureRef(cleanRef);
    if (parsed) {
      const dedupKey = `${parsed.bookInfo.id}:${parsed.passageDisplay}`;
      if (seenRefs.has(dedupKey)) continue;
      seenRefs.add(cleanRef);
      seenRefs.add(dedupKey);
      validParsed.push({ cleanRef, parsed });
    }
  }

  if (validParsed.length === 0) return "";

  // Build batch queries for all uncached references in ONE single HTTP POST request to bolls.life/get-verses/
  interface BatchTask {
    refIndex: number;
    translation: string;
    book: number;
    chapter: number;
    verses: number[];
  }

  const refVersesMap = new Map<number, BibleVerse[]>();
  const batchTasks: BatchTask[] = [];

  validParsed.forEach(({ cleanRef, parsed }, idx) => {
    if (REF_CARD_MEMORY_CACHE.has(cleanRef)) {
      refVersesMap.set(idx, REF_CARD_MEMORY_CACHE.get(cleanRef)!);
      return;
    }

    // Check persistent localStorage cache for this specific ref (v2 includes chapter numbers on cross-chapter refs)
    if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      try {
        const cached = localStorage.getItem(`ortho_synod_ref_v2_${cleanRef}`);
        if (cached) {
          const parsedVerses: BibleVerse[] = JSON.parse(cached);
          if (Array.isArray(parsedVerses) && parsedVerses.length > 0) {
            REF_CARD_MEMORY_CACHE.set(cleanRef, parsedVerses);
            refVersesMap.set(idx, parsedVerses);
            return;
          }
        }
      } catch {
        // ignore storage error
      }
    }

    refVersesMap.set(idx, []);
    for (const seg of parsed.segments) {
      if (seg.startCh === seg.endCh) {
        batchTasks.push({
          refIndex: idx,
          translation: "SYNOD",
          book: parsed.bookInfo.id,
          chapter: seg.startCh,
          verses: buildVerseNumbers(seg.startV, seg.endV)
        });
      } else {
        for (let ch = seg.startCh; ch <= seg.endCh; ch++) {
          if (ch === seg.startCh) {
            batchTasks.push({
              refIndex: idx,
              translation: "SYNOD",
              book: parsed.bookInfo.id,
              chapter: ch,
              verses: buildVerseNumbers(seg.startV, seg.startV + 65)
            });
          } else if (ch === seg.endCh) {
            batchTasks.push({
              refIndex: idx,
              translation: "SYNOD",
              book: parsed.bookInfo.id,
              chapter: ch,
              verses: buildVerseNumbers(1, seg.endV)
            });
          } else {
            batchTasks.push({
              refIndex: idx,
              translation: "SYNOD",
              book: parsed.bookInfo.id,
              chapter: ch,
              verses: buildVerseNumbers(1, 70)
            });
          }
        }
      }
    }
  });

  if (batchTasks.length > 0) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch("https://bolls.life/get-verses/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          batchTasks.map(t => ({
            translation: t.translation,
            book: t.book,
            chapter: t.chapter,
            verses: t.verses
          }))
        ),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`Bolls batch API error: ${res.status}`);
      }

      const batchResults: BibleVerse[][] = await res.json();
      batchResults.forEach((versesArr, taskIdx) => {
        const task = batchTasks[taskIdx];
        if (task && Array.isArray(versesArr)) {
          const list = refVersesMap.get(task.refIndex) || [];
          list.push(...versesArr.map(v => ({ ...v, chapter: task.chapter })));
          refVersesMap.set(task.refIndex, list);
        }
      });

      // Cache newly fetched refs in memory & localStorage
      validParsed.forEach(({ cleanRef }, idx) => {
        const fetched = refVersesMap.get(idx);
        if (fetched && fetched.length > 0 && !REF_CARD_MEMORY_CACHE.has(cleanRef)) {
          REF_CARD_MEMORY_CACHE.set(cleanRef, fetched);
          if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
            try {
              localStorage.setItem(`ortho_synod_ref_v2_${cleanRef}`, JSON.stringify(fetched));
            } catch {
              // ignore storage quota
            }
          }
        }
      });
    } catch (err) {
      console.warn("Bolls batch get-verses failed, falling back to chapter text:", err);
      // Fallback to individual get-text if batch POST fails
      for (let idx = 0; idx < validParsed.length; idx++) {
        const { cleanRef, parsed } = validParsed[idx];
        if ((refVersesMap.get(idx)?.length || 0) > 0) continue;
        try {
          const verses: BibleVerse[] = [];
          for (const seg of parsed.segments) {
            for (let ch = seg.startCh; ch <= seg.endCh; ch++) {
              const chData = await getChapterVerses(parsed.bookInfo.id, ch);
              const tagged = chData.map(v => ({ ...v, chapter: ch }));
              if (seg.startCh === seg.endCh) {
                verses.push(...tagged.filter(v => v.verse >= seg.startV && v.verse <= seg.endV));
              } else if (ch === seg.startCh) {
                verses.push(...tagged.filter(v => v.verse >= seg.startV));
              } else if (ch === seg.endCh) {
                verses.push(...tagged.filter(v => v.verse <= seg.endV));
              } else {
                verses.push(...tagged);
              }
            }
          }
          if (verses.length > 0) {
            refVersesMap.set(idx, verses);
            REF_CARD_MEMORY_CACHE.set(cleanRef, verses);
          }
        } catch (fallbackErr) {
          console.warn(`Could not fetch fallback chapter for ${cleanRef}:`, fallbackErr);
        }
      }
    }
  }

  const cards: string[] = [];

  validParsed.forEach(({ parsed }, idx) => {
    const verses = refVersesMap.get(idx) || [];
    if (verses.length === 0) return;

    const { bookInfo, passageDisplay } = parsed;

    // Extract liturgical subtitle & zachalo if available in day summary (supporting both 1Фес. and 1Сол. aliases)
    let subtitle = `${bookInfo.abbr} ${passageDisplay}`;
    if (rawHtmlSummary) {
      const cleanSummary = rawHtmlSummary
        .replace(/&ndash;/g, "–")
        .replace(/&nbsp;/g, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ");
      const abbrCandidates = [bookInfo.abbr, ...(bookInfo.altAbbrs || [])].map(a =>
        a.replace(".", "\\.").replace(/\s+/g, "\\s*")
      );
      const firstCh = parsed.segments[0]?.startCh || 1;
      const firstV = parsed.segments[0]?.startV || 1;
      const reg = new RegExp(
        `((?:(?:Утр|Лит|Веч|Ап|Ев|Рядовое|Мч|Мц|Мчч|Свт|Прп|Прмч|Прмц|Блгв|Сщмч|Апп|Бесср)\\.?\\s*[:–\\-]\\s*)*(?:${abbrCandidates.join("|")})\\s*${firstCh}:${firstV}[\\d:,\\s–\\-]*(?:\\s*\\([^)]*зач[^)]*\\))?)`,
        "i"
      );
      const match = cleanSummary.match(reg);
      if (match) {
        subtitle = match[1].trim();
      }
    }

    const distinctChapters = new Set(verses.map(v => v.chapter).filter(Boolean));
    const isMultiChapter = distinctChapters.size > 1;
    let prevChapter: number | undefined = undefined;

    const versesHtml = verses
      .map((v, vIdx) => {
        let chapterHeader = "";
        if (isMultiChapter && v.chapter && vIdx > 0 && v.chapter !== prevChapter) {
          chapterHeader = `
            <div class="pt-3 pb-1 font-izhitsa text-base sm:text-lg text-[var(--color-cinnabar)] border-b border-[var(--color-cinnabar)]/10 mb-2">
              Глава ${v.chapter}
            </div>
          `;
        }
        prevChapter = v.chapter;
        const verseLabel = isMultiChapter && v.chapter ? `${v.chapter}:${v.verse}` : `${v.verse}`;
        return `${chapterHeader}
        <p class="mb-3 leading-relaxed text-[var(--color-ink)]/90 text-sm sm:text-base">
          <sup class="text-[var(--color-cinnabar)] font-mono font-bold mr-1.5 text-xs align-super">${verseLabel}</sup>
          <span>${v.text.replace(/<[^>]+>/g, "")}</span>
        </p>
      `;
      })
      .join("");

    cards.push(`
        <div class="bg-[#fdfbf6] p-5 rounded-2xl border border-[var(--color-cinnabar)]/10 shadow-sm mb-6 space-y-3 hover:shadow-md transition-shadow">
          <div class="border-b border-[var(--color-cinnabar)]/10 pb-2 mb-4">
            <h4 class="font-izhitsa text-lg sm:text-xl text-[var(--color-cinnabar)] leading-tight">
              ${bookInfo.title}
            </h4>
            <p class="font-sans text-xs text-[var(--color-ink)]/50 uppercase tracking-wider font-semibold mt-1">
              ${subtitle}
            </p>
          </div>
          <div class="space-y-2 font-sans">
            ${versesHtml}
          </div>
        </div>
      `);
  });

  return cards.join("\n");
}

const ORTHOCAL_BOOK_MAP: Record<string, string> = {
  "Matt": "Mt", "Matthew": "Mt",
  "Mark": "Mk",
  "Luke": "Lk",
  "John": "Jn",
  "Acts": "Act", "Act": "Act",
  "Rom": "Rom", "Romans": "Rom",
  "1 Cor": "1Cor", "1Cor": "1Cor",
  "2 Cor": "2Cor", "2Cor": "2Cor",
  "Gal": "Gal", "Galatians": "Gal",
  "Eph": "Eph", "Ephesians": "Eph",
  "Phil": "Phil", "Philippians": "Phil",
  "Col": "Col", "Colossians": "Col",
  "1 Thess": "1Thess", "1Thess": "1Thess",
  "2 Thess": "2Thess", "2Thess": "2Thess",
  "1 Tim": "1Tim", "1Tim": "1Tim",
  "2 Tim": "2Tim", "2Tim": "2Tim",
  "Titus": "Tit", "Tit": "Tit",
  "Phlm": "Phlm", "Philemon": "Phlm",
  "Heb": "Heb", "Hebrews": "Heb",
  "Jas": "Jas", "James": "Jas",
  "1 Pet": "1Pet", "1Pet": "1Pet",
  "2 Pet": "2Pet", "2Pet": "2Pet",
  "1 John": "1Jn", "1Jn": "1Jn",
  "2 John": "2Jn", "2Jn": "2Jn",
  "3 John": "3Jn", "3Jn": "3Jn",
  "Jude": "Jud", "Jud": "Jud",
  "Rev": "Rev",
  "Gen": "Gen", "Exod": "Ex", "Lev": "Lev", "Num": "Num", "Deut": "Deut",
  "Josh": "Josh", "Judg": "Judg",
  "1 Sam": "1Sam", "2 Sam": "2Sam",
  "1 Kgs": "1Sam", "2 Kgs": "2Sam", "3 Kgs": "1Kgs", "4 Kgs": "2Kgs",
  "Job": "Job", "Ps": "Ps", "Prov": "Prov", "Eccl": "Eccl", "Song": "Song",
  "Isa": "Isa", "Jer": "Jer", "Ezek": "Ezek", "Dan": "Dan", "Joel": "Joel",
  "Jonah": "Jonah", "Mic": "Mic", "Hab": "Hab", "Zeph": "Zeph", "Zech": "Zech",
  "Mal": "Mal", "Wis": "Wis", "Sir": "Sir"
};

export interface OrthocalDayInfo {
  refs: string[];
  summaryHtml: string;
  tone: number;
  voice: number;
  fastLevel: number;
  fastExceptionDesc: string;
  fastingDesc: string;
  titles: string[];
}

const ORTHOCAL_MEMORY_CACHE = new Map<string, OrthocalDayInfo>();

export async function fetchOrthocalDayInfo(dateObj: Date): Promise<OrthocalDayInfo | null> {
  const y = dateObj.getFullYear();
  const m = dateObj.getMonth() + 1;
  const d = dateObj.getDate();
  const key = `${y}-${m}-${d}`;

  if (ORTHOCAL_MEMORY_CACHE.has(key)) {
    return ORTHOCAL_MEMORY_CACHE.get(key)!;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`https://orthocal.info/api/julian/${y}/${m}/${d}/`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (!res.ok) return null;

    const json = await res.json();
    const refs: string[] = [];
    const matinsList: string[] = [];
    const epistleList: string[] = [];
    const gospelList: string[] = [];
    const vespersList: string[] = [];

    if (Array.isArray(json.readings)) {
      for (const r of json.readings) {
        const shortDisp: string = r.short_display || "";
        if (!shortDisp) continue;

        // Match book prefix and chapter.verse part e.g. "1 Thess 2.20-3.8" or "1 Thess. 2.20-3.8"
        const mBook = shortDisp.match(/^([1-4]?\s*[A-Za-z]+)\.?\s+(\d+[\d.,\s\-–;]+)$/);
        if (!mBook) continue;

        const rawBook = mBook[1].replace(/\s+/g, " ").trim();
        const canonicalCode = ORTHOCAL_BOOK_MAP[rawBook];
        if (!canonicalCode) continue;

        const bookMeta = BOOK_METAS[canonicalCode];
        if (!bookMeta) continue;

        const passageColon = mBook[2]
          .replace(/(\d+)\.(\d+)/g, "$1:$2")
          .replace(/;/g, ",")
          .replace(/\s+/g, "");

        const refStr = normalizeScriptureRef(`${canonicalCode}.${passageColon}`);
        refs.push(refStr);

        const ruDisplay = `${bookMeta.abbr} ${passageColon.replace(/-/g, "–").replace(/,/g, ", ")}`;
        const src = String(r.source || "").toLowerCase();
        if (src.includes("matins")) {
          matinsList.push(ruDisplay);
        } else if (src.includes("epistle")) {
          epistleList.push(ruDisplay);
        } else if (src.includes("gospel")) {
          gospelList.push(ruDisplay);
        } else if (src.includes("vespers")) {
          vespersList.push(ruDisplay);
        } else {
          gospelList.push(ruDisplay);
        }
      }
    }

    const summaryParts: string[] = [];
    if (matinsList.length > 0) {
      summaryParts.push(`<i>Утр.:</i> ${matinsList.join("; ")}.`);
    }
    if (epistleList.length > 0 || gospelList.length > 0) {
      const litParts: string[] = [];
      if (epistleList.length > 0) litParts.push(`Ап.: ${epistleList.join("; ")}.`);
      if (gospelList.length > 0) litParts.push(`Ев.: ${gospelList.join("; ")}.`);
      summaryParts.push(`<i>Лит.:</i> ${litParts.join(" ")}`);
    }
    if (vespersList.length > 0) {
      summaryParts.push(`<i>Веч.:</i> ${vespersList.join("; ")}.`);
    }

    const toneVal = typeof json.tone === "number" ? json.tone : 0;
    const fastLevelVal = typeof json.fast_level === "number" ? json.fast_level : 0;
    const fastExceptionVal = typeof json.fast_exception === "number" ? json.fast_exception : 0;
    const fastDescVal = translateOrthocalFastingDesc(
      String(json.fast_exception_desc || ""),
      fastExceptionVal,
      fastLevelVal,
      String(json.fast_level_desc || "")
    );

    const result: OrthocalDayInfo = {
      refs: Array.from(new Set(refs)),
      summaryHtml: summaryParts.length > 0 ? `<p>${summaryParts.join(" ")}</p>` : "",
      tone: toneVal,
      voice: toneVal,
      fastLevel: fastLevelVal,
      fastExceptionDesc: fastDescVal,
      fastingDesc: fastDescVal,
      titles: Array.isArray(json.titles) ? json.titles : []
    };

    ORTHOCAL_MEMORY_CACHE.set(key, result);
    return result;
  } catch {
    return null;
  }
}

export function translateOrthocalFastingDesc(
  rawDesc: string,
  fastExceptionCode?: number,
  fastLevelCode?: number,
  rawLevelDesc?: string
): string {
  const normalized = (rawDesc || "").trim().toLowerCase();

  // Handle explicit Orthocal exception strings first
  if (normalized) {
    if (normalized === "no overrides" || normalized === "none") return "";
    if (normalized.includes("fast free") || normalized.includes("no fast")) {
      return "Сплошная седмица (поста нет).";
    }
    if (normalized.includes("dairy") && normalized.includes("egg") && normalized.includes("fish")) {
      return "Разрешаются молочные продукты, яйца и рыба (мясо не вкушается).";
    }
    if (normalized.includes("cheese") || normalized.includes("meat fast")) {
      return "Сырная седмица: воздержание от мяса, разрешаются молочные продукты, яйца и рыба.";
    }
    if (normalized.includes("caviar") && normalized.includes("wine") && normalized.includes("oil")) {
      return "Разрешается рыбная икра, вино и растительное масло.";
    }
    if (normalized.includes("caviar")) {
      return "Разрешается рыбная икра.";
    }
    if (normalized.includes("fish") && normalized.includes("wine") && normalized.includes("oil")) {
      return "Разрешается рыба, вино и растительное масло.";
    }
    if (normalized.includes("fish") && normalized.includes("oil")) {
      return "Разрешается рыба и растительное масло.";
    }
    if (normalized.includes("fish")) {
      return "Разрешается рыба.";
    }
    if (normalized.includes("strict fast") && normalized.includes("wine") && normalized.includes("oil")) {
      return "Строгий пост (разрешается вино и растительное масло).";
    }
    if (normalized.includes("strict fast")) {
      return "Строгий пост (воздержание от мяса, молочных продуктов, яиц, рыбы и растительного масла).";
    }
    if (normalized.includes("wine") && normalized.includes("oil")) {
      return "Разрешается горячая пища с растительным маслом и вино.";
    }
    if (normalized.includes("oil")) {
      return "Разрешается горячая пища с растительным маслом.";
    }
    if (normalized.includes("wine")) {
      return "Разрешается вино.";
    }
  }

  // Fallback to Orthocal numeric exception codes
  switch (fastExceptionCode) {
    case 1:
    case 3:
    case 5:
      return "Разрешается горячая пища с растительным маслом и вино.";
    case 2:
    case 4:
      return "Разрешается рыба, вино и растительное масло.";
    case 6:
      return "Разрешается рыбная икра, вино и растительное масло.";
    case 7:
      return "Сырная седмица: воздержание от мяса, разрешаются молочные продукты, яйца и рыба.";
    case 8:
      return "Строгий пост (разрешается вино и растительное масло).";
    case 9:
      return "Строгий пост (воздержание от мяса, молочных продуктов, яиц, рыбы и растительного масла).";
    case 11:
      return "Сплошная седмица (поста нет).";
    default:
      break;
  }

  // Optional translation of fast_level_desc if no exception text was provided
  const levelNorm = (rawLevelDesc || "").trim().toLowerCase();
  if (fastLevelCode === 0 || levelNorm === "no fast") return "";

  // Never allow untranslated English strings to leak into Russian UI
  if (/[a-z]/i.test(rawDesc) && !/[а-яё]/i.test(rawDesc)) {
    return "";
  }
  return rawDesc.trim();
}

const RU_MONTHS_GENITIVE = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря"
];

function decodeHtmlNumericEntities(str: string): string {
  return str
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&nbsp;/g, " ")
    .replace(/&ndash;/g, "–")
    .replace(/&quot;/g, '"');
}

function romanToInt(s: string): number {
  const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const curr = map[s[i]] || 0;
    const next = map[s[i + 1]] || 0;
    if (curr < next) total -= curr;
    else total += curr;
  }
  return total;
}

function parsePravoslavieChten(chtenBody: string): { refs: string[]; html: string } {
  if (!chtenBody) return { refs: [], html: "" };
  const refs: string[] = [];

  const formatted = chtenBody
    .replace(/<span[^>]*class="[^"]*DAYS_asterix[^"]*"[^>]*>[\s\S]*?<\/span>/gi, "")
    .replace(/<a\s+[^>]*href="[^"]*\/bible\/[^"]*"[^>]*>([\s\S]*?)<\/a>/gi, (_, inner: string) => {
      const clean = inner.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
      const m = clean.match(
        /^([1-4]?\s*[А-ЯЁ][а-яё]+)\.?\s*,\s*(?:(\d+)\s*зач\.\s*(\([^)]+\))?\s*,\s*)?([\s\S]+)$/
      );
      if (!m) return clean;
      const rawBook = m[1].replace(/\s+/g, "");
      const zachNum = m[2] || "";
      const zachNote = m[3] ? " " + m[3].replace(/^\(|\)$/g, "") : "";
      let rest = m[4].trim();
      const trailingDot = rest.endsWith(".") ? "." : "";
      rest = rest.replace(/[.,;]+$/, "");

      const passage = rest
        .replace(/;/g, ",")
        .replace(/\b([IVXLCDM]+)\s*,\s*(\d+)/g, (__, rom: string, v: string) => `${romanToInt(rom)}:${v}`)
        .replace(/\s*-\s*/g, "-");

      const code = RU_ABBR_TO_CODE[rawBook];
      if (code) {
        refs.push(normalizeScriptureRef(`${code}.${passage.replace(/\s+/g, "")}`));
      }
      const zachPart = zachNum ? ` (зач. ${zachNum}${zachNote})` : "";
      return `${rawBook}. ${passage.replace(/-/g, "–")}${zachPart}${trailingDot}`;
    })
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const uniqueRefs = Array.from(new Set(refs.filter(Boolean)));
  return {
    refs: uniqueRefs,
    html: formatted ? `<p>${formatted}</p>` : ""
  };
}

export async function fetchPravoslavieTodayData(targetDateObj: Date): Promise<{
  saints: { id: number; title: string; uri?: string }[];
  holidays: { id: number; title: string; uri?: string }[];
  ikons: { title: string; clean_title?: string }[];
  roundWeek: string;
  fastingStr: string;
  isFasting: boolean;
  chtenHtml: string;
  refs: string[];
  texts: { text: string; refs: string[] }[];
  fasting: { round_week: string; fasting: string; description: string };
} | null> {
  try {
    const mm = String(targetDateObj.getMonth() + 1).padStart(2, "0");
    const dd = String(targetDateObj.getDate()).padStart(2, "0");

    // Fetch the static cached endpoint first: it returns HTTP 200 directly WITH Access-Control-Allow-Origin: *,
    // whereas calendar.php returns a 302 redirect without CORS headers (which browsers block on smartphones!).
    const urlsToTry = [
      `https://script.pravoslavie.ru/cache/date=${mm}${dd}.ls`,
      `https://script.pravoslavie.ru/calendar.php?date=${mm}${dd}`
    ];

    let responseText = "";
    for (const url of urlsToTry) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);
      try {
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);
        if (res.ok) {
          const txt = await res.text();
          if (txt && txt.includes("print_day")) {
            responseText = txt;
            break;
          }
        }
      } catch {
        clearTimeout(timeoutId);
      }
    }

    if (!responseText) return null;

    const rawText = decodeHtmlNumericEntities(responseText);
    const extractFnBody = (fnName: string): string => {
      const reg = new RegExp(`function\\s+${fnName}\\s*\\(\\)\\s*\\{\\s*daysd\\.write\\("([\\s\\S]*?)"\\);\\s*\\}`, "i");
      const m = rawText.match(reg);
      return m ? m[1].replace(/\\"/g, '"').trim() : "";
    };

    const dayBody = extractFnBody("print_day");
    const expectedDayPrefix = `${targetDateObj.getDate()} ${RU_MONTHS_GENITIVE[targetDateObj.getMonth()]} ${targetDateObj.getFullYear()}`;
    if (!dayBody.includes(expectedDayPrefix)) {
      return null;
    }

    const holidayBody = extractFnBody("print_holiday").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const weekBody = extractFnBody("print_week").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const postBody = extractFnBody("print_post").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const trapezaBody = extractFnBody("print_trapeza").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const saintsBody = extractFnBody("print_saints");
    const chtenBody = extractFnBody("print_chten");

    const holidays: { id: number; title: string; uri?: string }[] = [];
    if (holidayBody) {
      holidays.push({ id: 90001, title: holidayBody });
    }

    const saints: { id: number; title: string; uri?: string }[] = [];
    const ikons: { title: string; clean_title?: string }[] = [];
    const seenSaints = new Set<string>();

    // Extract saint names from anchor title attributes (nominative case) or anchor text
    const anchorMatches = [...saintsBody.matchAll(/<a\s+([^>]*)>([\s\S]*?)<\/a>/gi)];
    anchorMatches.forEach((m, idx) => {
      const attrs = m[1] || "";
      const innerTxt = (m[2] || "").replace(/<[^>]+>/g, "").trim();
      if (innerTxt.toLowerCase() === "икона") return;

      const titleAttrMatch = attrs.match(/title="([^"]+)"/i);
      const titleAttr = titleAttrMatch ? titleAttrMatch[1].trim() : "";
      const label = titleAttr || innerTxt;
      if (label && !seenSaints.has(label)) {
        seenSaints.add(label);
        if (label.toLowerCase().includes("икона божией матери") || label.toLowerCase().includes("образ")) {
          ikons.push({ title: label, clean_title: label });
        } else {
          saints.push({ id: 50000 + idx, title: label });
        }
      }
    });

    const isFasting = Boolean(
      (postBody && !postBody.toLowerCase().includes("поста нет")) ||
      (trapezaBody && !trapezaBody.toLowerCase().includes("поста нет"))
    );
    const fastingStr = [postBody, trapezaBody]
      .map((s) => s.replace(/\.+$/, "").trim())
      .filter(Boolean)
      .join(". ") + (postBody || trapezaBody ? "." : "") || (isFasting ? "Постный день" : "Поста нет");
    const parsedChten = parsePravoslavieChten(chtenBody);

    return {
      saints,
      holidays,
      ikons,
      roundWeek: weekBody,
      fastingStr,
      isFasting,
      chtenHtml: parsedChten.html,
      refs: parsedChten.refs,
      texts: parsedChten.html ? [{ text: parsedChten.html, refs: parsedChten.refs }] : [],
      fasting: {
        round_week: weekBody,
        fasting: isFasting ? (postBody || "Постный день") : "Поста нет",
        description: fastingStr
      }
    };
  } catch {
    return null;
  }
}


