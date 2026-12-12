import type { Metadata } from "next";
import { abs, OG_IMAGE, SITE_NAME } from "@/lib/site";

export function pageMeta({ title, description, path, noindex }: { title: string; description: string; path: string; noindex?: boolean }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: abs(path) },
    openGraph: { type: "website", siteName: SITE_NAME, title: `${title} · ${SITE_NAME}`, description, url: abs(path), images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title: `${title} · ${SITE_NAME}`, description, images: [OG_IMAGE.url] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** JSON-LD script tag content (escaped for safe inline use). */
export const ld = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
