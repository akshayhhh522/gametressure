import React, { useState, useEffect, useCallback, useRef } from "react";
import { Deal } from "./types";
import { fetchDeals, fetchStores } from "./services/cheapSharkService";
import DealCard from "./components/DealCard";
import StoreFilter from "./components/StoreFilter";

const App: React.FC = () => {
  const SEARCH_DEBOUNCE_MS = 300;
  const MIN_SEARCH_LENGTH = 2;
  const LOADING_DELAY_MS = 150;

  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStore, setSelectedStore] = useState<string | null>("1");
  const [error, setError] = useState<string | null>(null);
  const [storeNameById, setStoreNameById] = useState<Record<string, string>>(
    {},
  );

  // Theme state initialized from localStorage with a fallback to dark mode
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
      // Default to dark mode for that "gamer" aesthetic
      return "dark";
    }
    return "dark";
  });

  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadingDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const storesAbortRef = useRef<AbortController | null>(null);

  // Apply theme to document element immediately on state change
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const loadDeals = useCallback(async (store: string | null, query: string) => {
    const requestId = ++requestIdRef.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      if (loadingDelayRef.current) {
        clearTimeout(loadingDelayRef.current);
      }

      loadingDelayRef.current = setTimeout(() => {
        if (requestId === requestIdRef.current) {
          setLoading(true);
        }
      }, LOADING_DELAY_MS);

      setError(null);
      const isFreeMode = store === "free";
      const storeFilter = isFreeMode ? null : store;
      const upperPrice = isFreeMode ? 0 : 30;
      const data = await fetchDeals(
        storeFilter,
        upperPrice,
        query,
        controller.signal,
      );
      const filtered = isFreeMode
        ? data.filter((deal) => Number.parseFloat(deal.salePrice) === 0)
        : data;
      if (requestId !== requestIdRef.current) return;
      setDeals(filtered);
    } catch (err) {
      if (controller.signal.aborted) return;
      if (requestId !== requestIdRef.current) return;
      setError("Could not load deals. Please try again later.");
      console.error(err);
    } finally {
      if (requestId === requestIdRef.current) {
        if (loadingDelayRef.current) {
          clearTimeout(loadingDelayRef.current);
        }
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadDeals(selectedStore, "");
  }, [loadDeals, selectedStore]);

  useEffect(() => {
    storesAbortRef.current?.abort();
    const controller = new AbortController();
    storesAbortRef.current = controller;

    const loadStores = async () => {
      try {
        const stores = await fetchStores(controller.signal);
        if (controller.signal.aborted) return;

        const map = stores.reduce<Record<string, string>>((acc, store) => {
          acc[store.storeID] = store.storeName;
          return acc;
        }, {});
        setStoreNameById(map);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
      }
    };

    loadStores();

    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      if (loadingDelayRef.current) {
        clearTimeout(loadingDelayRef.current);
      }
      abortRef.current?.abort();
      storesAbortRef.current?.abort();
    };
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      const trimmed = value.trim();
      if (trimmed.length === 0) {
        loadDeals(selectedStore, "");
        return;
      }

      if (trimmed.length < MIN_SEARCH_LENGTH) {
        return;
      }

      loadDeals(selectedStore, trimmed);
    }, SEARCH_DEBOUNCE_MS);
  };

  const handleStoreChange = (storeId: string | null) => {
    setSelectedStore(storeId);
    setSearchTerm("");
  };

  return (
    <div className="min-h-screen transition-colors duration-300">
      {/* Header & Sticky Search Area */}
      <header className="sticky top-0 z-40 bg-white/70 dark:bg-slate-950/80 backdrop-blur-md border-b border-cyan-200/40 dark:border-cyan-900/50 px-3 sm:px-4 pt-4 sm:pt-6 pb-3 sm:pb-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <div className="flex items-center space-x-2">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-cyan-400 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/40">
                <i className="fa-solid fa-gem text-white text-lg sm:text-xl"></i>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white brand-title">
                Game
                <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-rose-400 text-transparent bg-clip-text">
                  Tressure
                </span>
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center text-slate-500 dark:text-slate-400 text-sm">
                <span className="flex items-center mr-4">
                  <i className="fa-solid fa-check-circle text-cyan-400 mr-1"></i>{" "}
                  Live
                </span>
                <span className="flex items-center">
                  <i className="fa-solid fa-tags text-rose-400 mr-1"></i> Deals
                </span>
              </div>

              {/* Theme Switcher Button */}
              <button
                onClick={toggleTheme}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-slate-100/80 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700 hover:border-cyan-400 transition-all duration-300 active:scale-95 shadow-sm"
                aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              >
                <i
                  className={`fa-solid ${theme === "light" ? "fa-moon" : "fa-sun text-yellow-400"} transition-transform duration-500 ${theme === "light" ? "rotate-0" : "rotate-[360deg]"}`}
                ></i>
              </button>
            </div>
          </div>

          <div className="flex flex-col space-y-3 sm:space-y-4">
            <div className="relative group">
              <i className="fa-solid fa-magnifying-glass absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-cyan-400 transition-colors"></i>
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder="Search deals (e.g., Cyberpunk 2077)..."
                className="w-full bg-white/90 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700 rounded-xl py-2.5 sm:py-3 pl-10 sm:pl-12 pr-3 sm:pr-4 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400 transition-all min-h-[44px] sm:min-h-[48px] shadow-sm"
              />
            </div>

            <StoreFilter
              selectedStore={selectedStore}
              onSelectStore={handleStoreChange}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 mt-6 sm:mt-8">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => (
              <div
                key={i}
                className="animate-pulse bg-white dark:bg-slate-800 rounded-xl h-64 border border-slate-200 dark:border-slate-700"
              ></div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
              <i className="fa-solid fa-circle-exclamation text-red-500 text-3xl"></i>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              Oops! Something went wrong
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">{error}</p>
            <button
              onClick={() => loadDeals(selectedStore, searchTerm)}
              className="bg-gradient-to-r from-cyan-500 to-rose-500 hover:from-cyan-400 hover:to-rose-400 text-slate-900 px-6 py-2 rounded-lg font-bold transition-colors shadow-lg shadow-cyan-500/30"
            >
              Retry
            </button>
          </div>
        ) : deals.length > 0 ? (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-700 dark:text-slate-300">
                {selectedStore === "free"
                  ? "Free Deals"
                  : searchTerm
                    ? `Results for "${searchTerm}"`
                    : "Current Hot Deals"}
              </h2>
              <span className="text-xs text-cyan-500/80 dark:text-cyan-300/80 uppercase tracking-widest font-semibold bg-cyan-50/80 dark:bg-cyan-950/40 px-2 py-1 rounded">
                {deals.length} Results
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 md:block md:columns-3 lg:columns-4 xl:columns-5 md:gap-6">
              {deals.map((deal) => (
                <DealCard
                  key={deal.dealID}
                  deal={deal}
                  storeNameById={storeNameById}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
              <i className="fa-solid fa-ghost text-slate-400 dark:text-slate-500 text-3xl"></i>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              No deals found
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              Try searching for something else or changing the store filter.
            </p>
          </div>
        )}
      </main>

      {/* Simple Footer */}
      <footer className="mt-20 border-t border-cyan-200/40 dark:border-cyan-900/50 py-10 px-4 text-center">
        <p className="text-slate-500 text-sm">
          Powered by{" "}
          <a
            href="https://www.cheapshark.com/api"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-500 dark:text-cyan-300 hover:underline font-medium"
          >
            CheapShark API
          </a>
        </p>
        <div className="flex justify-center space-x-6 mt-6 text-slate-400 dark:text-slate-600">
          <i className="fa-brands fa-github text-xl hover:text-cyan-400 dark:hover:text-cyan-300 cursor-pointer transition-colors"></i>
          <i className="fa-brands fa-twitter text-xl hover:text-cyan-400 dark:hover:text-cyan-300 cursor-pointer transition-colors"></i>
          <i className="fa-solid fa-envelope text-xl hover:text-cyan-400 dark:hover:text-cyan-300 cursor-pointer transition-colors"></i>
        </div>
      </footer>
    </div>
  );
};

export default App;
