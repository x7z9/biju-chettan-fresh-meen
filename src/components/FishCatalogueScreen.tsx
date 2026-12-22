import React, { useMemo, useState } from 'react';
import {
  Camera,
  Pencil,
  Plus,
  Search,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  getFishCategory,
  type FishCategoryFilter,
} from '../data/seedCatalog';
import { t } from '../data/translations';
import type { FishItem, Language } from '../types';
import { speakPronunciation } from '../utils/speechAndDate';
import { ResilientFishImage } from './ResilientFishImage';

interface FishCatalogueScreenProps {
  lang: Language;
  fishList: FishItem[];
  onAddNew: () => void;
  onEditFish: (fish: FishItem) => void;
  onDeleteFish: (fishId: string) => void;
  onOpenPosterStudio: (fish: FishItem) => void;
}

interface CatalogueFishCardProps {
  fish: FishItem;
  lang: Language;
  onEditFish: (fish: FishItem) => void;
  onAskDelete: (fishId: string) => void;
  onOpenPosterStudio: (fish: FishItem) => void;
  eager?: boolean;
  highPriority?: boolean;
}

const CatalogueFishCard: React.FC<CatalogueFishCardProps> = React.memo(
  ({
    fish,
    lang,
    onEditFish,
    onAskDelete,
    onOpenPosterStudio,
    eager = false,
    highPriority = false,
  }) => {
    const photoSrc = fish.customActualPhotos[0]?.dataUrl || fish.referenceImage;
    return (
      <article className="rounded-[20px] bg-white dark:bg-[#191C1C] p-2 sm:p-3 border border-[#BEC9C7] dark:border-[#3F4948] flex flex-col justify-between overflow-hidden min-w-0">
        <div className="min-w-0">
          <div className="relative w-full aspect-[3/4] min-h-[140px] rounded-[12px] bg-[#F2F4F3] dark:bg-[#111414] overflow-hidden flex items-center justify-center">
            <ResilientFishImage
              src={photoSrc}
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
          </div>

          <div className="mt-2 flex items-center justify-between gap-1 text-[11px] sm:text-xs text-[#3F4948] dark:text-[#BEC9C7]">
            <span>
              {t(lang, 'saved_photos_count')}:{' '}
              <strong className="font-mono tabular-nums text-[#004341] dark:text-[#8ED3CF]">
                {fish.customActualPhotos.length}
              </strong>
            </span>
          </div>

          <div className="mt-1 flex items-start justify-between gap-1">
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[15px] sm:text-[17px] font-bold text-[#191C1C] dark:text-[#E1E3E2] leading-snug break-words">
                {fish.nameMl}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#3F4948] dark:text-[#BEC9C7] leading-snug break-words mt-0.5 font-medium">
                {fish.pronunciationLatin}
              </p>
              {fish.nameEn && (
                <p className="text-[11px] sm:text-xs text-[#3F4948] dark:text-[#BEC9C7] mt-0.5 leading-snug break-words">
                  {fish.nameEn}
                </p>
              )}
              {fish.scientificName && (
                <p className="text-[11px] italic text-[#6F7978] dark:text-[#899392] mt-0.5 leading-snug break-words">
                  {fish.scientificName}
                  {fish.family ? ` · ${fish.family}` : ''}
                </p>
              )}
              {fish.seafoodClass && fish.seafoodClass !== 'finfish' && (
                <p className="text-[11px] font-semibold text-[#0A5C5A] dark:text-[#8ED3CF] mt-0.5 leading-snug break-words">
                  {t(lang, `class_${fish.seafoodClass}` as 'class_crustacean')}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => speakPronunciation(fish.pronunciationLatin)}
              className="min-w-[44px] min-h-[44px] -mr-1.5 rounded-full text-[#004341] dark:text-[#8ED3CF] hover:bg-[#DAE5E3]/70 dark:hover:bg-[#272B2A] flex items-center justify-center shrink-0 transition duration-120"
              aria-label={`${t(lang, 'listen_pronunciation')}: ${fish.pronunciationLatin}`}
            >
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          {fish.speciesNote && (
            <p className="mt-1.5 text-[11px] sm:text-xs text-[#3F4948] dark:text-[#BEC9C7] leading-snug break-words">
              {fish.speciesNote}
            </p>
          )}
        </div>

        <div className="mt-2.5 sm:mt-3 space-y-1.5 sm:space-y-2">
          <button
            type="button"
            onClick={() => onOpenPosterStudio(fish)}
            className="w-full min-h-[44px] px-2 py-2 rounded-[14px] bg-[#F2F4F3] dark:bg-[#272B2A] text-[#004341] dark:text-[#8ED3CF] border border-[#BEC9C7] dark:border-[#3F4948] font-semibold text-[11px] min-[380px]:text-xs flex items-center justify-center gap-1.5 hover:bg-[#DAE5E3] dark:hover:bg-[#323535] leading-snug text-center transition duration-120"
          >
            <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#0A5C5A] dark:text-[#8ED3CF]" />
            <span className="break-words">{t(lang, 'photo_poster')}</span>
          </button>

          <div className="flex gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => onEditFish(fish)}
              className="flex-1 min-w-0 min-h-[44px] px-2 py-2 rounded-[14px] bg-white dark:bg-[#1D2020] text-[#191C1C] dark:text-[#E1E3E2] border border-[#BEC9C7] dark:border-[#3F4948] font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-[#F2F4F3] dark:hover:bg-[#272B2A] leading-snug text-center transition duration-120"
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">{t(lang, 'edit')}</span>
            </button>
            <button
              type="button"
              onClick={() => onAskDelete(fish.id)}
              className="min-w-[44px] min-h-[44px] px-2.5 py-2 rounded-[14px] bg-[#FFDAD6]/70 dark:bg-[#93000A]/45 text-[#BA1A1A] dark:text-[#FFB4AB] border border-[#BA1A1A]/30 dark:border-[#FFB4AB]/30 font-semibold text-sm flex items-center justify-center gap-1 hover:bg-[#FFDAD6] dark:hover:bg-[#93000A]/70 shrink-0 transition duration-120"
              aria-label={`${t(lang, 'delete')} ${fish.nameMl}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </article>
    );
  }
);

export const FishCatalogueScreen: React.FC<FishCatalogueScreenProps> = ({
  lang,
  fishList,
  onAddNew,
  onEditFish,
  onDeleteFish,
  onOpenPosterStudio,
}) => {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | FishCategoryFilter>(
    'all'
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const catCounts = useMemo(() => {
    let sea = 0;
    let backwater = 0;
    let shellfish = 0;
    for (const f of fishList) {
      const cat = getFishCategory(f);
      if (cat === 'sea') sea++;
      else if (cat === 'backwater') backwater++;
      else shellfish++;
    }
    return { sea, backwater, shellfish };
  }, [fishList]);

  // Preserve exact stored photo & #01-#32 sequence without shuffling
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return fishList.filter((f) => {
      if (categoryFilter !== 'all' && getFishCategory(f) !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const refNum =
        f.referenceNumber !== null
          ? `#${String(f.referenceNumber).padStart(2, '0')} #${f.referenceNumber}`
          : '';
      return (
        f.nameMl.toLowerCase().includes(q) ||
        f.pronunciationLatin.toLowerCase().includes(q) ||
        (f.nameEn && f.nameEn.toLowerCase().includes(q)) ||
        (f.scientificName && f.scientificName.toLowerCase().includes(q)) ||
        (f.family && f.family.toLowerCase().includes(q)) ||
        (f.seafoodClass && f.seafoodClass.toLowerCase().includes(q)) ||
        (f.aliasesMl && f.aliasesMl.some((a) => a.toLowerCase().includes(q))) ||
        (refNum && refNum.includes(q))
      );
    });
  }, [fishList, query, categoryFilter]);

  return (
    <div className="space-y-3.5 pb-24">
      <section className="rounded-[20px] bg-white dark:bg-[#191C1C] p-4 border border-[#BEC9C7] dark:border-[#3F4948] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#191C1C] dark:text-[#E1E3E2] leading-snug break-words min-w-0">
            {t(lang, 'fish_catalogue_title')} <span className="font-mono text-[#004341] dark:text-[#8ED3CF]">({fishList.length})</span>
          </h2>
          <button
            type="button"
            onClick={onAddNew}
            className="min-h-[44px] px-4 py-2 rounded-[14px] bg-[#004341] dark:bg-[#8ED3CF] text-white dark:text-[#003736] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#0A5C5A] dark:hover:bg-[#A6DFDC] active:scale-[0.98] transition duration-120 leading-snug text-center"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{t(lang, 'add_fish')}</span>
          </button>
        </div>

        <div className="flex items-center w-full bg-[#F8FAF9] dark:bg-[#111414] rounded-full border border-[#BEC9C7] dark:border-[#3F4948] pl-3.5 pr-1.5 gap-2 focus-within:border-[#004341] dark:focus-within:border-[#8ED3CF]">
          <Search className="w-4 h-4 text-[#6F7978] dark:text-[#899392] shrink-0 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'search')}
            aria-label={t(lang, 'search')}
            className="flex-1 min-w-0 h-11 bg-transparent text-sm text-[#191C1C] dark:text-[#E1E3E2] placeholder:text-[#6F7978] dark:placeholder:text-[#899392] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t(lang, 'clear_search')}
              className="w-9 h-9 rounded-full text-[#3F4948] dark:text-[#BEC9C7] hover:bg-[#DAE5E3] dark:hover:bg-[#272B2A] flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {(
            [
              ['all', t(lang, 'cat_all'), fishList.length],
              ['sea', t(lang, 'cat_sea'), catCounts.sea],
              ['backwater', t(lang, 'cat_backwater'), catCounts.backwater],
              ['shellfish', t(lang, 'cat_shellfish'), catCounts.shellfish],
            ] as const
          ).map(([catKey, catLabel, catCount]) => {
            const active = categoryFilter === catKey;
            return (
              <button
                key={catKey}
                type="button"
                onClick={() => setCategoryFilter(catKey)}
                className={`min-h-[38px] shrink-0 px-3.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition duration-120 tabular-nums border ${
                  active
                    ? 'bg-[#004341] dark:bg-[#8ED3CF] text-white dark:text-[#003736] border-[#004341] dark:border-[#8ED3CF]'
                    : 'bg-[#F2F4F3] dark:bg-[#1D2020] text-[#3F4948] dark:text-[#BEC9C7] border-[#BEC9C7] dark:border-[#3F4948]'
                }`}
              >
                <span>{catLabel}</span>
                <span className="font-mono opacity-85 text-[11px]">{catCount}</span>
              </button>
            );
          })}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-[20px] bg-white dark:bg-[#191C1C] p-8 text-center border border-[#BEC9C7] dark:border-[#3F4948]">
          <p className="text-base text-[#3F4948] dark:text-[#BEC9C7] leading-relaxed">
            {t(lang, 'no_search_results')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
          {filtered.map((fish, idx) => (
            <CatalogueFishCard
              key={fish.id}
              fish={fish}
              lang={lang}
              onEditFish={onEditFish}
              onAskDelete={setConfirmDeleteId}
              onOpenPosterStudio={onOpenPosterStudio}
              eager={idx < 10}
              highPriority={idx < 4}
            />
          ))}
        </div>
      )}

      {/* Friendly Confirmation Dialog */}
      {confirmDeleteId && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-sm rounded-t-[24px] sm:rounded-[20px] bg-white dark:bg-[#191C1C] border border-[#BEC9C7] dark:border-[#3F4948] p-6 space-y-4 pb-safe">
            <h3 className="font-display text-lg font-bold text-[#191C1C] dark:text-[#E1E3E2] leading-snug break-words">
              {t(lang, 'confirm_delete')}
            </h3>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 min-h-[48px] px-3 py-2.5 rounded-[14px] bg-[#F2F4F3] dark:bg-[#272B2A] border border-[#BEC9C7] dark:border-[#3F4948] text-[#191C1C] dark:text-[#E1E3E2] font-semibold leading-snug text-center"
              >
                {t(lang, 'cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteFish(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="flex-1 min-h-[48px] px-3 py-2.5 rounded-[14px] bg-[#BA1A1A] text-white font-semibold leading-snug text-center"
              >
                {t(lang, 'delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
