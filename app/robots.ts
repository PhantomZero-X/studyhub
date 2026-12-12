import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

// Crawlers only read robots.txt at a domain root, so on a project page (user.github.io/studyhub)
// this file is ignored: submit sitemap.xml in Google Search Console instead.
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/" }], sitemap: `${siteUrl()}/sitemap.xml` };
}
