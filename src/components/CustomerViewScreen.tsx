import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  Search,
  ShieldCheck,
  Utensils,
  Volume2,
  X,
} from 'lucide-react';
import { BUSINESS_LOGO_PATH, resolvePublicAsset } from '../data/seedCatalog';
import { t } from '../data/translations';
import type {
  CustomerSnapshotV1,
  FishItem,
  Language,
  PriceUnit,
  SnapshotFishItemV1,
} from '../types';
import { formatSnapshotAge } from '../utils/customerSnapshot';
import { formatDisplayDate, speakPronunciation } from '../utils/speechAndDate';
import { ResilientFishImage } from './ResilientFishImage';
import { openWhatsAppTextLink } from '../utils/whatsappHelper';
import { GlossaryModal } from './GlossaryModal';

interface CustomerViewScreenProps {
  snapshot: CustomerSnapshotV1 | null;
  fallbackPhoneDisplay?: string;
  fallbackPhoneDigits?: string;
  catalogForGlossary: FishItem[];
  onExitToSeller?: () => void;
}

function unitSuffix(unit: PriceUnit | undefined, lang: Language): string {
  if (lang === 'en') {
    if (unit === 'per_piece') return '/piece';
    if (unit === 'per_packet') return '/packet';
    return '/kg';
  }
  if (unit === 'per_piece') return '/എണ്ണം';
  if (unit === 'per_packet') return '/പാക്കറ്റ്';
  return '/കിലോ';
}

export const CustomerViewScreen: React.FC<CustomerViewScreenProps> = ({
  snapshot,
  fallbackPhoneDisplay,
  fallbackPhoneDigits,
  catalogForGlossary,
  onExitToSeller,
}) => {
  const [lang, setLang] = useState<Language>(snapshot?.lang || 'ml');
  const [filter, setFilter] = useState<'all' | 'available' | 'limited' | 'sold_out'>(
    'all'
  );
  const [query, setQuery] = useState('');
  const [showGlossary, setShowGlossary] = useState(false);

  const counts = useMemo(() => {
    const items = snapshot?.items || [];
    return {
      all: items.length,
      available: items.filter((i) => i.status === 'available').length,
      limited: items.filter((i) => i.status === 'limited').length,
      sold_out: items.filter((i) => i.status === 'sold_out').length,
    };
  }, [snapshot]);

  const displayedItems = useMemo(() => {
    const items = snapshot?.items || [];
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter !== 'all' && item.status !== filter) return false;
      if (!q) return true;
      return (
        item.nameMl.toLowerCase().includes(q) ||
        item.pron.toLowerCase().includes(q) ||
        (item.nameEn && item.nameEn.toLowerCase().includes(q)) ||
        (item.refNum !== null && `#${String(item.refNum).padStart(2, '0')}`.includes(q))
      );
    });
  }, [snapshot, filter, query]);

  const sendPerFishWhatsApp = (
    item: SnapshotFishItemV1,
    intent: 'price' | 'avail' | 'order'
  ) => {
    if (!snapshot?.phoneDigits) return;
    const isEn = lang === 'en';
    let msg = '';
    if (intent === 'price') {
      msg = isEn
        ? `Hi ${snapshot.owner}, could you confirm today's rate for ${item.nameMl} (${item.pron})?`
        : `നമസ്കാരം ${snapshot.owner}, ഇന്ന് ${item.nameMl}-ന്റെ വില എത്രയാണെന്ന് പറയാമോ?`;
    } else if (intent === 'avail') {
      msg = isEn
        ? `Hi ${snapshot.owner}, is ${item.nameMl} (${item.pron}) still available now?`
        : `നമസ്കാരം ${snapshot.owner}, ${item.nameMl} ഇപ്പോഴും ലഭ്യമാണോ?`;
    } else {
      msg = isEn
        ? `Hi ${snapshot.owner}, I would like to enquire about ordering ${item.nameMl} (${item.pron}) from your ${snapshot.dateKey} catch.`
        : `നമസ്കാരം ${snapshot.owner}, ഇന്നത്തെ ${item.nameMl} വേണം — ലഭ്യമാണെങ്കിൽ അറിയിക്കാമോ?`;
    }
    openWhatsAppTextLink(msg, snapshot.phoneDigits);
  };

  if (!snapshot) {
    const cleanDigits = fallbackPhoneDigits?.replace(/[^0-9]/g, '') || '919544433018';
    const displayNum = fallbackPhoneDisplay || '+91 95444 33018';
    return (
      <div className="min-h-screen bg-[#F8FAF9] dark:bg-[#111414] text-[#191C1C] dark:text-[#E1E3E2] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-[20px] bg-white dark:bg-[#191C1C] border border-[#BEC9C7] dark:border-[#3F4948] p-6 space-y-4 text-center">
          <img
            src={BUSINESS_LOGO_PATH}
            alt="Biju Chettante Fresh Fish"
            className="w-16 h-16 rounded-full mx-auto object-cover border border-[#BEC9C7] dark:border-[#3F4948]"
          />
          <h1 className="font-display text-lg font-bold text-[#004341] dark:text-[#8ED3CF] leading-snug">
            {t(lang, 'customer_missing_title')}
          </h1>
          <p className="text-sm text-[#3F4948] dark:text-[#BEC9C7] leading-relaxed">
            {t(lang, 'customer_missing_body')}
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <a
              href={`tel:+${cleanDigits}`}
              className="min-h-[48px] px-4 py-3 rounded-[14px] bg-[#004341] text-white font-semibold text-sm flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span className="font-mono">
                {t(lang, 'call_now')}: {displayNum}
              </span>
            </a>
            <button
              type="button"
              onClick={() =>
                openWhatsAppTextLink(
                  lang === 'en'
                    ? "Hi Biju R, please send today's fresh fish list."
                    : 'നമസ്കാരം ബിജു R, ഇന്നത്തെ ഫ്രെഷ് മീൻ പട്ടിക അയക്കാമോ?',
                  cleanDigits
                )
              }
              className="min-h-[48px] px-4 py-3 rounded-[14px] bg-[#146C43] text-white font-semibold text-sm flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{t(lang, 'whatsapp_now')}</span>
            </button>
            {onExitToSeller && (
              <button
                type="button"
                onClick={onExitToSeller}
                className="min-h-[44px] px-4 py-2 rounded-[14px] bg-[#F2F4F3] dark:bg-[#272B2A] border border-[#BEC9C7] dark:border-[#3F4948] text-[#004341] dark:text-[#8ED3CF] font-semibold text-xs"
              >
                {t(lang, 'back_to_seller_mode')}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const age = formatSnapshotAge(snapshot.createdAt, lang);

  return (
    <div className="min-h-screen bg-[#F8FAF9] dark:bg-[#111414] text-[#191C1C] dark:text-[#E1E3E2] pb-28">
      {/* Coastal Crisp Read-Only Customer Header */}
      <header className="sticky top-0 z-30 bg-white dark:bg-[#191C1C] text-[#191C1C] dark:text-[#E1E3E2] border-b border-[#BEC9C7] dark:border-[#3F4948] pt-safe">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <img
              src={BUSINESS_LOGO_PATH}
              alt={snapshot.businessMl}
              className="w-10 h-10 rounded-full object-cover shrink-0 border border-[#BEC9C7] dark:border-[#3F4948] bg-white"
            />
            <div className="min-w-0">
              <h1 className="font-display text-sm sm:text-lg font-bold text-[#004341] dark:text-[#8ED3CF] leading-tight truncate">
                {lang === 'en' ? snapshot.businessEn : snapshot.businessMl}
              </h1>
              <p className="text-[11px] sm:text-xs font-semibold text-[#0A5C5A] dark:text-[#BEC9C7] truncate">
                {lang === 'en' ? snapshot.locEn : snapshot.locMl} ·{' '}
                {formatDisplayDate(snapshot.dateKey, lang)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowGlossary(true)}
              aria-label={t(lang, 'glossary_btn')}
              title={t(lang, 'glossary_btn')}
              className="min-h-[40px] min-w-[40px] px-2.5 rounded-full bg-[#F2F4F3] dark:bg-[#272B2A] border border-[#BEC9C7] dark:border-[#3F4948] hover:bg-[#DAE5E3] dark:hover:bg-[#323535] text-[#004341] dark:text-[#8ED3CF] text-xs font-semibold flex items-center gap-1 transition duration-120"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t(lang, 'glossary_btn')}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              aria-label={t(lang, 'print_menu')}
              title={t(lang, 'print_menu')}
              className="hidden sm:flex min-h-[40px] min-w-[40px] px-2.5 rounded-full bg-[#F2F4F3] dark:bg-[#272B2A] border border-[#BEC9C7] dark:border-[#3F4948] hover:bg-[#DAE5E3] dark:hover:bg-[#323535] text-[#004341] dark:text-[#8ED3CF] text-xs font-semibold items-center gap-1 transition duration-120"
            >
              <Printer className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => setLang(lang === 'ml' ? 'en' : 'ml')}
              className="min-h-[40px] px-3 py-1.5 rounded-full bg-[#004341] dark:bg-[#8ED3CF] text-white dark:text-[#003736] text-xs font-semibold"
            >
              {lang === 'ml' ? 'EN' : 'മലയാളം'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3 sm:px-6 pt-3 sm:pt-5 space-y-3.5">
        {/* Static Snapshot Freshness Notice */}
        <div
          className={`rounded-[20px] p-3.5 text-xs sm:text-sm border flex items-start gap-2.5 leading-relaxed ${
            age.isStale
              ? 'bg-[#FFE8CC] dark:bg-[#5C2D00]/45 border-[#9A4D00]/35 dark:border-[#FDBA74]/40 text-[#5C2D00] dark:text-[#FFE8CC]'
              : 'bg-[#004341] dark:bg-[#0A5C5A]/45 border-[#004341] dark:border-[#8ED3CF]/35 text-white dark:text-[#E1E3E2]'
          }`}
        >
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
              age.isStale
                ? 'bg-[#9A4D00]/15 text-[#9A4D00] dark:bg-[#5C2D00] dark:text-[#FDBA74]'
                : 'bg-white/15 text-[#D1F2E1]'
            }`}
          >
            {age.isStale ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
          </span>
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="font-display font-bold">
              {age.label} · {snapshot.owner}
            </p>
            <p className={age.isStale ? 'text-[#5C2D00]/90 dark:text-[#FFE8CC]/90' : 'text-white/85 dark:text-[#BEC9C7]'}>
              {age.isStale
                ? t(lang, 'customer_stale_notice')
                : t(lang, 'customer_static_notice')}
            </p>
          </div>
        </div>

        {/* Search + Status Filter Chips */}
        <section className="space-y-2">
          <div className="flex items-center w-full bg-white dark:bg-[#191C1C] rounded-full border border-[#BEC9C7] dark:border-[#3F4948] pl-3.5 pr-1.5 gap-2">
            <Search className="w-4 h-4 text-[#6F7978] dark:text-[#899392] shrink-0 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(lang, 'search')}
              aria-label={t(lang, 'search')}
              className="flex-1 min-w-0 h-11 bg-transparent text-sm text-[#191C1C] dark:text-[#E1E3E2] placeholder:text-[#6F7978] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t(lang, 'clear_search')}
                className="w-9 h-9 rounded-full text-[#3F4948] flex items-center justify-center hover:bg-[#DAE5E3] dark:hover:bg-[#272B2A] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {(
              [
                ['all', t(lang, 'filter_all'), counts.all],
                ['available', t(lang, 'status_available'), counts.available],
                ['limited', t(lang, 'status_limited'), counts.limited],
                ['sold_out', t(lang, 'status_sold_out'), counts.sold_out],
              ] as const
            ).map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`min-h-[38px] shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition duration-120 font-mono tabular-nums border ${
                  filter === key
                    ? 'bg-[#004341] dark:bg-[#8ED3CF] text-white dark:text-[#003736] border-[#004341] dark:border-[#8ED3CF]'
                    : 'bg-white dark:bg-[#191C1C] text-[#3F4948] dark:text-[#BEC9C7] border-[#BEC9C7] dark:border-[#3F4948]'
                }`}
              >
                {label} ({count})
              </button>
            ))}
          </div>
        </section>

        {/* Cleaning & Cutting Note */}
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

        {/* Fish Grid (Exact Unshuffled Order) */}
        {displayedItems.length === 0 ? (
          <div className="rounded-[20px] bg-white dark:bg-[#191C1C] border border-[#BEC9C7] dark:border-[#3F4948] p-8 text-center text-sm text-[#3F4948] dark:text-[#BEC9C7]">
            {t(lang, 'no_search_results')}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
            {displayedItems.map((item, idx) => {
              const imgUrl = item.img ? resolvePublicAsset(item.img) : null;
              const isLimited = item.status === 'limited';
              const isSold = item.status === 'sold_out';
              const details = [item.size, item.qty, item.source, item.note]
                .filter(Boolean)
                .join(' · ');

              return (
                <article
                  key={item.id}
                  className={`rounded-[20px] p-2 sm:p-3 flex flex-col justify-between overflow-hidden min-w-0 ${
                    isSold
                      ? 'bg-[#ECEEED] dark:bg-[#1D2020] border border-[#BEC9C7] dark:border-[#3F4948] opacity-80'
                      : isLimited
                        ? 'bg-[#FFE8CC]/35 dark:bg-[#5C2D00]/20 border border-[#9A4D00]/50 dark:border-[#FDBA74]/45'
                        : 'bg-white dark:bg-[#191C1C] border border-[#BEC9C7] dark:border-[#3F4948]'
                  }`}
                >
                  <div>
                    <div className="relative w-full aspect-[3/4] min-h-[140px] rounded-[12px] bg-[#F2F4F3] dark:bg-[#111414] overflow-hidden flex items-center justify-center">
                      <ResilientFishImage
                        src={imgUrl}
                        fallbackSrc={item.img}
                        alt={`${item.nameMl} (${item.pron})`}
                        fallbackLabel={item.nameMl}
                        eager={idx < 10}
                        highPriority={idx < 4}
                      />
                      {item.refNum !== null && (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-[8px] bg-[#004341]/90 text-white text-[10px] font-mono font-semibold tabular-nums">
                          #{String(item.refNum).padStart(2, '0')}
                        </span>
                      )}
                      <span
                        className={`absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-[8px] text-[10px] font-semibold ${
                          isSold
                            ? 'bg-[#FFDAD6] text-[#93000A] border border-[#BA1A1A]/30'
                            : isLimited
                              ? 'bg-[#FFE8CC] text-[#5C2D00] border border-[#9A4D00]/30'
                              : 'bg-[#D1F2E1] text-[#0A3D24] border border-[#146C43]/30'
                        }`}
                      >
                        {isSold
                          ? t(lang, 'status_sold_out')
                          : isLimited
                            ? t(lang, 'status_limited')
                            : t(lang, 'status_available')}
                      </span>
                    </div>

                    <div className="mt-2 flex items-start justify-between gap-1">
                      <div className="min-w-0 flex-1">
                        <h2 className="font-display text-[15px] sm:text-[17px] font-bold text-[#191C1C] dark:text-[#E1E3E2] leading-snug break-words">
                          {item.nameMl}
                        </h2>
                        <p className="text-xs sm:text-[13px] text-[#3F4948] dark:text-[#BEC9C7] leading-snug break-words font-medium">
                          {item.pron}
                          {item.nameEn ? ` · ${item.nameEn}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakPronunciation(item.pron)}
                        className="min-w-[40px] min-h-[40px] -mr-1 rounded-full flex items-center justify-center shrink-0 text-[#004341] dark:text-[#8ED3CF] hover:bg-[#DAE5E3]/70 dark:hover:bg-[#272B2A]"
                        aria-label={`${t(lang, 'listen_pronunciation')}: ${item.pron}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    {!isSold && item.priceOnCall ? (
                      <p className="mt-1.5 text-xs sm:text-sm font-semibold text-[#004341] dark:text-[#8ED3CF]">
                        {t(lang, 'call_to_confirm_price')}
                      </p>
                    ) : !isSold && item.price ? (
                      <p className="mt-1.5 font-mono text-sm sm:text-base font-semibold text-[#AD3319] dark:text-[#FFB4A4] tabular-nums">
                        ₹{item.price} {unitSuffix(item.unit, lang)}
                      </p>
                    ) : null}

                    {details && (
                      <p className="mt-1 text-xs text-[#3F4948] dark:text-[#BEC9C7] leading-snug break-words">
                        {details}
                      </p>
                    )}
                  </div>

                  {snapshot.phoneDigits && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          sendPerFishWhatsApp(
                            item,
                            isLimited ? 'avail' : item.price ? 'order' : 'price'
                          )
                        }
                        className="flex-1 min-h-[44px] px-2.5 py-1.5 rounded-[14px] bg-[#004341] dark:bg-[#0A5C5A] text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#0A5C5A] transition duration-120"
                      >
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isSold
                            ? t(lang, 'check_avail_wa')
                            : item.price
                              ? t(lang, 'enquire_order_wa')
                              : t(lang, 'ask_price_wa')}
                        </span>
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Crisp Sticky Contact Bar */}
      {(snapshot.phoneDigits || snapshot.mapsUrl) && (
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-white dark:bg-[#191C1C] border-t border-[#BEC9C7] dark:border-[#3F4948] px-3 py-2 pb-safe">
          <div className="max-w-3xl mx-auto flex items-center gap-2">
            {snapshot.phoneDigits && snapshot.phone && (
              <>
                <a
                  href={`tel:+${snapshot.phoneDigits}`}
                  className="flex-1 min-h-[44px] px-3 py-2 rounded-[14px] bg-[#004341] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span className="truncate font-mono">{snapshot.phone}</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    openWhatsAppTextLink(
                      lang === 'en'
                        ? `Hi ${snapshot.owner}, checking today's fish availability.`
                        : `നമസ്കാരം ${snapshot.owner}, ഇന്നത്തെ മീൻ ലഭ്യത അറിയാനാണ്.`,
                      snapshot.phoneDigits
                    )
                  }
                  className="flex-1 min-h-[44px] px-3 py-2 rounded-[14px] bg-[#146C43] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>{t(lang, 'whatsapp_now')}</span>
                </button>
              </>
            )}
            {snapshot.mapsUrl && (
              <a
                href={snapshot.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t(lang, 'directions_btn')}
                className="min-h-[44px] px-3 py-2 rounded-[14px] bg-[#F2F4F3] dark:bg-[#272B2A] border border-[#BEC9C7] dark:border-[#3F4948] text-[#004341] dark:text-[#8ED3CF] font-semibold text-xs flex items-center justify-center gap-1 shrink-0"
              >
                <MapPin className="w-4 h-4 shrink-0 text-[#AD3319] dark:text-[#FFB4A4]" />
                <span className="hidden sm:inline">{t(lang, 'directions_btn')}</span>
              </a>
            )}
          </div>
        </div>
      )}

      {showGlossary && (
        <GlossaryModal
          lang={lang}
          fishList={catalogForGlossary}
          onClose={() => setShowGlossary(false)}
        />
      )}
    </div>
  );
};
