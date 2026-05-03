import { env } from "../../config/env";

// ─── Types ───────────────────────────────────────────────

interface MarketEntry {
  market: string;
  price: number;
}

interface CropPriceResult {
  crop: string;
  state: string;
  district: string;
  dataLevel: "district" | "state" | "national";
  message: string;
  avgPrice: number;
  minPrice: number;
  maxPrice: number;
  markets: MarketEntry[];
  timestamp: number;
}

interface GovApiRecord {
  state: string;
  district: string;
  market: string;
  commodity: string;
  variety: string;
  arrival_date: string;
  min_price: string;
  max_price: string;
  modal_price: string;
}

interface LocationInfo {
  state: string;
  district: string;
}

// ─── Crop name normalization ─────────────────────────────
// data.gov.in uses specific spellings

const CROP_NAME_MAP: Record<string, string> = {
  Soybean: "Soyabean",
  Wheat: "Wheat",
  Rice: "Rice",
  Maize: "Maize",
  Cotton: "Cotton",
  Sugarcane: "Sugarcane",
};

function normalizeForApi(crop: string): string {
  return CROP_NAME_MAP[crop] || crop;
}

// ─── In-memory cache ─────────────────────────────────────

const cache = new Map<string, { data: CropPriceResult; expiresAt: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

// ─── IP-based location detection ─────────────────────────

async function detectLocation(): Promise<LocationInfo> {
  try {
    const response = await fetch("https://ipapi.co/json/");
    const data = (await response.json()) as { region?: string; city?: string };
    return {
      state: data.region || "",
      district: data.city || "",
    };
  } catch (error) {
    console.error("Location detection failed:", error);
    return { state: "", district: "" };
  }
}

// ─── Fetch from data.gov.in ──────────────────────────────

async function fetchFromGovApi(
  apiCrop: string,
  state?: string,
  district?: string
): Promise<GovApiRecord[]> {
  const apiKey = env.DATA_GOV_API_KEY;
  if (!apiKey) {
    throw new Error("DATA_GOV_API_KEY not configured in environment");
  }

  const baseUrl =
    "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070";

  const params = new URLSearchParams({
    "api-key": apiKey,
    format: "json",
    "filters[commodity]": apiCrop,
    limit: "10",
  });

  if (state) params.set("filters[state]", state);
  if (district) params.set("filters[district]", district);

  const url = `${baseUrl}?${params.toString()}`;
  console.log(`[CropPrices] Fetching: ${url}`);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Gov API returned ${response.status}: ${response.statusText}`
    );
  }

  const data = (await response.json()) as { records?: GovApiRecord[] };
  return (data.records || []) as GovApiRecord[];
}

// ─── Aggregation helper ──────────────────────────────────

function aggregateRecords(
  records: GovApiRecord[],
  displayCrop: string,
  dataLevel: "district" | "state" | "national",
  location: LocationInfo
): CropPriceResult {
  const prices = records.map((r) => Number(r.modal_price) || 0).filter(p => p > 0);
  const mins = records.map((r) => Number(r.min_price) || 0).filter(p => p > 0);
  const maxes = records.map((r) => Number(r.max_price) || 0).filter(p => p > 0);

  const avgPrice =
    prices.length > 0
      ? Math.round(prices.reduce((s, p) => s + p, 0) / prices.length)
      : 0;
  const minPrice = mins.length > 0 ? Math.min(...mins) : 0;
  const maxPrice = maxes.length > 0 ? Math.max(...maxes) : 0;

  // Build unique markets list (deduplicated, sorted by price desc)
  const marketMap = new Map<string, number>();
  for (const r of records) {
    const mp = Number(r.modal_price) || 0;
    if (mp > 0) {
      const existing = marketMap.get(r.market);
      if (!existing || mp > existing) {
        marketMap.set(r.market, mp);
      }
    }
  }
  const markets: MarketEntry[] = Array.from(marketMap.entries())
    .map(([market, price]) => ({ market, price }))
    .sort((a, b) => b.price - a.price);

  // Build context message
  const record = records[0];
  const resState = record?.state || location.state;
  const resDistrict = record?.district || location.district;

  let message: string;
  switch (dataLevel) {
    case "district":
      message = `Showing prices for ${resDistrict}`;
      break;
    case "state":
      message = `Showing prices for ${resState}`;
      break;
    default:
      message = "Showing average prices across India";
  }

  return {
    crop: displayCrop,
    state: resState,
    district: resDistrict,
    dataLevel,
    message,
    avgPrice,
    minPrice,
    maxPrice,
    markets,
    timestamp: Date.now(),
  };
}

// ─── Main service function ───────────────────────────────

export async function getCropPrices(
  crop: string,
  userState?: string,
  userDistrict?: string
): Promise<CropPriceResult> {
  // 1. Normalize crop name for the API
  const apiCrop = normalizeForApi(crop);
  const displayCrop = crop; // Keep original name for UI

  // 2. Check cache
  const cacheKey = `${crop.toLowerCase()}_${userState || "none"}_${userDistrict || "none"}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    console.log(`[CropPrices] Cache hit for "${cacheKey}"`);
    return cached.data;
  }

  // 3. Determine location (Profile > IP fallback)
  const location = { state: userState || "", district: userDistrict || "" };
  if (!location.state || !location.district) {
    const ipLocation = await detectLocation();
    if (!location.state) location.state = ipLocation.state;
    if (!location.district) location.district = ipLocation.district;
  }
  console.log(
    `[CropPrices] Using location: ${location.state}, ${location.district}`
  );

  // 4. Cascading fallback fetch strategy
  let records: GovApiRecord[] = [];
  let dataLevel: "district" | "state" | "national" = "national";

  // Step 1: District + State
  if (location.state && location.district) {
    try {
      records = await fetchFromGovApi(apiCrop, location.state, location.district);
      if (records.length > 0) dataLevel = "district";
    } catch (err) {
      console.log("[CropPrices] District+State fetch failed, continuing fallback");
    }
  }

  // Step 2: State only
  if (records.length === 0 && location.state) {
    try {
      console.log("[CropPrices] No district data, falling back to state-only");
      records = await fetchFromGovApi(apiCrop, location.state);
      if (records.length > 0) dataLevel = "state";
    } catch (err) {
      console.log("[CropPrices] State fetch failed, continuing fallback");
    }
  }

  // Step 3: National (no filters)
  if (records.length === 0) {
    try {
      console.log("[CropPrices] No state data, falling back to national");
      records = await fetchFromGovApi(apiCrop);
      if (records.length > 0) dataLevel = "national";
    } catch (err) {
      console.log("[CropPrices] National fetch also failed");
    }
  }

  if (records.length === 0) {
    throw new Error(`No price data available for ${displayCrop}`);
  }

  // 5. Aggregate all records
  const result = aggregateRecords(records, displayCrop, dataLevel, location);

  // 6. Cache
  cache.set(cacheKey, {
    data: result,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return result;
}
