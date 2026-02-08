import React from "react";
import { MAJOR_STORES } from "../constants";

interface StoreFilterProps {
  selectedStore: string | null;
  onSelectStore: (storeId: string | null) => void;
}

const StoreFilter: React.FC<StoreFilterProps> = ({
  selectedStore,
  onSelectStore,
}) => {
  return (
    <div className="flex overflow-x-auto pb-4 gap-2 scrollbar-hide no-scrollbar">
      <button
        onClick={() => onSelectStore(null)}
        className={`flex-none px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all min-h-[38px] sm:min-h-[44px] flex items-center justify-center border ${
          selectedStore === null
            ? "bg-cyan-400 border-cyan-300 text-slate-900 shadow-lg shadow-cyan-500/30"
            : "bg-white/80 dark:bg-slate-900/70 border-slate-200/70 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-cyan-300 dark:hover:border-cyan-500/60"
        }`}
      >
        All Stores
      </button>
      <button
        onClick={() => onSelectStore("free")}
        className={`flex-none px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all min-h-[38px] sm:min-h-[44px] flex items-center justify-center space-x-2 border ${
          selectedStore === "free"
            ? "bg-cyan-400 border-cyan-300 text-slate-900 shadow-lg shadow-cyan-500/30"
            : "bg-white/80 dark:bg-slate-900/70 border-slate-200/70 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-cyan-300 dark:hover:border-cyan-500/60"
        }`}
      >
        <i className="fa-solid fa-gift"></i>
        <span>Free</span>
      </button>
      {MAJOR_STORES.map((store) => (
        <button
          key={store.id}
          onClick={() => onSelectStore(store.id)}
          className={`flex-none px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all min-h-[38px] sm:min-h-[44px] flex items-center justify-center space-x-2 border ${
            selectedStore === store.id
              ? "bg-cyan-400 border-cyan-300 text-slate-900 shadow-lg shadow-cyan-500/30"
              : "bg-white/80 dark:bg-slate-900/70 border-slate-200/70 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-cyan-300 dark:hover:border-cyan-500/60"
          }`}
        >
          <i className={store.icon}></i>
          <span>{store.name}</span>
        </button>
      ))}
    </div>
  );
};

export default StoreFilter;
