"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { accuracy, aggregate, exportProgress, importProgress, resetProgress, useProgress } from "@/lib/progress";
import type { QIndex } from "@/lib/questions";

type SubjectLite = { slug: string; name: string; topics: { slug: string; name: string }[] };

export function ProgressPanel({ index, subjects }: { index: QIndex; subjects: SubjectLite[] }) {
  const p = useProgress();
  const stats = useMemo(() => (p ? aggregate(index, p) : null), [index, p]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const doExport = () => {
    const blob = new Blob([exportProgress()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `studyhub-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setMsg({ ok: true, text: "Progress file downloaded. Import it on another device or browser to carry on there." });
  };

  const doImport = async (f: File) => {
    try {
      const n = importProgress(await f.text());
      setMsg({ ok: true, text: `Imported. ${n} question record${n === 1 ? "" : "s"} updated (newer answers win).` });
    } catch (e) {
      setMsg({ ok: false, text: `Import failed: ${(e as Error).message}` });
    }
  };

  const doReset = () => {
    if (!window.confirm("Wipe all progress in this browser? Export first if you want a backup.")) return;
    resetProgress();
    setMsg({ ok: true, text: "Progress reset." });
  };

  const all = stats?.["*"];
  const allAcc = accuracy(all);

  return (
    <div className="progress">
      <div className="banner banner--flat">
        <div className="banner__stats">
          <div>
            <b>{all?.seen ?? 0}</b>
            <span>of {all?.total ?? Object.keys(index).length} seen</span>
          </div>
          <div>
            <b>{allAcc ?? 0}%</b>
            <span>accuracy</span>
          </div>
          <div>
            <b>{all?.mastered ?? 0}</b>
            <span>mastered</span>
          </div>
          <div>
            <b className={all?.weak ? "warn" : ""}>{all?.weak ?? 0}</b>
            <span>weak spots</span>
          </div>
        </div>
      </div>

      <div className="ptable-wrap">
        <table className="ptable">
          <thead>
            <tr>
              <th scope="col">Subject / topic</th>
              <th scope="col">Seen</th>
              <th scope="col">Accuracy</th>
              <th scope="col">Weak</th>
              <th scope="col">Mastered</th>
            </tr>
          </thead>
          {subjects.map((s) => {
            const st = stats?.[s.slug];
            return (
              <tbody key={s.slug}>
                <tr className="ptable__subj">
                  <th scope="row">
                    <Link href={`/${s.slug}/`}>{s.name}</Link>
                  </th>
                  <td>
                    {st?.seen ?? 0}/{st?.total ?? 0}
                  </td>
                  <td>{accuracy(st) !== null ? `${accuracy(st)}%` : "-"}</td>
                  <td>{st?.weak ? <Link className="warn" href={`/review/?subject=${s.slug}`}>{st.weak}</Link> : 0}</td>
                  <td>{st?.mastered ?? 0}</td>
                </tr>
                {s.topics.map((t) => {
                  const ts = stats?.[`${s.slug}/${t.slug}`];
                  const acc = accuracy(ts);
                  return (
                    <tr key={t.slug}>
                      <th scope="row" className="ptable__topic">
                        <Link href={`/${s.slug}/practice/?topic=${t.slug}`}>{t.name}</Link>
                      </th>
                      <td>
                        {ts?.seen ?? 0}/{ts?.total ?? 0}
                      </td>
                      <td className={acc !== null && acc < 60 ? "warn" : ""}>{acc !== null ? `${acc}%` : "-"}</td>
                      <td>{ts?.weak ?? 0}</td>
                      <td>{ts?.mastered ?? 0}</td>
                    </tr>
                  );
                })}
              </tbody>
            );
          })}
        </table>
      </div>

      <section className="panel">
        <h2 className="panel__title">Your data</h2>
        <p className="muted">
          No accounts, no server: progress is stored in this browser only. Clearing site data wipes it, so export a backup now and then, or to move to another device.
        </p>
        <div className="row">
          <button type="button" className="btn btn--primary" onClick={doExport}>
            Export progress
          </button>
          <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
            Import progress
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) doImport(f);
              e.target.value = "";
            }}
          />
          <button type="button" className="btn btn--ghost btn--danger" onClick={doReset}>
            Reset
          </button>
        </div>
        {msg && <div className={`notice ${msg.ok ? "notice--ok" : "notice--error"}`}>{msg.text}</div>}
      </section>

      <section className="panel panel--muted">
        <h2 className="panel__title">How weak-spot tracking works</h2>
        <p className="muted">
          Every question sits in a box from 1 to 5 (Leitner system). Get it wrong and it drops to box 1, so it comes back after about 5 minutes. Get it right and it
          moves up a box, with longer gaps: 1 day, 3 days, 1 week, 3 weeks. &quot;Weak spots&quot; are questions you&apos;ve missed that are still in box 1 or 2.
          Nothing is scheduled and nothing nags you: due questions just get shown first whenever you decide to practice.
        </p>
      </section>
    </div>
  );
}
