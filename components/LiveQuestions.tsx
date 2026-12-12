"use client";

import { useCallback, useEffect, useState } from "react";
import type { Feed } from "@/lib/subjects";
import { ago, decodeEntities, fetchQuestions, type SEResult } from "@/lib/stackexchange";

const SORTS = [
  { id: "activity", name: "Active" },
  { id: "creation", name: "Newest" },
  { id: "hot", name: "Hot" },
] as const;
type Sort = (typeof SORTS)[number]["id"];

export function LiveQuestions({ feeds }: { feeds: Feed[] }) {
  const [feedIdx, setFeedIdx] = useState(0);
  const [sort, setSort] = useState<Sort>("activity");
  const [res, setRes] = useState<SEResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [unansweredOnly, setUnansweredOnly] = useState(false);
  const feed = feeds[feedIdx];

  const load = useCallback(
    async (force = false) => {
      setLoading(true);
      const r = await fetchQuestions(feed.site, feed.tagged, sort, force);
      setRes(r);
      setLoading(false);
    },
    [feed, sort],
  );

  useEffect(() => {
    load();
  }, [load]);

  const items = (res?.items ?? []).filter((q) => !unansweredOnly || !q.is_answered).slice(0, 12);

  return (
    <div className="live">
      <div className="live__bar">
        {feeds.length > 1 && (
          <div className="seg" role="tablist" aria-label="Source">
            {feeds.map((f, i) => (
              <button key={f.label} type="button" role="tab" aria-selected={i === feedIdx} className={i === feedIdx ? "on" : ""} onClick={() => setFeedIdx(i)}>
                {f.label}
              </button>
            ))}
          </div>
        )}
        <div className="seg" role="tablist" aria-label="Sort">
          {SORTS.map((s) => (
            <button key={s.id} type="button" role="tab" aria-selected={s.id === sort} className={s.id === sort ? "on" : ""} onClick={() => setSort(s.id)}>
              {s.name}
            </button>
          ))}
        </div>
        <label className="check">
          <input type="checkbox" checked={unansweredOnly} onChange={(e) => setUnansweredOnly(e.target.checked)} /> Unanswered
        </label>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => load(true)} disabled={loading} aria-label="Refresh">
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>
      {res?.error && <div className={`notice ${res.items.length ? "" : "notice--error"}`}>{res.error}</div>}
      {!res && <div className="live__empty muted">Loading live questions...</div>}
      {res && !res.error && items.length === 0 && <div className="live__empty muted">No questions match right now.</div>}
      <ul className="live__list">
        {items.map((q) => (
          <li key={q.question_id}>
            <a href={q.link} target="_blank" rel="noopener noreferrer" className="lq">
              <span className={`lq__score${q.is_answered ? " lq__score--ok" : ""}`} title={`${q.score} votes, ${q.answer_count} answers`}>
                <b>{q.answer_count}</b>
                <small>{q.answer_count === 1 ? "answer" : "answers"}</small>
              </span>
              <span className="lq__body">
                <span className="lq__title">{decodeEntities(q.title)}</span>
                <span className="lq__meta">
                  {q.tags.slice(0, 4).map((t) => (
                    <span key={t} className="tag">
                      {t}
                    </span>
                  ))}
                  <span className="muted">
                    {q.score} votes · {sort === "creation" ? `asked ${ago(q.creation_date)}` : `active ${ago(q.last_activity_date)}`}
                  </span>
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="live__foot muted">
        Real questions from{" "}
        <a href={feed.siteUrl} target="_blank" rel="noopener noreferrer">
          {feed.label.split(":")[0]}
        </a>{" "}
        via the public Stack Exchange API (CC BY-SA).{" "}
        {res?.fetched ? `Updated ${ago(Math.floor(res.fetched / 1000))}${res.fromCache ? " (saved copy, refreshes every 15 min)" : ""}.` : ""} Try answering one yourself before reading the answers.
      </p>
    </div>
  );
}
