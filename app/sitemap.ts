import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";
import { SUBJECTS } from "@/lib/subjects";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: abs("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: abs("/about/"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    ...SUBJECTS.flatMap((s) => [
      { url: abs(`/${s.slug}/`), lastModified: now, changeFrequency: "daily" as const, priority: 0.9 },
      { url: abs(`/${s.slug}/practice/`), lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 },
      ...s.topics.map((t) => ({ url: abs(`/${s.slug}/${t.slug}/`), lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    ]),
  ];
}
