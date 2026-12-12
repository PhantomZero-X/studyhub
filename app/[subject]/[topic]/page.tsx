import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/Chrome";
import { Rich } from "@/components/Rich";
import { questionsFor } from "@/lib/questions";
import { abs } from "@/lib/site";
import { ld, pageMeta } from "@/lib/seo";
import { getSubject, LEVELS, SUBJECTS } from "@/lib/subjects";

export const dynamicParams = false;
export function generateStaticParams() {
  return SUBJECTS.flatMap((s) => s.topics.map((t) => ({ subject: s.slug, topic: t.slug })));
}

type P = { params: Promise<{ subject: string; topic: string }> };

function lookup(subject: string, topic: string) {
  const s = getSubject(subject);
  const t = s?.topics.find((x) => x.slug === topic);
  return s && t ? { s, t } : null;
}

export async function generateMetadata({ params }: P) {
  const { subject, topic } = await params;
  const r = lookup(subject, topic);
  if (!r) return {};
  return pageMeta({
    title: `${r.t.name} questions and answers (${r.s.short})`,
    description: `Practice questions with answers and explanations on ${r.t.name.toLowerCase()}: ${r.t.blurb}.`,
    path: `/${r.s.slug}/${r.t.slug}/`,
  });
}

export default async function TopicPage({ params }: P) {
  const { subject, topic } = await params;
  const r = lookup(subject, topic);
  if (!r) notFound();
  const { s, t } = r;
  const qs = questionsFor(s.slug)
    .filter((q) => q.topic === t.slug)
    .sort((a, b) => a.level - b.level);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Quiz",
    name: `${t.name} (${s.name})`,
    about: t.blurb,
    url: abs(`/${s.slug}/${t.slug}/`),
    educationalLevel: "Beginner to college",
    isAccessibleForFree: true,
    hasPart: qs.slice(0, 20).map((q) => ({
      "@type": "Question",
      eduQuestionType: q.type === "mcq" ? "Multiple choice" : "Flashcard",
      text: q.prompt,
      acceptedAnswer: { "@type": "Answer", text: q.type === "mcq" ? q.choices[q.answer] : q.answer },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(jsonLd) }} />
      <Crumbs items={[{ href: "/", label: "Home" }, { href: `/${s.slug}/`, label: s.name }, { label: t.name }]} />
      <section className="phead" style={{ ["--c" as string]: s.color }}>
        <div>
          <h1>{t.name}</h1>
          <p className="muted">{t.blurb}</p>
          <p className="muted small">{qs.length} questions, easiest first. Try each one before opening the answer.</p>
        </div>
        <div className="row">
          <Link className="btn btn--primary" href={`/${s.slug}/practice/?topic=${t.slug}`}>
            Practice this topic
          </Link>
        </div>
      </section>
      <ol className="qlist">
        {qs.map((q, i) => (
          <li key={q.id} className="qitem">
            <div className="qcard__meta">
              <span className="qitem__n">Q{i + 1}</span>
              <span className={`pill pill--l${q.level}`}>{LEVELS[q.level]}</span>
            </div>
            <Rich text={q.prompt} />
            {q.type === "mcq" && (
              <ol className="qitem__choices">
                {q.choices.map((c, j) => (
                  <li key={j}>
                    <kbd>{"ABCD"[j]}</kbd> <Rich text={c} />
                  </li>
                ))}
              </ol>
            )}
            <details className="qitem__ans">
              <summary>Show answer</summary>
              <div className="answer">
                {q.type === "mcq" ? (
                  <div className="answer__mcq">
                    <strong>{"ABCD"[q.answer]}.</strong> <Rich text={q.choices[q.answer]} />
                  </div>
                ) : (
                  <Rich text={q.answer} />
                )}
              </div>
              <Rich className="explain" text={q.explanation} />
            </details>
          </li>
        ))}
      </ol>
      <div className="row center">
        <Link className="btn btn--primary" href={`/${s.slug}/practice/?topic=${t.slug}`}>
          Practice with weak-spot tracking
        </Link>
        <Link className="btn" href={`/${s.slug}/`}>
          All {s.short} topics
        </Link>
      </div>
    </>
  );
}
