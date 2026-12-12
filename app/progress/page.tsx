import { Crumbs } from "@/components/Chrome";
import { ProgressPanel } from "@/components/ProgressPanel";
import { questionIndex } from "@/lib/questions";
import { pageMeta } from "@/lib/seo";
import { SUBJECTS } from "@/lib/subjects";

export const metadata = pageMeta({ title: "Your progress", description: "Accuracy, weak spots and mastery per subject and topic.", path: "/progress/", noindex: true });

export default function ProgressPage() {
  const lite = SUBJECTS.map((s) => ({ slug: s.slug, name: s.name, topics: s.topics.map((t) => ({ slug: t.slug, name: t.name })) }));
  return (
    <>
      <Crumbs items={[{ href: "/", label: "Home" }, { label: "Progress" }]} />
      <h1 className="page-title">Your progress</h1>
      <ProgressPanel index={questionIndex()} subjects={lite} />
    </>
  );
}
