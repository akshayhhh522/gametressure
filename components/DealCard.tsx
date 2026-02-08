import React, { useEffect, useRef, useState } from "react";
import { Deal, GameDeal } from "../types";
import { fetchGameDeals, getDealUrl } from "../services/cheapSharkService";
import { STORE_ICON_BY_ID, STORE_NAME_BY_ID } from "../constants";

interface DealCardProps {
  deal: Deal;
  storeNameById: Record<string, string>;
}

const DealCard: React.FC<DealCardProps> = ({ deal, storeNameById }) => {
  const savingsPercent = Math.round(parseFloat(deal.savings));
  const isGreatDeal = savingsPercent >= 75;
  const storeName =
    storeNameById[deal.storeID] ??
    STORE_NAME_BY_ID[deal.storeID] ??
    `Store ${deal.storeID}`;
  const storeIcon = STORE_ICON_BY_ID[deal.storeID] ?? "fa-solid fa-store";
  const [otherDeals, setOtherDeals] = useState<GameDeal[] | null>(null);
  const [loadingPrices, setLoadingPrices] = useState(false);
  const [pricesError, setPricesError] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const hasLoadedRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  const handleMouseEnter = async () => {
    if (hasLoadedRef.current || !deal.gameID) return;
    setLoadingPrices(true);
    setPricesError(false);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const data = await fetchGameDeals(deal.gameID, controller.signal);
      if (controller.signal.aborted) return;

      const sorted = [...data].sort(
        (a, b) => parseFloat(a.price) - parseFloat(b.price),
      );
      setOtherDeals(sorted);
      hasLoadedRef.current = true;
    } catch (err) {
      if (controller.signal.aborted) return;
      setPricesError(true);
      console.error(err);
    } finally {
      if (!controller.signal.aborted) {
        setLoadingPrices(false);
      }
    }
  };

  const formatPrice = (value: string) => {
    const numeric = Number.parseFloat(value);
    if (Number.isNaN(numeric)) return value;
    return numeric.toFixed(2);
  };

  const openPopup = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    setPopupOpen(true);
    handleMouseEnter();
  };

  const scheduleClosePopup = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = setTimeout(() => {
      setPopupOpen(false);
    }, 120);
  };

  return (
    <div className="group relative break-inside-avoid mb-3 sm:mb-4 md:mb-6">
      <a
        href={getDealUrl(deal.dealID)}
        target="_blank"
        rel="noopener noreferrer"
        className="relative flex flex-col bg-white/90 dark:bg-slate-900/80 rounded-xl overflow-hidden border border-slate-200/70 dark:border-slate-800 hover:border-cyan-400 transition-all duration-300 shadow-sm hover:shadow-cyan-500/30 transform hover:scale-[1.02]"
        onMouseEnter={openPopup}
        onMouseLeave={scheduleClosePopup}
        onFocus={openPopup}
        onBlur={scheduleClosePopup}
      >
        <div className="relative">
          <img
            src={deal.thumb}
            alt={deal.title}
            className="w-full h-auto object-contain transition-transform duration-500 group-hover:scale-[1.02]"
            loading="lazy"
          />
        </div>

        <div className="p-3 sm:p-4 flex flex-col flex-grow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[9px] sm:text-[10px] font-semibold rounded-full bg-slate-900/80 text-cyan-100 px-2 py-1 ring-1 ring-cyan-400/30">
              {storeName}
            </span>
            <span
              className={`text-[9px] sm:text-[10px] font-bold rounded-full px-2 py-1 ${
                isGreatDeal
                  ? "bg-rose-500/90 text-slate-950"
                  : "bg-cyan-400/90 text-slate-950"
              }`}
            >
              -{savingsPercent}%
            </span>
          </div>
          <h3 className="text-[13px] sm:text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-2 mb-2 min-h-[2.25rem] sm:min-h-[2.5rem]">
            {deal.title}
          </h3>

          <div className="mt-auto flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 line-through">
                ${deal.normalPrice}
              </span>
              <span className="text-base sm:text-lg font-extrabold text-cyan-500 dark:text-cyan-400">
                ${deal.salePrice}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              {deal.steamRatingPercent !== "0" && (
                <div className="flex items-center text-[9px] sm:text-[10px] text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-slate-800/70 px-2 py-1 rounded">
                  <i className={`${storeIcon} mr-1`}></i>
                  {deal.steamRatingPercent}%
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tap-friendly Overlay for Mobile */}
        <div className="absolute inset-0 md:hidden pointer-events-none active:bg-slate-900/5 dark:active:bg-white/5 transition-colors"></div>
      </a>

      <div
        className={`absolute top-4 left-full ml-4 w-72 transition-[opacity,transform] duration-200 ease-out hidden md:block z-20 ${
          popupOpen
            ? "opacity-100 pointer-events-auto translate-y-0 scale-100"
            : "opacity-0 pointer-events-none translate-y-2 scale-95"
        }`}
        onMouseEnter={openPopup}
        onMouseLeave={scheduleClosePopup}
      >
        <div className="relative rounded-2xl border border-cyan-200/60 dark:border-cyan-900/60 bg-gradient-to-br from-white/90 via-cyan-50/80 to-rose-50/70 dark:from-slate-950/95 dark:via-cyan-950/30 dark:to-rose-950/30 backdrop-blur-xl shadow-[0_20px_60px_-20px_rgba(34,211,238,0.45)]">
          <div className="absolute inset-0 rounded-2xl border border-white/60 dark:border-white/5"></div>
          <div className="relative px-4 py-3 border-b border-cyan-200/40 dark:border-cyan-900/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-500/90 dark:text-cyan-300/80">
                <i className="fa-solid fa-chart-line"></i>
                Price Radar
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                Live scan
              </div>
            </div>
            <div className="mt-2 text-[11px] font-medium text-slate-600 dark:text-slate-300">
              Compare stores at a glance
            </div>
          </div>
          <div className="relative p-4 space-y-2 max-h-64 overflow-auto">
            {loadingPrices ? (
              <div className="space-y-2">
                {[...Array(4)].map((_, index) => (
                  <div key={index} className="shimmer h-8 rounded-lg"></div>
                ))}
              </div>
            ) : pricesError ? (
              <div className="text-xs text-rose-500">
                Unable to load prices.
              </div>
            ) : otherDeals && otherDeals.length > 0 ? (
              otherDeals.map((otherDeal, index) => {
                const otherStoreName =
                  storeNameById[otherDeal.storeID] ??
                  STORE_NAME_BY_ID[otherDeal.storeID] ??
                  `Store ${otherDeal.storeID}`;
                const otherStoreIcon =
                  STORE_ICON_BY_ID[otherDeal.storeID] ?? "fa-solid fa-store";
                const isCheapest = index === 0;

                return (
                  <a
                    key={otherDeal.dealID}
                    href={getDealUrl(otherDeal.dealID)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group/item flex items-center justify-between gap-3 rounded-xl px-3 py-2 transition-all duration-200 ${
                      isCheapest
                        ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 ring-1 ring-cyan-400/30"
                        : "hover:bg-cyan-50/70 dark:hover:bg-cyan-900/20"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/80 dark:bg-slate-900/70 shadow-sm">
                        <i className={otherStoreIcon}></i>
                      </span>
                      <span className="font-semibold">{otherStoreName}</span>
                      {isCheapest && (
                        <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-500 dark:text-cyan-300">
                          Best
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                      ${formatPrice(otherDeal.price)}
                      <i className="fa-solid fa-arrow-up-right-from-square text-[10px] text-slate-400 group-hover/item:text-cyan-400"></i>
                    </div>
                  </a>
                );
              })
            ) : (
              <div className="text-xs text-slate-500 dark:text-slate-400">
                No additional prices found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DealCard;
