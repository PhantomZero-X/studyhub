import Link from "next/link";
import { SUBJECTS } from "@/lib/subjects";

export default function NotFound() {
  return (
    <section className="notfound">
      <span className="eyebrow">404</span>
      <h1>This page doesn&apos;t exist.</h1>
      <p className="muted">Wrong link, or it moved. Pick a subject instead:</p>
      <div className="row center">
        {SUBJECTS.map((s) => (
          <Link key={s.slug} className="btn" href={`/${s.slug}/`}>
            {s.short}
          </Link>
        ))}
      </div>
      <Link className="btn btn--primary" href="/">
        Home
      </Link>
    </section>
  );
}
