import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Lock,
  Mic,
  MicOff,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Tag,
  Utensils,
  Volume2,
  X,
} from 'lucide-react';
import {
  getFishCategory,
  type FishCategoryFilter,
} from '../data/seedCatalog';
import { t } from '../data/translations';
import { ResilientFishImage } from './ResilientFishImage';
import { resolveEntryStatus } from '../db/indexedDb';
import type {
  AvailabilityStatus,
  BusinessSettings,
  DailyFishEntry,
  DailyRecord,
  FishItem,
  Language,
  PriceUnit,
  TrashFishItem,
} from '../types';
import {
  runUniversalOfflineSearch,
  type SearchActionTarget,
} from '../utils/offlineSearch';
import { formatDisplayDate, speakPronunciation } from '../utils/speechAndDate';

interface TodayScreenProps {
  lang: Language;
  fishList: FishItem[];
  dailyRecord: DailyRecord;
  allDailyRecords: DailyRecord[];
  trashList: TrashFishItem[];
  settings: BusinessSettings;
  onToggleAvailability: (fishId: string) => void;
  onBulkAvailability: (fishIds: string[], select: boolean) => void;
  onToggleIncludePrices: (include: boolean) => void;
  onUpdateEntry: (fishId: string, patch: Partial<DailyFishEntry>) => void;
  onOpenPosterStudio: (fish: FishItem) => void;
  onOpenShareList: () => void;
  onOpenCustomerSnapshot: () => void;
  onNavigateFromSearch: (target: SearchActionTarget) => void;
}

function formatTimeShort(ts: number | undefined): string {
  if (!ts) return '';
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

interface TodayFishCardProps {
  fish: FishItem;
  entry: DailyFishEntry | undefined;
  includePrices: boolean;
  lang: Language;
  isNoteExpanded: boolean;
  onToggleAvailability: (fishId: string) => void;
  onOpenPosterStudio: (fish: FishItem) => void;
  onToggleNoteDrawer: (fishId: string) => void;
  onStatusSelect: (fishId: string, status: AvailabilityStatus) => void;
  onUpdateEntry: (fishId: string, patch: Partial<DailyFishEntry>) => void;
  eager?: boolean;
  highPriority?: boolean;
}

const TodayFishCard: React.FC<TodayFishCardProps> = React.memo(
  ({
    fish,
    entry,
    includePrices,
    lang,
    isNoteExpanded,
    onToggleAvailability,
    onOpenPosterStudio,
    onToggleNoteDrawer,
    onStatusSelect,
    onUpdateEntry,
    eager = false,
    highPriority = false,
  }) => {
    const status = resolveEntryStatus(entry);
    const isAvailable = status === 'available' || status === 'limited';
    const isLimited = status === 'limited';
    const isSoldOut = status === 'sold_out';
    const hasTodayPhoto = !!(
      entry?.todayPosterDataUrl || entry?.todayPhotoDataUrl
    );
    const fallbackCustom = fish.customActualPhotos[0]?.dataUrl;
    const cardImageSrc =
      entry?.todayPosterDataUrl ||
      entry?.todayPhotoDataUrl ||
      fallbackCustom ||
      fish.referenceImage;

    const isReferenceShown =
      !hasTodayPhoto && !fallbackCustom && !!fish.referenceImage;
    const showDetailsDrawer = isNoteExpanded || (isAvailable && includePrices);

    const publicNoteVal = entry?.publicNote ?? entry?.note ?? '';
    const updatedClock = entry?.updatedAt ? formatTimeShort(entry.updatedAt) : '';

    return (
      <article
        className={`rounded-[20px] p-2 sm:p-3 transition-colors duration-120 flex flex-col justify-between overflow-hidden min-w-0 ${
          isLimited
            ? 'bg-[#FFE8CC]/45 dark:bg-[#5C2D00]/25 border border-[#9A4D00]/60 dark:border-[#FFB4A4]/50'
            : isAvailable
              ? 'bg-[#D1F2E1]/40 dark:bg-[#0A3D24]/35 border border-[#146C43]/65 dark:border-[#6EE7B7]/60'
              : isSoldOut
                ? 'bg-[#ECEEED] dark:bg-[#1D2020] border border-[#BA1A1A]/35 dark:border-[#FFB4AB]/35'
                : 'bg-white dark:bg-[#191C1C] border border-[#BEC9C7] dark:border-[#3F4948]'
        }`}
      >
        <div className="min-w-0">
          {/* Photo Stage (Tap to Toggle Availability) */}
          <button
            type="button"
            onClick={() => onToggleAvailability(fish.id)}
            className="block w-full text-left group focus-visible:outline-none"
            aria-pressed={isAvailable}
            aria-label={`${fish.nameMl} (${fish.pronunciationLatin}) — ${t(
              lang,
              `status_${status}` as 'status_available'
            )}`}
          >
            <div
              className={`relative w-full aspect-[3/4] min-h-[140px] rounded-[12px] overflow-hidden flex items-center justify-center transition-colors duration-120 ${
                isLimited
                  ? 'bg-white dark:bg-[#111414] border border-[#9A4D00]/40'
                  : isAvailable
                    ? 'bg-white dark:bg-[#111414] border border-[#146C43]/35 dark:border-[#6EE7B7]/40'
                    : 'bg-[#F2F4F3] dark:bg-[#111414]'
              }`}
            >
              <ResilientFishImage
                src={cardImageSrc}
                fallbackSrc={fish.referenceImage}
                alt={`${fish.nameMl} (${fish.pronunciationLatin})`}
                fallbackLabel={fish.nameMl}
                eager={eager}
                highPriority={highPriority}
              />

              {fish.referenceNumber !== null && (
                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-[8px] bg-[#004341]/90 text-white text-[10px] font-mono font-semibold tabular-nums">
                  #{String(fish.referenceNumber).padStart(2, '0')}
                </span>
              )}

              {status !== 'not_listed' && (
                <span
                  className={`absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-[8px] text-[10px] font-semibold ${
                    isLimited
                      ? 'bg-[#FFE8CC] text-[#5C2D00] border border-[#9A4D00]/30'
                      : isAvailable
                        ? 'bg-[#D1F2E1] text-[#0A3D24] border border-[#146C43]/30'
                        : 'bg-[#FFDAD6] text-[#93000A] border border-[#BA1A1A]/30'
                  }`}
                >
                  {t(lang, `status_${status}` as 'status_available')}
                </span>
              )}
            </div>
          </button>

          {/* Unboxed photo provenance line */}
          <div
            className={`mt-2 flex items-center justify-between gap-1 text-[11px] font-semibold ${
              isLimited
                ? 'text-[#9A4D00] dark:text-[#FDBA74]'
                : isAvailable
                  ? 'text-[#146C43] dark:text-[#6EE7B7]'
                  : 'text-[#3F4948] dark:text-[#BEC9C7]'
            }`}
          >
            <span className="truncate">
              {isReferenceShown
                ? t(lang, 'reference_badge')
                : t(lang, 'actual_photo_badge')}
              {updatedClock && isAvailable ? ` · ${updatedClock}` : ''}
            </span>
          </div>

          {/* Malayalam name + Pronunciation Audio Speaker */}
          <div className="mt-1 flex items-start justify-between gap-1">
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[15px] sm:text-[17px] font-bold leading-snug break-words text-[#191C1C] dark:text-[#E1E3E2]">
                {fish.nameMl}
              </h3>
              <p className="text-xs sm:text-[13px] leading-snug break-words text-[#3F4948] dark:text-[#BEC9C7] font-medium">
                {fish.pronunciationLatin}
              </p>
              {(entry?.priceAmount ||
                entry?.priceOnCall ||
                entry?.quantityNote ||
                entry?.privateNote) && (
                <p className="font-mono text-[12px] font-semibold text-[#AD3319] dark:text-[#FFB4A4] mt-0.5 truncate tabular-nums">
                  {[
                    entry?.priceOnCall
                      ? t(lang, 'price_on_call_label')
                      : entry?.priceAmount
                        ? `₹${entry.priceAmount}`
                        : '',
                    entry?.quantityNote,
                    entry?.privateNote ? '🔒' : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => speakPronunciation(fish.pronunciationLatin)}
              className="min-w-[44px] min-h-[44px] -mr-1.5 rounded-full flex items-center justify-center shrink-0 text-[#004341] dark:text-[#8ED3CF] hover:bg-[#DAE5E3]/70 dark:hover:bg-[#272B2A] transition duration-120"
              aria-label={`${t(lang, 'listen_pronunciation')}: ${fish.pronunciationLatin}`}
              title={t(lang, 'listen_pronunciation')}
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Primary Selection CTA + Poster Studio + Expandable Details */}
        <div className="mt-2.5 space-y-1.5">
          <button
            type="button"
            onClick={() => onToggleAvailability(fish.id)}
            aria-pressed={isAvailable}
            className={`w-full min-h-[44px] px-2.5 py-2 rounded-[14px] font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition duration-120 active:scale-[0.98] leading-snug text-center ${
              isLimited
                ? 'bg-[#9A4D00] text-white hover:bg-[#7A3D00]'
                : isAvailable
                  ? 'bg-[#146C43] text-white hover:bg-[#0F5735]'
                  : isSoldOut
                    ? 'bg-[#FFDAD6] dark:bg-[#93000A]/60 text-[#93000A] dark:text-[#FFDAD6] border border-[#BA1A1A]/30'
                    : 'bg-[#004341] dark:bg-[#8ED3CF] text-white dark:text-[#003736] hover:bg-[#0A5C5A] dark:hover:bg-[#A6DFDC]'
            }`}
          >
            {isAvailable ? (
              <>
                <Check className="w-4 h-4 shrink-0 stroke-[2.5]" />
                <span className="truncate">
                  {t(lang, isLimited ? 'status_limited' : 'status_available')}
                </span>
              </>
            ) : (
              <>
                <X className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {t(lang, isSoldOut ? 'status_sold_out' : 'status_not_listed')}
                </span>
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onOpenPosterStudio(fish)}
              className="min-h-[40px] px-2 py-1.5 rounded-[12px] bg-[#F2F4F3] dark:bg-[#272B2A] text-[#004341] dark:text-[#8ED3CF] border border-[#BEC9C7] dark:border-[#3F4948] hover:bg-[#DAE5E3] dark:hover:bg-[#323535] font-semibold text-[11px] flex items-center justify-center gap-1 leading-tight text-center transition duration-120"
            >
              <Camera className="w-3.5 h-3.5 shrink-0 text-[#0A5C5A] dark:text-[#8ED3CF]" />
              <span className="truncate">{t(lang, 'photo_poster')}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleNoteDrawer(fish.id)}
              className="min-h-[40px] px-2 py-1.5 rounded-[12px] bg-[#F2F4F3] dark:bg-[#1D2020] text-[#191C1C] dark:text-[#E1E3E2] hover:bg-[#DAE5E3] dark:hover:bg-[#272B2A] border border-[#BEC9C7] dark:border-[#3F4948] text-[11px] font-semibold flex items-center justify-center gap-1 leading-tight text-center transition duration-120"
              aria-expanded={!!showDetailsDrawer}
            >
              <span className="truncate">{t(lang, 'quick_note_label')}</span>
              {showDetailsDrawer ? (
                <ChevronUp className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
              )}
            </button>
          </div>

          {/* Expandable 4-State Status, Quantity, Public/Private Notes & Price Drawer */}
          {showDetailsDrawer && (
            <div className="pt-2 border-t border-[#BEC9C7] dark:border-[#3F4948] space-y-2.5 text-left">
              <div className="grid grid-cols-2 gap-1">
                {(
                  [
                    ['available', t(lang, 'status_available')],
                    ['limited', t(lang, 'status_limited')],
                    ['sold_out', t(lang, 'status_sold_out')],
                    ['not_listed', t(lang, 'status_not_listed')],
                  ] as const
                ).map(([stKey, stLabel]) => (
                  <button
                    key={stKey}
                    type="button"
                    onClick={() => onStatusSelect(fish.id, stKey)}
                    className={`min-h-[38px] px-2 py-1 rounded-[10px] text-[11px] font-semibold border transition duration-120 ${
                      status === stKey
                        ? 'bg-[#004341] dark:bg-[#8ED3CF] text-white dark:text-[#003736] border-[#004341] dark:border-[#8ED3CF]'
                        : 'bg-white dark:bg-[#191C1C] text-[#3F4948] dark:text-[#BEC9C7] border-[#BEC9C7] dark:border-[#3F4948]'
                    }`}
                  >
                    {stLabel}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#3F4948] dark:text-[#BEC9C7] mb-1">
                  {t(lang, 'public_note_label')}
                </label>
                <div className="flex flex-wrap gap-1 mb-1.5">
                  {(['note_big', 'note_small', 'note_1kg'] as const).map(
                    (noteKey) => {
                      const label = t(lang, noteKey);
                      const active = publicNoteVal === label;
                      return (
                        <button
                          key={noteKey}
                          type="button"
                          onClick={() =>
                            onUpdateEntry(fish.id, {
                              note: active ? '' : label,
                              publicNote: active ? '' : label,
                            })
                          }
                          className={`min-h-[34px] px-2.5 py-1 rounded-full text-xs font-semibold border transition duration-120 ${
                            active
                              ? 'bg-[#004341] dark:bg-[#8ED3CF] text-white dark:text-[#003736] border-[#004341] dark:border-[#8ED3CF]'
                              : 'bg-[#F8FAF9] dark:bg-[#1D2020] text-[#3F4948] dark:text-[#BEC9C7] border-[#BEC9C7] dark:border-[#3F4948]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    }
                  )}
                </div>
                <input
                  type="text"
                  value={publicNoteVal}
                  onChange={(e) =>
                    onUpdateEntry(fish.id, {
                      note: e.target.value,
                      publicNote: e.target.value,
                    })
                  }
                  placeholder={t(lang, 'public_note_placeholder')}
                  className="w-full min-h-[40px] px-2.5 py-1 rounded-[12px] border border-[#BEC9C7] dark:border-[#3F4948] text-xs sm:text-sm text-[#191C1C] dark:text-[#E1E3E2] bg-[#F8FAF9] dark:bg-[#111414]"
                />
              </div>

              <div className="grid grid-cols-1 gap-1.5">
                <input
                  type="text"
                  value={entry?.quantityNote || ''}
                  onChange={(e) =>
                    onUpdateEntry(fish.id, { quantityNote: e.target.value })
                  }
                  placeholder={t(lang, 'quantity_note_placeholder')}
                  aria-label={t(lang, 'quantity_note_label')}
                  className="w-full min-h-[38px] px-2.5 py-1 rounded-[12px] border border-[#BEC9C7] dark:border-[#3F4948] text-xs text-[#191C1C] dark:text-[#E1E3E2] bg-[#F8FAF9] dark:bg-[#111414]"
                />
                <input
                  type="text"
                  value={entry?.sourcePlace || ''}
                  onChange={(e) =>
                    onUpdateEntry(fish.id, { sourcePlace: e.target.value })
                  }
                  placeholder={t(lang, 'source_place_placeholder')}
                  aria-label={t(lang, 'source_place_label')}
                  className="w-full min-h-[38px] px-2.5 py-1 rounded-[12px] border border-[#BEC9C7] dark:border-[#3F4948] text-xs text-[#191C1C] dark:text-[#E1E3E2] bg-[#F8FAF9] dark:bg-[#111414]"
                />
              </div>

              {/* Strictly Local Private Note */}
              <div className="rounded-[12px] bg-[#F2F4F3] dark:bg-[#1D2020] border border-[#BEC9C7] dark:border-[#3F4948] p-2 space-y-1">
                <label className="flex items-center gap-1 text-[11px] font-semibold text-[#004341] dark:text-[#8ED3CF]">
                  <Lock className="w-3 h-3 shrink-0" />
                  <span>{t(lang, 'private_note_label')}</span>
                </label>
                <input
                  type="text"
                  value={entry?.privateNote || ''}
                  onChange={(e) =>
                    onUpdateEntry(fish.id, { privateNote: e.target.value })
                  }
                  placeholder={t(lang, 'private_note_placeholder')}
                  className="w-full min-h-[38px] px-2.5 py-1 rounded-[10px] border border-[#BEC9C7] dark:border-[#3F4948] text-xs text-[#191C1C] dark:text-[#E1E3E2] bg-white dark:bg-[#111414]"
                />
              </div>

              {includePrices && (
                <div className="space-y-1.5 pt-1 border-t border-[#BEC9C7]/60 dark:border-[#3F4948]">
                  <label className="block text-[11px] font-semibold text-[#3F4948] dark:text-[#BEC9C7]">
                    {t(lang, 'price_optional')}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      disabled={!!entry?.priceOnCall}
                      value={entry?.priceAmount || ''}
                      onChange={(e) =>
                        onUpdateEntry(fish.id, {
                          priceAmount: e.target.value,
                        })
                      }
                      placeholder={t(lang, 'price_amount_placeholder')}
                      className="w-full min-h-[42px] px-2.5 py-1 rounded-[12px] border border-[#BEC9C7] dark:border-[#3F4948] font-mono text-sm font-semibold tabular-nums text-[#191C1C] dark:text-[#E1E3E2] bg-[#F8FAF9] dark:bg-[#111414] disabled:opacity-50"
                    />
                    <select
                      disabled={!!entry?.priceOnCall}
                      value={entry?.priceUnit || 'per_kg'}
                      onChange={(e) =>
                        onUpdateEntry(fish.id, {
                          priceUnit: e.target.value as PriceUnit,
                        })
                      }
                      className="w-full min-h-[42px] px-2 py-1 rounded-[12px] border border-[#BEC9C7] dark:border-[#3F4948] text-xs font-medium text-[#191C1C] dark:text-[#E1E3E2] bg-[#F8FAF9] dark:bg-[#111414] disabled:opacity-50"
                      aria-label={t(lang, 'price')}
                    >
                      <option value="per_kg">{t(lang, 'per_kg')}</option>
                      <option value="per_piece">{t(lang, 'per_piece')}</option>
                      <option value="per_packet">{t(lang, 'per_packet')}</option>
                    </select>
                  </div>
                  <label className="flex items-center gap-2 text-[11px] font-medium text-[#191C1C] dark:text-[#E1E3E2] cursor-pointer pt-0.5">
                    <input
                      type="checkbox"
                      checked={!!entry?.priceOnCall}
                      onChange={(e) =>
                        onUpdateEntry(fish.id, {
                          priceOnCall: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#004341]"
                    />
                    <span>{t(lang, 'price_on_call_label')}</span>
                  </label>
                  <label className="flex items-center gap-2 text-[11px] font-medium text-[#191C1C] dark:text-[#E1E3E2] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={entry?.sharePrice !== false}
                      onChange={(e) =>
                        onUpdateEntry(fish.id, {
                          sharePrice: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#004341]"
                    />
                    <span>{t(lang, 'share_this_price')}</span>
                  </label>
                </div>
              )}
            </div>
          )}
        </div>
      </article>
    );
  }
);

export const TodayScreen: React.FC<TodayScreenProps> = ({
  lang,
  fishList,
  dailyRecord,
  allDailyRecords,
  trashList,
  settings,
  onToggleAvailability,
  onBulkAvailability,
  onToggleIncludePrices,
  onUpdateEntry,
  onOpenPosterStudio,
  onOpenShareList,
  onOpenCustomerSnapshot,
  onNavigateFromSearch,
}) => {
  const [filter, setFilter] = useState<'all' | 'available' | 'limited' | 'sold_out'>(
    'all'
  );
  const [categoryFilter, setCategoryFilter] = useState<'all' | FishCategoryFilter>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const [emptyConfirmTarget, setEmptyConfirmTarget] = useState<
    'whatsapp' | 'customer' | null
  >(null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const speechRecSupported = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as Record<string, unknown>;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }, []);

  const counts = useMemo(() => {
    let available = 0;
    let limited = 0;
    let soldOut = 0;
    let sea = 0;
    let backwater = 0;
    let shellfish = 0;
    for (const f of fishList) {
      const st = resolveEntryStatus(dailyRecord.entries[f.id]);
      if (st === 'available') available++;
      else if (st === 'limited') limited++;
      else if (st === 'sold_out') soldOut++;

      const cat = getFishCategory(f);
      if (cat === 'sea') sea++;
      else if (cat === 'backwater') backwater++;
      else shellfish++;
    }
    return {
      available,
      limited,
      soldOut,
      activeTotal: available + limited,
      sea,
      backwater,
      shellfish,
    };
  }, [fishList, dailyRecord.entries]);

  const searchOutput = useMemo(
    () =>
      runUniversalOfflineSearch({
        query: searchQuery,
        fishList,
        dailyRecord,
        allDailyRecords,
        trashList,
        settings,
        lang,
      }),
    [searchQuery, fishList, dailyRecord, allDailyRecords, trashList, settings, lang]
  );

  const hasSearch = searchQuery.trim().length > 0;

  // Always preserve exact catalog order (#01..#32) — never shuffle
  const displayedFish = useMemo(() => {
    const base = fishList.filter((f) => {
      if (categoryFilter !== 'all' && getFishCategory(f) !== categoryFilter) {
        return false;
      }
      if (filter === 'all') return true;
      const st = resolveEntryStatus(dailyRecord.entries[f.id]);
      if (filter === 'available') return st === 'available' || st === 'limited';
      return st === filter;
    });
    if (!hasSearch) return base;
    return base.filter((f) => searchOutput.matchedFishIds.has(f.id));
  }, [
    categoryFilter,
    filter,
    fishList,
    dailyRecord.entries,
    hasSearch,
    searchOutput.matchedFishIds,
  ]);

  const displayedSelectionStats = useMemo(() => {
    let selected = 0;
    let listed = 0;
    for (const f of displayedFish) {
      const st = resolveEntryStatus(dailyRecord.entries[f.id]);
      if (st === 'available' || st === 'limited') selected++;
      if (st !== 'not_listed') listed++;
    }
    return { selected, listed };
  }, [displayedFish, dailyRecord.entries]);

  const toggleNoteDrawer = useCallback((fishId: string) => {
    setExpandedNotes((prev) => ({ ...prev, [fishId]: !prev[fishId] }));
  }, []);

  const handleVoiceToggle = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const w = window as unknown as Record<string, new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    }>;
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) return;
    try {
      const rec = new SpeechRec();
      rec.lang = lang === 'ml' ? 'ml-IN' : 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript;
        if (transcript) setSearchQuery(transcript.trim());
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const handleStatusSelect = useCallback(
    (fishId: string, status: AvailabilityStatus) => {
      onUpdateEntry(fishId, {
        status,
        available: status === 'available' || status === 'limited',
      });
    },
    [onUpdateEntry]
  );

  const triggerShareAction = (target: 'whatsapp' | 'customer') => {
    if (counts.activeTotal === 0) {
      setEmptyConfirmTarget(target);
      return;
    }
    if (target === 'whatsapp') onOpenShareList();
    else onOpenCustomerSnapshot();
  };

  const lastUpdatedStr = formatTimeShort(dailyRecord.updatedAt);

  return (
    <div className="space-y-3 pb-36 md:pb-24">
      {/* Coastal Harbor Freshness & Desk Controls Card */}
      <section className="rounded-[20px] bg-white dark:bg-[#191C1C] p-3 sm:p-4 border border-[#BEC9C7] dark:border-[#3F4948] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#D1F2E1] dark:bg-[#0A3D24] text-[#004341] dark:text-[#8ED3CF] shrink-0 mt-0.5">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2 flex-wrap">
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#191C1C] dark:text-[#E1E3E2] leading-tight">
                  {t(lang, 'today_fish')}
                </h2>
                <span className="text-[11px] font-semibold text-[#146C43] dark:text-[#6EE7B7]">
                  {t(lang, 'harbor_fresh_badge')}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#3F4948] dark:text-[#BEC9C7] tabular-nums mt-0.5">
                {formatDisplayDate(dailyRecord.dateKey, lang)}
                {lastUpdatedStr
                  ? ` · ${t(lang, 'last_updated_label')} ${lastUpdatedStr}`
                  : ''}
                {' · '}
                <strong className="font-mono text-[#146C43] dark:text-[#6EE7B7]">
                  {t(lang, 'status_available')} {counts.available}
                </strong>
                {counts.limited > 0 && (
                  <>
                    {' · '}
                    <strong className="font-mono text-[#9A4D00] dark:text-[#FDBA74]">
                      {t(lang, 'status_limited')} {counts.limited}
                    </strong>
                  </>
                )}
                {counts.soldOut > 0 && (
                  <>
                    {' · '}
                    <strong className="font-mono text-[#BA1A1A] dark:text-[#FFB4AB]">
                      {t(lang, 'status_sold_out')} {counts.soldOut}
                    </strong>
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleIncludePrices(!dailyRecord.includePrices)}
            aria-pressed={dailyRecord.includePrices}
            title={t(lang, 'include_prices')}
            className={`min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition duration-120 whitespace-nowrap shrink-0 border ${
              dailyRecord.includePrices
                ? 'bg-[#004341] dark:bg-[#8ED3CF] text-white dark:text-[#003736] border-[#004341] dark:border-[#8ED3CF]'
                : 'bg-[#F2F4F3] dark:bg-[#1D2020] text-[#004341] dark:text-[#E1E3E2] border-[#BEC9C7] dark:border-[#3F4948] hover:bg-[#DAE5E3] dark:hover:bg-[#272B2A]'
            }`}
          >
            <Tag className="w-3.5 h-3.5 shrink-0" />
            <span>{t(lang, 'price_short')}</span>
            <span className="font-mono">{dailyRecord.includePrices ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Interactive Status Segmented Bar */}
        <div className="flex items-center gap-1 p-1 bg-[#F2F4F3] dark:bg-[#1D2020] rounded-[14px] overflow-x-auto no-scrollbar border border-[#BEC9C7]/60 dark:border-[#3F4948]">
          {(
            [
              ['all', `${t(lang, 'filter_all')} (${fishList.length})`],
              ['available', `${t(lang, 'filter_available')} (${counts.activeTotal})`],
              ['limited', `${t(lang, 'filter_limited')} (${counts.limited})`],
              ['sold_out', `${t(lang, 'filter_sold_out')} (${counts.soldOut})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`min-h-[38px] px-3 py-1 rounded-[10px] text-[12px] font-semibold transition duration-120 whitespace-nowrap font-mono tabular-nums shrink-0 ${
                filter === key
                  ? 'bg-white dark:bg-[#272B2A] text-[#004341] dark:text-[#8ED3CF] border border-[#BEC9C7] dark:border-[#3F4948]'
                  : 'text-[#3F4948] dark:text-[#BEC9C7] hover:text-[#004341] dark:hover:text-white border border-transparent'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Search Bar + Catch Category Chips */}
      <section className="space-y-2">
        <div className="flex items-center w-full bg-white dark:bg-[#191C1C] rounded-full border border-[#BEC9C7] dark:border-[#3F4948] pl-3.5 pr-1.5 gap-2">
          <Search className="w-4 h-4 text-[#6F7978] dark:text-[#899392] shrink-0 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            spellCheck={true}
            autoComplete="off"
            placeholder={
              listening
                ? t(lang, 'voice_listening')
                : t(lang, 'universal_search_placeholder')
            }
            aria-label={t(lang, 'universal_search_placeholder')}
            className="flex-1 min-w-0 h-11 bg-transparent text-sm text-[#191C1C] dark:text-[#E1E3E2] placeholder:text-[#6F7978] dark:placeholder:text-[#899392] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {(hasSearch || speechRecSupported) && (
            <div className="flex items-center gap-1 shrink-0">
              {hasSearch && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={t(lang, 'clear_search')}
                  className="w-9 h-9 rounded-full text-[#3F4948] dark:text-[#BEC9C7] hover:bg-[#DAE5E3] dark:hover:bg-[#272B2A] flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              {speechRecSupported && (
                <button
                  type="button"
                  onClick={handleVoiceToggle}
                  aria-label={t(lang, 'voice_search')}
                  title={t(lang, 'voice_search')}
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition duration-120 ${
                    listening
                      ? 'bg-[#AD3319] text-white'
                      : 'bg-[#F2F4F3] dark:bg-[#272B2A] text-[#004341] dark:text-[#8ED3CF] hover:bg-[#DAE5E3] dark:hover:bg-[#323535]'
                  }`}
                >
                  {listening ? (
                    <MicOff className="w-4 h-4" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Scrollable Catch Category Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {(
            [
              ['all', t(lang, 'cat_all'), fishList.length],
              ['sea', t(lang, 'cat_sea'), counts.sea],
              ['backwater', t(lang, 'cat_backwater'), counts.backwater],
              ['shellfish', t(lang, 'cat_shellfish'), counts.shellfish],
            ] as const
          ).map(([catKey, catLabel, catCount]) => {
            const active = categoryFilter === catKey;
            return (
              <button
                key={catKey}
                type="button"
                onClick={() => setCategoryFilter(catKey)}
                className={`min-h-[38px] shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition duration-120 tabular-nums border ${
                  active
                    ? 'bg-[#004341] dark:bg-[#8ED3CF] text-white dark:text-[#003736] border-[#004341] dark:border-[#8ED3CF]'
                    : 'bg-white dark:bg-[#191C1C] text-[#3F4948] dark:text-[#BEC9C7] border-[#BEC9C7] dark:border-[#3F4948] hover:bg-[#F2F4F3] dark:hover:bg-[#272B2A]'
                }`}
              >
                <span>{catLabel}</span>
                <span
                  className={`font-mono px-1.5 py-0.5 rounded-full text-[11px] leading-none ${
                    active
                      ? 'bg-white/20 dark:bg-[#003736]/15 text-white dark:text-[#003736]'
                      : 'bg-[#F2F4F3] dark:bg-[#272B2A] text-[#004341] dark:text-[#8ED3CF]'
                  }`}
                >
                  {catCount}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quick Bulk Select All / Deselect All Controls */}
        {displayedFish.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <span className="text-xs font-semibold text-[#3F4948] dark:text-[#BEC9C7] tabular-nums">
              {t(lang, 'available_count')}:{' '}
              <strong className="font-mono text-[#146C43] dark:text-[#6EE7B7]">
                {displayedSelectionStats.selected}
              </strong>
              <span className="font-mono">/{displayedFish.length}</span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5 min-w-0 max-w-full">
              <button
                type="button"
                data-testid="today-select-all"
                disabled={displayedSelectionStats.selected === displayedFish.length}
                onClick={() =>
                  onBulkAvailability(
                    displayedFish.map((f) => f.id),
                    true
                  )
                }
                className="min-h-[40px] px-3 py-1 rounded-full bg-[#D1F2E1] hover:bg-[#BBEAD2] dark:bg-[#0A3D24] dark:hover:bg-[#0F5232] border border-[#146C43]/30 dark:border-[#6EE7B7]/35 text-[#0A3D24] dark:text-[#D1F2E1] text-xs font-semibold flex items-center gap-1.5 transition duration-120 disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>{t(lang, 'select_all')}</span>
              </button>
              <button
                type="button"
                data-testid="today-deselect-all"
                disabled={displayedSelectionStats.listed === 0}
                onClick={() =>
                  onBulkAvailability(
                    displayedFish.map((f) => f.id),
                    false
                  )
                }
                className="min-h-[40px] px-3 py-1 rounded-full bg-[#F2F4F3] hover:bg-[#FFEDE9] dark:bg-[#1D2020] dark:hover:bg-[#8B1A02]/50 border border-[#BEC9C7] dark:border-[#3F4948] text-[#3F4948] hover:text-[#AD3319] dark:text-[#BEC9C7] dark:hover:text-[#FFB4A4] text-xs font-semibold flex items-center gap-1.5 transition duration-120 disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5 shrink-0" />
                <span>{t(lang, 'deselect_all')}</span>
              </button>
            </div>
          </div>
        )}

        {/* Offline Spell Check Suggestions + App-wide Search Matches */}
        {hasSearch && (
          <div className="space-y-2 pt-0.5">
            {searchOutput.spellSuggestions.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5 rounded-[16px] bg-[#FFE8CC] dark:bg-[#5C2D00]/40 border border-[#9A4D00]/30 dark:border-[#FDBA74]/40 px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-[#5C2D00] dark:text-[#FFE8CC]">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{t(lang, 'did_you_mean')}:</span>
                </span>
                {searchOutput.spellSuggestions.map((s) => (
                  <button
                    key={`${s.originalToken}_${s.suggested}`}
                    type="button"
                    onClick={() => setSearchQuery(s.replacedQuery)}
                    className="px-2.5 py-0.5 rounded-full bg-white dark:bg-[#191C1C] border border-[#9A4D00]/35 text-[#004341] dark:text-[#8ED3CF] font-semibold hover:bg-[#F2F4F3] dark:hover:bg-[#272B2A] transition duration-120"
                  >
                    {s.suggested}
                  </button>
                ))}
              </div>
            ) : (
              searchOutput.isValidKnownQuery && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#146C43] dark:text-[#6EE7B7] px-1">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{t(lang, 'spell_exact_match')}</span>
                </div>
              )
            )}

            {searchOutput.appResults.length > 0 && (
              <div className="rounded-[20px] bg-white dark:bg-[#191C1C] border border-[#BEC9C7] dark:border-[#3F4948] p-2.5 space-y-1.5">
                <p className="text-[11px] font-semibold text-[#3F4948] dark:text-[#BEC9C7] px-1">
                  {t(lang, 'app_matches_title')}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {searchOutput.appResults.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => {
                        if (res.target) onNavigateFromSearch(res.target);
                      }}
                      className="w-full text-left px-3 py-2 rounded-[12px] bg-[#F8FAF9] dark:bg-[#111414] border border-[#BEC9C7] dark:border-[#3F4948] hover:border-[#004341] dark:hover:border-[#8ED3CF] flex items-center justify-between gap-2 transition duration-120"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#191C1C] dark:text-[#E1E3E2] truncate">
                          {res.title}
                        </p>
                        {res.subtitle && (
                          <p className="text-[11px] text-[#3F4948] dark:text-[#BEC9C7] truncate">
                            {res.subtitle}
                          </p>
                        )}
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[#004341] dark:text-[#8ED3CF]" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Coastal Cleaning & Cutting Service Highlight */}
      <section className="flex items-center justify-between gap-2 bg-[#DAE5E3]/70 dark:bg-[#0A5C5A]/25 text-[#004341] dark:text-[#8ED3CF] rounded-[16px] px-3.5 py-2.5 border border-[#BEC9C7] dark:border-[#3F4948]">
        <div className="flex items-center gap-2 min-w-0">
          <Utensils className="w-4 h-4 shrink-0 text-[#0A5C5A] dark:text-[#8ED3CF]" />
          <span className="text-xs font-semibold truncate">
            {t(lang, 'cleaning_service_banner')}
          </span>
        </div>
        <span className="text-[11px] font-semibold text-[#146C43] dark:text-[#6EE7B7] shrink-0">
          {t(lang, 'natural_fresh_tag')}
        </span>
      </section>

      {/* Fish Product Grid (Exact Stored Order, Never Shuffled) */}
      {displayedFish.length === 0 ? (
        hasSearch && searchOutput.appResults.length > 0 ? null : (
          <div className="rounded-[20px] bg-white dark:bg-[#191C1C] p-6 sm:p-8 text-center border border-[#BEC9C7] dark:border-[#3F4948] space-y-3">
            <p className="text-sm sm:text-base font-semibold text-[#3F4948] dark:text-[#BEC9C7]">
              {hasSearch ? t(lang, 'no_search_results') : t(lang, 'no_fish')}
            </p>
            <button
              type="button"
              onClick={() => {
                if (hasSearch) setSearchQuery('');
                else {
                  setFilter('all');
                  setCategoryFilter('all');
                }
              }}
              className="min-h-[44px] px-5 py-2 rounded-[14px] bg-[#004341] dark:bg-[#8ED3CF] text-white dark:text-[#003736] font-semibold text-sm"
            >
              {hasSearch ? t(lang, 'clear_search') : t(lang, 'filter_all')}
            </button>
          </div>
        )
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
          {displayedFish.map((fish, idx) => (
            <TodayFishCard
              key={fish.id}
              fish={fish}
              entry={dailyRecord.entries[fish.id]}
              includePrices={dailyRecord.includePrices}
              lang={lang}
              isNoteExpanded={!!expandedNotes[fish.id]}
              onToggleAvailability={onToggleAvailability}
              onOpenPosterStudio={onOpenPosterStudio}
              onToggleNoteDrawer={toggleNoteDrawer}
              onStatusSelect={handleStatusSelect}
              onUpdateEntry={onUpdateEntry}
              eager={idx < 10}
              highPriority={idx < 4}
            />
          ))}
        </div>
      )}

      {/* Docked Share & Customer Snapshot Action Bar (sits cleanly above bottom nav) */}
      <div className="sticky bottom-[68px] md:bottom-4 z-20 pt-2">
        <div className="bg-white dark:bg-[#191C1C] p-1.5 rounded-[18px] border border-[#BEC9C7] dark:border-[#3F4948] grid grid-cols-1 min-[420px]:grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => triggerShareAction('whatsapp')}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-[14px] bg-[#004341] dark:bg-[#8ED3CF] text-white dark:text-[#003736] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#0A5C5A] dark:hover:bg-[#A6DFDC] active:scale-[0.99] transition duration-120"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span className="truncate font-mono">
              {t(lang, 'share_today')}
              {counts.activeTotal > 0 ? ` (${counts.activeTotal})` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => triggerShareAction('customer')}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-[14px] bg-[#146C43] hover:bg-[#0F5735] text-white font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition duration-120"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span className="truncate">{t(lang, 'share_customer_view')}</span>
          </button>
        </div>
      </div>

      {/* Confirm Warning Dialog when 0 Fish are Selected */}
      {emptyConfirmTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-sm rounded-t-[24px] sm:rounded-[20px] bg-white dark:bg-[#191C1C] border border-[#BEC9C7] dark:border-[#3F4948] p-6 space-y-4 pb-safe">
            <h3 className="font-display text-lg font-bold text-[#191C1C] dark:text-[#E1E3E2] leading-snug">
              {t(lang, 'no_stock_confirm_title')}
            </h3>
            <p className="text-sm text-[#3F4948] dark:text-[#BEC9C7] leading-relaxed">
              {t(lang, 'no_stock_confirm_body')}
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setEmptyConfirmTarget(null)}
                className="flex-1 min-h-[48px] px-3 py-2.5 rounded-[14px] bg-[#F2F4F3] dark:bg-[#272B2A] border border-[#BEC9C7] dark:border-[#3F4948] text-[#191C1C] dark:text-[#E1E3E2] font-semibold"
              >
                {t(lang, 'cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  const dest = emptyConfirmTarget;
                  setEmptyConfirmTarget(null);
                  if (dest === 'whatsapp') onOpenShareList();
                  else onOpenCustomerSnapshot();
                }}
                className="flex-1 min-h-[48px] px-3 py-2.5 rounded-[14px] bg-[#004341] dark:bg-[#8ED3CF] text-white dark:text-[#003736] font-semibold"
              >
                {t(lang, 'proceed_anyway')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
