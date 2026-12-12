import Link from "next/link";
import { OverallBanner, SubjectCardStats } from "@/components/Stats";
import { questionIndex, questionsFor, totalQuestions } from "@/lib/questions";
import { abs, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { ld } from "@/lib/seo";
import { SUBJECTS } from "@/lib/subjects";

export default function Home() {
  const index = questionIndex();
  const total = totalQuestions();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: abs("/"),
    description: SITE_DESCRIPTION,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(jsonLd) }} />
      <section className="hero">
        <span className="eyebrow">Free · no account · no schedule</span>
        <h1>
          Study anything, <span className="grad">whenever you feel like it.</span>
        </h1>
        <p className="hero__sub">
          {total} exam-style questions with explanations across law, IFRS accounting, programming, IT and networking. What you get wrong comes back until you nail
          it. Plus live questions people are asking right now.
        </p>
        <div className="row">
          <Link className="btn btn--primary btn--lg" href="/review/?mode=smart">
            Quick practice
          </Link>
          <a className="btn btn--lg" href="#subjects">
            Pick a subject
          </a>
        </div>
      </section>

      <OverallBanner index={index} />

      <section id="subjects" className="grid grid--subjects">
        {SUBJECTS.map((s) => (
          <Link key={s.slug} href={`/${s.slug}/`} className="scard" style={{ ["--c" as string]: s.color }}>
            <span className="scard__dot" aria-hidden="true" />
            <h2>{s.name}</h2>
            <p className="muted">{s.tagline}</p>
            <span className="scard__foot">
              <span className="muted">
                {questionsFor(s.slug).length} questions · {s.topics.length} topics
              </span>
              <SubjectCardStats index={index} subject={s.slug} />
            </span>
          </Link>
        ))}
        <div className="scard scard--soon">
          <h2>More subjects</h2>
          <p className="muted">Each subject is one JSON file and a few lines of config, so new ones are cheap to add.</p>
        </div>
      </section>

      <section className="features">
        <div>
          <h3>Weak-spot tracking</h3>
          <p className="muted">Leitner spaced repetition: misses come back in minutes, known stuff fades to weeks. Stored in your browser only.</p>
        </div>
        <div>
          <h3>Live questions</h3>
          <p className="muted">Fresh questions from Stack Overflow, Law SE, Network Engineering and more, pulled straight from the public API.</p>
        </div>
        <div>
          <h3>Free textbooks</h3>
          <p className="muted">Each subject links the best free courses and books: OpenStax, MIT OpenCourseWare, the IFRS Foundation.</p>
        </div>
        <div>
          <h3>Keyboard first</h3>
          <p className="muted">
            <kbd>1</kbd>-<kbd>4</kbd> to answer, <kbd>Enter</kbd> for next. Works on a 360px phone too.
          </p>
        </div>
      </section>
    </>
  );
}
