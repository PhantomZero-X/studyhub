import { Crumbs } from "@/components/Chrome";
import { Quiz } from "@/components/Quiz";
import { pageMeta } from "@/lib/seo";
import { SUBJECTS } from "@/lib/subjects";

export const metadata = pageMeta({
  title: "Review weak spots",
  description: "Mixed practice across every subject, starting with the questions you got wrong.",
  path: "/review/",
  noindex: true,
});

export default function ReviewPage() {
  const lite = SUBJECTS.map((s) => ({ slug: s.slug, name: s.name, topics: s.topics.map((t) => ({ slug: t.slug, name: t.name })) }));
  return (
    <>
      <Crumbs items={[{ href: "/", label: "Home" }, { label: "Review" }]} />
      <h1 className="page-title">Review</h1>
      <p className="muted lead">Mix every subject, or pick one. Weak spots mode only shows what you&apos;ve missed and haven&apos;t nailed yet.</p>
      <Quiz subjects={lite} showSubjectPicker defaultMode="weak" />
    </>
  );
}
