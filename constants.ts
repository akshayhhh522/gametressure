import { StoreInfo } from "./types";

export const MAJOR_STORES: StoreInfo[] = [
  { id: "1", name: "Steam", icon: "fa-brands fa-steam" },
  { id: "7", name: "GOG", icon: "fa-solid fa-gamepad" },
  { id: "25", name: "Epic Games", icon: "fa-solid fa-e" },
  { id: "3", name: "Origin", icon: "fa-solid fa-o" },
  { id: "11", name: "Humble Store", icon: "fa-solid fa-h" },
  { id: "15", name: "Fanatical", icon: "fa-solid fa-f" },
];

export const STORE_NAME_BY_ID: Record<string, string> = MAJOR_STORES.reduce(
  (acc, store) => {
    acc[store.id] = store.name;
    return acc;
  },
  {} as Record<string, string>,
);

export const STORE_ICON_BY_ID: Record<string, string> = MAJOR_STORES.reduce(
  (acc, store) => {
    acc[store.id] = store.icon;
    return acc;
  },
  {} as Record<string, string>,
);

export const CHEAPSHARK_API_BASE = "https://www.cheapshark.com/api/1.0";
export const CHEAPSHARK_REDIRECT_BASE =
  "https://www.cheapshark.com/redirect?dealID=";
