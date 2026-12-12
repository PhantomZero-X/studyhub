"use client";
/**
 * Keyless Stack Exchange API (api.stackexchange.com, CORS: *).
 * Without a key each visitor's IP gets 300 requests/day, so responses are cached in
 * localStorage for 15 minutes and the API's `backoff` field is honoured.
 */

export type SEQuestion = {
  question_id: number;
  title: string;
  link: string;
  score: number;
  answer_count: number;
  is_answered: boolean;
  view_count: number;
  creation_date: number;
  last_activity_date: number;
  tags: string[];
};

export type SEResult = { items: SEQuestion[]; fetched: number; fromCache: boolean; stale?: boolean; error?: string; quota?: number };

const TTL = 15 * 60_000;
const BACKOFF_KEY = "studyhub:se:backoff";

const cacheKey = (site: string, tagged = "", sort = "activity") => `studyhub:se:${site}:${tagged}:${sort}`;

function readCache(k: string): { items: SEQuestion[]; fetched: number } | null {
  try {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function fetchQuestions(site: string, tagged: string | undefined, sort: "activity" | "creation" | "votes" | "hot", force = false): Promise<SEResult> {
  const k = cacheKey(site, tagged, sort);
  const cached = readCache(k);
  const now = Date.now();
  if (cached && !force && now - cached.fetched < TTL) return { ...cached, fromCache: true };
  if (cached && force && now - cached.fetched < 60_000) return { ...cached, fromCache: true };

  const backoffUntil = Number(localStorage.getItem(BACKOFF_KEY) || 0);
  if (backoffUntil > now) {
    if (cached) return { ...cached, fromCache: true, stale: true };
    return { items: [], fetched: 0, fromCache: false, error: `Stack Exchange asked us to wait ${Math.ceil((backoffUntil - now) / 1000)}s. Try again shortly.` };
  }

  const params = new URLSearchParams({ order: "desc", sort, site, pagesize: "20" });
  if (tagged) params.set("tagged", tagged);
  try {
    const res = await fetch(`https://api.stackexchange.com/2.3/questions?${params}`);
    const data = await res.json();
    if (data.backoff) localStorage.setItem(BACKOFF_KEY, String(now + data.backoff * 1000));
    if (!res.ok || data.error_id) {
      const msg =
        data.error_name === "throttle_violation"
          ? "Daily request limit for your network reached (Stack Exchange allows 300/day without a key)."
          : data.error_message || `HTTP ${res.status}`;
      if (cached) return { ...cached, fromCache: true, stale: true, error: msg };
      return { items: [], fetched: 0, fromCache: false, error: msg };
    }
    const entry = { items: (data.items || []) as SEQuestion[], fetched: now };
    try {
      localStorage.setItem(k, JSON.stringify(entry));
    } catch {
      /* ignore full storage */
    }
    return { ...entry, fromCache: false, quota: data.quota_remaining };
  } catch {
    if (cached) return { ...cached, fromCache: true, stale: true, error: "Offline or Stack Exchange unreachable. Showing saved results." };
    return { items: [], fetched: 0, fromCache: false, error: "Couldn't reach Stack Exchange. Check your connection." };
  }
}

/** Titles come HTML-escaped (&#39; etc.). Decode without injecting HTML. */
export function decodeEntities(s: string): string {
  if (typeof DOMParser === "undefined") return s;
  return new DOMParser().parseFromString(s, "text/html").documentElement.textContent || s;
}

export function ago(sec: number): string {
  const d = Math.max(0, Date.now() / 1000 - sec);
  if (d < 60) return "just now";
  if (d < 3600) return `${Math.floor(d / 60)}m ago`;
  if (d < 86400) return `${Math.floor(d / 3600)}h ago`;
  if (d < 86400 * 30) return `${Math.floor(d / 86400)}d ago`;
  if (d < 86400 * 365) return `${Math.floor(d / 86400 / 30)}mo ago`;
  return `${Math.floor(d / 86400 / 365)}y ago`;
}
