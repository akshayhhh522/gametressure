import { CHEAPSHARK_API_BASE } from "../constants";
import { Deal, GameDeal, Store } from "../types";

const CACHE_TTL_MS = 60000;
const dealsCache = new Map<string, { timestamp: number; data: Deal[] }>();
const gameDealsCache = new Map<
  string,
  { timestamp: number; data: GameDeal[] }
>();
const storesCache = new Map<string, { timestamp: number; data: Store[] }>();

const buildCacheKey = (
  storeID: string | null,
  upperPrice: number,
  title: string,
) => {
  return `${storeID ?? "all"}|${upperPrice}|${title.toLowerCase()}`;
};

export const fetchDeals = async (
  storeID: string | null = "1",
  upperPrice: number = 20,
  title: string = "",
  signal?: AbortSignal,
): Promise<Deal[]> => {
  const url = `${CHEAPSHARK_API_BASE}/deals?`;

  const params = new URLSearchParams();
  if (storeID) params.append("storeID", storeID);
  if (title) params.append("title", title);
  if (upperPrice > 0) params.append("upperPrice", upperPrice.toString());

  const cacheKey = buildCacheKey(storeID, upperPrice, title);
  const cached = dealsCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  const response = await fetch(url + params.toString(), { signal });
  if (!response.ok) {
    throw new Error("Failed to fetch deals");
  }
  const data = await response.json();
  dealsCache.set(cacheKey, { timestamp: Date.now(), data });
  return data;
};

export const getDealUrl = (dealID: string) => {
  return `https://www.cheapshark.com/redirect?dealID=${dealID}`;
};

export const fetchGameDeals = async (
  gameID: string,
  signal?: AbortSignal,
): Promise<GameDeal[]> => {
  if (!gameID) return [];

  const cached = gameDealsCache.get(gameID);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  const response = await fetch(`${CHEAPSHARK_API_BASE}/games?id=${gameID}`, {
    signal,
  });
  if (!response.ok) {
    throw new Error("Failed to fetch game deals");
  }

  const data = await response.json();
  const deals = Array.isArray(data?.deals) ? data.deals : [];
  gameDealsCache.set(gameID, { timestamp: Date.now(), data: deals });
  return deals;
};

export const fetchStores = async (signal?: AbortSignal): Promise<Store[]> => {
  const cacheKey = "all";
  const cached = storesCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  const response = await fetch(`${CHEAPSHARK_API_BASE}/stores`, { signal });
  if (!response.ok) {
    throw new Error("Failed to fetch stores");
  }

  const data = await response.json();
  const stores = Array.isArray(data) ? data : [];
  storesCache.set(cacheKey, { timestamp: Date.now(), data: stores });
  return stores;
};
