import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/Chrome";
import { LiveQuestions } from "@/components/LiveQuestions";
import { TopicStats } from "@/components/Stats";
import { questionIndex, questionsFor } from "@/lib/questions";
import { abs } from "@/lib/site";
import { ld, pageMeta } from "@/lib/seo";
import { getSubject, LEVELS, SUBJECTS } from "@/lib/subjects";

export const dynamicParams = false;
export function generateStaticParams() {
  return SUBJECTS.map((s) => ({ subject: s.slug }));
}

type P = { params: Promise<{ subject: string }> };

export async function generateMetadata({ params }: P) {
  const s = getSubject((await params).subject);
  if (!s) return {};
  return pageMeta({ title: `${s.name} practice questions`, description: s.description, path: `/${s.slug}/` });
}

export default async function SubjectPage({ params }: P) {
  const s = getSubject((await params).subject);
  if (!s) notFound();
  const qs = questionsFor(s.slug);
  const index = questionIndex([s.slug]);
  const levelCounts = [1, 2, 3].map((l) => qs.filter((q) => q.level === l).length);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: `${s.name} practice`,
    description: s.description,
    url: abs(`/${s.slug}/`),
    provider: { "@type": "Organization", name: "StudyHub", sameAs: abs("/") },
    isAccessibleForFree: true,
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: "PT1H" },
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD", category: "Free" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(jsonLd) }} />
      <Crumbs items={[{ href: "/", label: "Home" }, { label: s.name }]} />
      <section className="phead" style={{ ["--c" as string]: s.color }}>
        <div>
          <h1>
            <span className="phead__dot" aria-hidden="true" />
            {s.name}
          </h1>
          <p className="muted">{s.tagline}</p>
          <p className="muted small">
            {qs.length} questions · {levelCounts.map((n, i) => `${n} ${LEVELS[i + 1].toLowerCase()}`).join(" · ")}
          </p>
        </div>
        <div className="row">
          <Link className="btn btn--primary" href={`/${s.slug}/practice/`}>
            Practice {s.short}
          </Link>
          <Link className="btn" href={`/${s.slug}/practice/?mode=weak`}>
            Weak spots
          </Link>
        </div>
      </section>

      <div className="split">
        <div className="split__main">
          <h2 className="section-title">Topics</h2>
          <ul className="grid grid--topics">
            {s.topics.map((t) => (
              <li key={t.slug} className="tcard">
                <Link href={`/${s.slug}/${t.slug}/`} className="tcard__link">
                  <h3>{t.name}</h3>
                  <p className="muted">{t.blurb}</p>
                </Link>
                <div className="tcard__foot">
                  <TopicStats index={index} subject={s.slug} topic={t.slug} />
                  <Link className="btn btn--sm" href={`/${s.slug}/practice/?topic=${t.slug}`}>
                    Practice
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          <h2 className="section-title" id="live">
            Live questions <span className="livedot" aria-hidden="true" />
          </h2>
          <LiveQuestions feeds={s.feeds} />
        </div>
        <aside className="split__side">
          <section className="panel">
            <h2 className="panel__title">Free textbooks & courses</h2>
            <ul className="res">
              {s.resources.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer">
                    <span className="res__title">{r.title}</span>
                    <span className="res__note muted">{r.note}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <section className="panel panel--muted">
            <h2 className="panel__title">About this subject</h2>
            <p className="muted small">{s.description}</p>
          </section>
        </aside>
      </div>
    </>
  );
}
