import { notFound } from "next/navigation";
import { Crumbs } from "@/components/Chrome";
import { Quiz } from "@/components/Quiz";
import { pageMeta } from "@/lib/seo";
import { getSubject, SUBJECTS } from "@/lib/subjects";

export const dynamicParams = false;
export function generateStaticParams() {
  return SUBJECTS.map((s) => ({ subject: s.slug }));
}

type P = { params: Promise<{ subject: string }> };

export async function generateMetadata({ params }: P) {
  const s = getSubject((await params).subject);
  if (!s) return {};
  return pageMeta({
    title: `Practice ${s.name}`,
    description: `Free ${s.name.toLowerCase()} quiz with instant explanations and weak-spot review. ${s.tagline}.`,
    path: `/${s.slug}/practice/`,
  });
}

export default async function PracticePage({ params }: P) {
  const s = getSubject((await params).subject);
  if (!s) notFound();
  const lite = [{ slug: s.slug, name: s.name, topics: s.topics.map((t) => ({ slug: t.slug, name: t.name })) }];
  return (
    <>
      <Crumbs items={[{ href: "/", label: "Home" }, { href: `/${s.slug}/`, label: s.name }, { label: "Practice" }]} />
      <h1 className="page-title">Practice {s.name}</h1>
      <Quiz subjects={lite} />
    </>
  );
}
