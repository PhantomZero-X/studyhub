"use client";
import { useEffect, useState } from "react";
/**
 * Progress + Leitner spaced repetition, stored only in this browser (localStorage).
 * Wrong answer -> box 1 (comes back within minutes). Right answer -> next box (longer gap).
 * Nothing nags: "due" only decides what the next practice session shows first.
 */

export type Card = { box: number; due: number; seen: number; right: number; wrong: number; last: number };
export type Progress = { v: 1; cards: Record<string, Card>; updated: number };

const KEY = "studyhub:progress:v1";
const MIN = 60_000;
const DAY = 86_400_000;
/** Gap after landing in box N (index = box). Box 0 is unused. */
export const BOX_GAPS = [0, 5 * MIN, 1 * DAY, 3 * DAY, 7 * DAY, 21 * DAY];
export const MAX_BOX = BOX_GAPS.length - 1;

const empty = (): Progress => ({ v: 1, cards: {}, updated: Date.now() });

export function loadProgress(): Progress {
  if (typeof window === "undefined") return empty();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return empty();
    const p = JSON.parse(raw);
    if (p && p.v === 1 && p.cards && typeof p.cards === "object") return p as Progress;
  } catch {
    /* corrupted: start fresh rather than crash */
  }
  return empty();
}

export function saveProgress(p: Progress) {
  p.updated = Date.now();
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
    window.dispatchEvent(new Event("studyhub:progress"));
  } catch {
    /* storage full or blocked (private mode) */
  }
}

export function record(p: Progress, id: string, correct: boolean, now = Date.now()): Card {
  const prev = p.cards[id];
  const c: Card = prev ? { ...prev } : { box: 0, due: 0, seen: 0, right: 0, wrong: 0, last: 0 };
  c.seen += 1;
  c.last = now;
  if (correct) {
    c.right += 1;
    // first-time correct skips straight to box 2: you clearly know it
    c.box = Math.min(MAX_BOX, c.box === 0 ? 2 : c.box + 1);
  } else {
    c.wrong += 1;
    c.box = 1;
  }
  c.due = now + BOX_GAPS[c.box];
  p.cards[id] = c;
  return c;
}

export const isWeak = (c?: Card) => !!c && c.wrong > 0 && c.box <= 2;
export const isDue = (c: Card | undefined, now = Date.now()) => !!c && c.due <= now;

export type Mode = "smart" | "weak" | "new" | "all";

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/**
 * Pick a session. Smart order: due weak cards, then unseen, then other due cards,
 * then everything else lowest box first. Weak mode: only cards you've missed and not yet mastered.
 */
export function pickSession<T extends { id: string }>(items: T[], p: Progress, mode: Mode, size: number, now = Date.now()): T[] {
  const card = (q: T) => p.cards[q.id];
  if (mode === "weak") {
    return shuffle(items.filter((q) => isWeak(card(q)))).sort((a, b) => card(a)!.box - card(b)!.box || card(a)!.due - card(b)!.due).slice(0, size);
  }
  if (mode === "new") return shuffle(items.filter((q) => !card(q))).slice(0, size);
  if (mode === "all") return shuffle(items).slice(0, size);
  const dueWeak = shuffle(items.filter((q) => isWeak(card(q)) && isDue(card(q), now)));
  const unseen = shuffle(items.filter((q) => !card(q)));
  const dueOther = shuffle(items.filter((q) => card(q) && !isWeak(card(q)) && isDue(card(q), now)));
  const rest = shuffle(items.filter((q) => card(q) && !isDue(card(q), now))).sort((a, b) => card(a)!.box - card(b)!.box);
  // keep weak cards from flooding: interleave so new material still shows up
  const head: T[] = [];
  const w = [...dueWeak];
  const u = [...unseen];
  while ((w.length || u.length) && head.length < size) {
    if (w.length) head.push(w.shift()!);
    if (u.length && head.length < size) head.push(u.shift()!);
    if (w.length && head.length < size) head.push(w.shift()!);
  }
  return [...head, ...dueOther, ...rest].slice(0, size);
}

export type Stat = { total: number; seen: number; right: number; wrong: number; weak: number; due: number; mastered: number };
export const emptyStat = (): Stat => ({ total: 0, seen: 0, right: 0, wrong: 0, weak: 0, due: 0, mastered: 0 });

/** Aggregate stats keyed by "subject" and "subject/topic". */
export function aggregate(index: Record<string, [string, string]>, p: Progress, now = Date.now()) {
  const out: Record<string, Stat> = {};
  const bump = (k: string, c: Card | undefined) => {
    const s = (out[k] ??= emptyStat());
    s.total += 1;
    if (!c) return;
    s.seen += 1;
    s.right += c.right;
    s.wrong += c.wrong;
    if (isWeak(c)) s.weak += 1;
    if (c.due <= now) s.due += 1;
    if (c.box >= 4) s.mastered += 1;
  };
  for (const [id, [subj, topic]] of Object.entries(index)) {
    const c = p.cards[id];
    bump(subj, c);
    bump(`${subj}/${topic}`, c);
    bump("*", c);
  }
  return out;
}

export const accuracy = (s?: Stat) => (s && s.right + s.wrong > 0 ? Math.round((100 * s.right) / (s.right + s.wrong)) : null);

export function exportProgress(): string {
  return JSON.stringify({ app: "studyhub", exported: new Date().toISOString(), progress: loadProgress() }, null, 2);
}

/** Merge an export into current progress; for each card keep whichever was answered most recently. */
export function importProgress(text: string): number {
  const data = JSON.parse(text);
  const incoming: Progress | undefined = data?.progress ?? data;
  if (!incoming || incoming.v !== 1 || typeof incoming.cards !== "object") throw new Error("Not a StudyHub progress file");
  const p = loadProgress();
  let n = 0;
  for (const [id, c] of Object.entries(incoming.cards)) {
    if (!c || typeof c.box !== "number" || typeof c.last !== "number") continue;
    if (!p.cards[id] || p.cards[id].last < c.last) {
      p.cards[id] = { box: Math.max(1, Math.min(MAX_BOX, c.box)), due: +c.due || 0, seen: +c.seen || 0, right: +c.right || 0, wrong: +c.wrong || 0, last: c.last };
      n++;
    }
  }
  saveProgress(p);
  return n;
}

export function resetProgress() {
  saveProgress(empty());
}

/** Live progress that updates across tabs and components. `null` until mounted (avoids hydration mismatch). */
export function useProgress(): Progress | null {
  const [p, setP] = useState<Progress | null>(null);
  useEffect(() => {
    const on = () => setP(loadProgress());
    on();
    window.addEventListener("studyhub:progress", on);
    const onStorage = (e: StorageEvent) => e.key === KEY && on();
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("studyhub:progress", on);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return p;
}
