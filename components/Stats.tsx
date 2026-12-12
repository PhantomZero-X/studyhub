"use client";

import Link from "next/link";
import { useMemo } from "react";
import { accuracy, aggregate, useProgress, type Stat } from "@/lib/progress";
import type { QIndex } from "@/lib/questions";

function Meter({ s }: { s?: Stat }) {
  const seenPct = s && s.total ? Math.round((100 * s.seen) / s.total) : 0;
  return (
    <span className="meter" aria-label={`${seenPct}% seen`}>
      <span className="meter__fill" style={{ width: `${seenPct}%` }} />
    </span>
  );
}

/** Small "x% accuracy · n weak" line under a subject card on the home page. */
export function SubjectCardStats({ index, subject }: { index: QIndex; subject: string }) {
  const p = useProgress();
  const stats = useMemo(() => (p ? aggregate(index, p) : null), [index, p]);
  const s = stats?.[subject];
  if (!s || s.seen === 0) return <span className="cardstats muted">Not started</span>;
  const acc = accuracy(s);
  return (
    <span className="cardstats">
      <Meter s={s} />
      <span className="muted">
        {s.seen}/{s.total} seen{acc !== null ? ` · ${acc}% right` : ""}
        {s.weak ? ` · ` : ""}
        {s.weak ? <span className="warn">{s.weak} weak</span> : null}
      </span>
    </span>
  );
}

/** Per-topic stats for a subject page. */
export function TopicStats({ index, subject, topic }: { index: QIndex; subject: string; topic: string }) {
  const p = useProgress();
  const stats = useMemo(() => (p ? aggregate(index, p) : null), [index, p]);
  const s = stats?.[`${subject}/${topic}`];
  if (!s || s.seen === 0) return <span className="cardstats muted">{stats ? "Not started" : "\u00a0"}</span>;
  const acc = accuracy(s);
  return (
    <span className="cardstats">
      <Meter s={s} />
      <span className="muted">
        {acc !== null ? `${acc}% right` : ""}
        {s.weak ? " · " : ""}
        {s.weak ? <span className="warn">{s.weak} weak</span> : null}
      </span>
    </span>
  );
}

/** Home-page banner: overall progress + weak spots shortcut. Renders nothing for first-time visitors. */
export function OverallBanner({ index }: { index: QIndex }) {
  const p = useProgress();
  const stats = useMemo(() => (p ? aggregate(index, p) : null), [index, p]);
  const s = stats?.["*"];
  if (!s || s.seen === 0) return null;
  const acc = accuracy(s);
  return (
    <div className="banner">
      <div className="banner__stats">
        <div>
          <b>{s.seen}</b>
          <span>of {s.total} seen</span>
        </div>
        <div>
          <b>{acc ?? 0}%</b>
          <span>accuracy</span>
        </div>
        <div>
          <b>{s.mastered}</b>
          <span>mastered</span>
        </div>
        <div>
          <b className={s.weak ? "warn" : ""}>{s.weak}</b>
          <span>weak spots</span>
        </div>
      </div>
      <div className="banner__actions">
        {s.weak > 0 && (
          <Link className="btn btn--primary" href="/review/">
            Fix weak spots
          </Link>
        )}
        <Link className="btn btn--ghost" href="/progress/">
          Progress
        </Link>
      </div>
    </div>
  );
}
