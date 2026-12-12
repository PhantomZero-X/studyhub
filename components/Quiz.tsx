"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Rich } from "@/components/Rich";
import type { Question } from "@/lib/questions";
import { isDue, isWeak, loadProgress, pickSession, record, saveProgress, useProgress, type Mode } from "@/lib/progress";
import { asset } from "@/lib/site";

type SubjectLite = { slug: string; name: string; topics: { slug: string; name: string }[] };
type Q = Question & { subject: string };
type Answer = { q: Q; correct: boolean; picked?: number };

const LEVEL_NAMES: Record<number, string> = { 1: "Beginner", 2: "Intermediate", 3: "College / exam" };
const MODES: { id: Mode; name: string; hint: string }[] = [
  { id: "smart", name: "Smart mix", hint: "Missed questions you're due to retry, mixed with new ones" },
  { id: "weak", name: "Weak spots", hint: "Only questions you've got wrong and not yet nailed" },
  { id: "new", name: "New only", hint: "Questions you haven't seen yet" },
  { id: "all", name: "Random", hint: "Anything, fully shuffled" },
];
const SIZES = [5, 10, 20, 50];

export function Quiz({ subjects, defaultMode = "smart", showSubjectPicker = false }: { subjects: SubjectLite[]; defaultMode?: Mode; showSubjectPicker?: boolean }) {
  const [bank, setBank] = useState<Q[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [subject, setSubject] = useState<string>(showSubjectPicker ? "all" : subjects[0].slug);
  const [topic, setTopic] = useState("all");
  const [level, setLevel] = useState<"all" | "1" | "2" | "3">("all");
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [size, setSize] = useState(10);
  const [phase, setPhase] = useState<"setup" | "quiz" | "done">("setup");
  const [session, setSession] = useState<Q[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [graded, setGraded] = useState<boolean | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const progress = useProgress();
  const topRef = useRef<HTMLDivElement>(null);

  // URL params: ?topic=contracts&mode=weak&subject=law
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const t = sp.get("topic");
    const m = sp.get("mode") as Mode | null;
    const s = sp.get("subject");
    if (s && subjects.some((x) => x.slug === s)) setSubject(s);
    if (t) setTopic(t);
    if (m && MODES.some((x) => x.id === m)) setMode(m);
  }, [subjects]);

  useEffect(() => {
    let alive = true;
    Promise.all(
      subjects.map((s) =>
        fetch(asset(`/q/${s.slug}.json`))
          .then((r) => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
          })
          .then((d: { questions: Question[] }) => d.questions.map((q) => ({ ...q, subject: s.slug }) as Q)),
      ),
    )
      .then((all) => alive && setBank(all.flat()))
      .catch((e) => alive && setLoadError(String(e)));
    return () => {
      alive = false;
    };
  }, [subjects]);

  const activeSubject = subjects.find((s) => s.slug === subject);
  const pool = useMemo(() => {
    if (!bank) return [];
    return bank.filter(
      (q) => (subject === "all" || q.subject === subject) && (topic === "all" || q.topic === topic) && (level === "all" || q.level === Number(level)),
    );
  }, [bank, subject, topic, level]);

  const counts = useMemo(() => {
    const p = progress;
    const c = { total: pool.length, fresh: 0, weak: 0, due: 0 };
    if (!p) return c;
    for (const q of pool) {
      const card = p.cards[q.id];
      if (!card) c.fresh++;
      if (isWeak(card)) c.weak++;
      if (isDue(card)) c.due++;
    }
    return c;
  }, [pool, progress]);

  const start = useCallback(
    (m: Mode = mode, from: Q[] = pool) => {
      const s = pickSession(from, loadProgress(), m, size);
      if (!s.length) return;
      setSession(s);
      setIdx(0);
      setPicked(null);
      setRevealed(false);
      setGraded(null);
      setAnswers([]);
      setPhase("quiz");
      requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
    },
    [mode, pool, size],
  );

  const q = session[idx];
  const answered = q ? (q.type === "mcq" ? picked !== null : graded !== null) : false;

  const commit = useCallback(
    (correct: boolean, pick?: number) => {
      if (!q) return;
      const p = loadProgress();
      record(p, q.id, correct);
      saveProgress(p);
      setAnswers((a) => [...a, { q, correct, picked: pick }]);
    },
    [q],
  );

  const choose = useCallback(
    (i: number) => {
      if (!q || q.type !== "mcq" || picked !== null || i >= q.choices.length) return;
      setPicked(i);
      commit(i === q.answer, i);
    },
    [q, picked, commit],
  );

  const grade = useCallback(
    (ok: boolean) => {
      if (!q || q.type !== "reveal" || !revealed || graded !== null) return;
      setGraded(ok);
      commit(ok);
    },
    [q, revealed, graded, commit],
  );

  const next = useCallback(() => {
    if (!answered) return;
    if (idx + 1 >= session.length) {
      setPhase("done");
      requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
      return;
    }
    setIdx(idx + 1);
    setPicked(null);
    setRevealed(false);
    setGraded(null);
  }, [answered, idx, session.length]);

  useEffect(() => {
    if (phase !== "quiz") return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el && (el.tagName === "INPUT" || el.tagName === "SELECT" || el.tagName === "TEXTAREA")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (!q) return;
      if (q.type === "mcq" && picked === null) {
        const n = "1234".indexOf(k) > -1 ? "1234".indexOf(k) : "abcd".indexOf(k);
        if (n > -1) {
          e.preventDefault();
          choose(n);
          return;
        }
      }
      if (q.type === "reveal" && !revealed && (k === " " || k === "r")) {
        e.preventDefault();
        setRevealed(true);
        return;
      }
      if (q.type === "reveal" && revealed && graded === null) {
        if (k === "1" || k === "y") return void (e.preventDefault(), grade(true));
        if (k === "2" || k === "n") return void (e.preventDefault(), grade(false));
      }
      if ((k === "enter" || k === "arrowright" || k === " ") && answered) {
        e.preventDefault();
        next();
      }
      if (k === "escape") setPhase("done");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, q, picked, revealed, graded, answered, choose, grade, next]);

  if (loadError) return <div className="notice notice--error">Couldn&apos;t load questions ({loadError}). Refresh to try again.</div>;
  if (!bank) return <div className="quiz quiz--loading" aria-busy="true">Loading questions...</div>;

  if (phase === "setup") {
    const empty = mode === "weak" ? counts.weak === 0 : mode === "new" ? counts.fresh === 0 : counts.total === 0;
    return (
      <div className="quiz" ref={topRef}>
        <div className="setup">
          {showSubjectPicker && (
            <label className="field">
              <span>Subject</span>
              <select value={subject} onChange={(e) => (setSubject(e.target.value), setTopic("all"))}>
                <option value="all">All subjects</option>
                {subjects.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {activeSubject && (
            <label className="field">
              <span>Topic</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="all">All topics</option>
                {activeSubject.topics.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="field">
            <span>Level</span>
            <select value={level} onChange={(e) => setLevel(e.target.value as typeof level)}>
              <option value="all">All levels</option>
              <option value="1">Beginner</option>
              <option value="2">Intermediate</option>
              <option value="3">College / exam</option>
            </select>
          </label>
          <label className="field">
            <span>Questions</span>
            <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
              {SIZES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="modes" role="radiogroup" aria-label="Practice mode">
          {MODES.map((m) => {
            const badge = m.id === "weak" ? counts.weak : m.id === "new" ? counts.fresh : m.id === "smart" ? counts.due : counts.total;
            return (
              <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} className={`mode${mode === m.id ? " mode--on" : ""}`} onClick={() => setMode(m.id)}>
                <span className="mode__name">
                  {m.name}
                  {progress && <span className="mode__badge">{m.id === "smart" ? `${badge} due` : badge}</span>}
                </span>
                <span className="mode__hint">{m.hint}</span>
              </button>
            );
          })}
        </div>
        <div className="setup__foot">
          <span className="muted">
            {counts.total} questions match · {counts.fresh} new · {counts.weak} weak
          </span>
          <button type="button" className="btn btn--primary" disabled={empty} onClick={() => start()}>
            {empty ? (mode === "weak" ? "No weak spots here yet" : "Nothing to practice") : "Start practice"}
          </button>
        </div>
      </div>
    );
  }

  if (phase === "done") {
    const right = answers.filter((a) => a.correct).length;
    const missed = answers.filter((a) => !a.correct);
    const pct = answers.length ? Math.round((100 * right) / answers.length) : 0;
    return (
      <div className="quiz" ref={topRef}>
        <div className="result">
          <div className="result__score">
            <span className="result__pct">{pct}%</span>
            <span className="muted">
              {right} of {answers.length} right
            </span>
          </div>
          <p className="muted">
            {answers.length === 0
              ? "Session ended before any answers."
              : missed.length
                ? "Missed questions are saved as weak spots and will come back first next time."
                : "Clean sweep. Those questions move to longer gaps."}
          </p>
          <div className="result__actions">
            {missed.length > 0 && (
              <button type="button" className="btn btn--primary" onClick={() => start("all", missed.map((a) => a.q))}>
                Retry the {missed.length} missed
              </button>
            )}
            <button type="button" className="btn" onClick={() => start()}>
              Another round
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setPhase("setup")}>
              Change settings
            </button>
          </div>
        </div>
        {missed.length > 0 && (
          <div className="missed">
            <h3>What you missed</h3>
            {missed.map(({ q: mq, picked: pk }) => (
              <details key={mq.id} className="missed__item">
                <summary>
                  <Rich text={mq.prompt.split("\n")[0]} />
                </summary>
                <div className="missed__body">
                  <Rich text={mq.prompt} />
                  {mq.type === "mcq" ? (
                    <p>
                      {pk !== undefined && (
                        <>
                          You picked: <span className="bad">{mq.choices[pk]}</span>
                          <br />
                        </>
                      )}
                      Answer: <span className="good">{mq.choices[mq.answer]}</span>
                    </p>
                  ) : (
                    <div className="answer">
                      <strong>Answer:</strong> <Rich text={mq.answer} />
                    </div>
                  )}
                  <Rich className="explain" text={mq.explanation} />
                </div>
              </details>
            ))}
          </div>
        )}
      </div>
    );
  }

  // quiz phase
  const subjName = subjects.find((s) => s.slug === q.subject);
  const topicName = subjName?.topics.find((t) => t.slug === q.topic)?.name ?? q.topic;
  return (
    <div className="quiz" ref={topRef}>
      <div className="qbar">
        <div className="qbar__track" aria-hidden="true">
          <div className="qbar__fill" style={{ width: `${(100 * (idx + (answered ? 1 : 0))) / session.length}%` }} />
        </div>
        <span className="qbar__count">
          {idx + 1} / {session.length}
        </span>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPhase("done")} title="End session (Esc)">
          End
        </button>
      </div>
      <article className="qcard" aria-live="polite">
        <div className="qcard__meta">
          {showSubjectPicker && subjName && <span className="pill">{subjName.name}</span>}
          <span className="pill">{topicName}</span>
          <span className={`pill pill--l${q.level}`}>{LEVEL_NAMES[q.level]}</span>
          {progress && isWeak(progress.cards[q.id]) && <span className="pill pill--weak">Weak spot</span>}
        </div>
        <Rich className="qcard__prompt" text={q.prompt} />

        {q.type === "mcq" ? (
          <ol className="choices">
            {q.choices.map((c, i) => {
              const state = picked === null ? "" : i === q.answer ? " choice--right" : i === picked ? " choice--wrong" : " choice--dim";
              return (
                <li key={i}>
                  <button type="button" className={`choice${state}`} onClick={() => choose(i)} disabled={picked !== null} aria-keyshortcuts={String(i + 1)}>
                    <kbd>{"ABCD"[i] ?? i + 1}</kbd>
                    <span className="choice__text">
                      <Rich text={c} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        ) : !revealed ? (
          <div className="reveal">
            <p className="muted">Answer it in your head (or out loud), then check.</p>
            <button type="button" className="btn btn--primary" onClick={() => setRevealed(true)}>
              Show answer <kbd>Space</kbd>
            </button>
          </div>
        ) : (
          <div className="reveal">
            <div className="answer">
              <Rich text={q.answer} />
            </div>
            {graded === null ? (
              <div className="grade">
                <span className="muted">Did you get it?</span>
                <button type="button" className="btn btn--good" onClick={() => grade(true)}>
                  Got it <kbd>1</kbd>
                </button>
                <button type="button" className="btn btn--bad" onClick={() => grade(false)}>
                  Missed it <kbd>2</kbd>
                </button>
              </div>
            ) : null}
          </div>
        )}

        {answered && (
          <div className={`feedback ${(q.type === "mcq" ? picked === q.answer : graded) ? "feedback--right" : "feedback--wrong"}`}>
            <strong>{(q.type === "mcq" ? picked === q.answer : graded) ? "Correct." : q.type === "mcq" ? "Not quite." : "Marked as missed."}</strong>
            <Rich className="explain" text={q.explanation} />
            <button type="button" className="btn btn--primary" onClick={next}>
              {idx + 1 >= session.length ? "See results" : "Next"} <kbd>Enter</kbd>
            </button>
          </div>
        )}
      </article>
      <p className="hint">
        Keys: <kbd>1</kbd>-<kbd>4</kbd> or <kbd>A</kbd>-<kbd>D</kbd> answer · <kbd>Space</kbd> reveal · <kbd>Enter</kbd> next · <kbd>Esc</kbd> end.{" "}
        <Link href="/progress/">Your progress</Link>
      </p>
    </div>
  );
}
