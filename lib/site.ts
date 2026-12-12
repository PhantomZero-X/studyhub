export const SITE_NAME = "StudyHub";
export const SITE_TAGLINE = "Learn anything, whenever you feel like it";
export const SITE_DESCRIPTION =
  "Free on-demand study hub for law, IFRS accounting, programming, IT and networking. Exam-style practice questions with explanations, weak-spot review, live questions from Stack Exchange and free textbooks.";

export const REPO_URL = "https://github.com/PhantomZero-X/studyhub";

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "/studyhub";

/** Public site root including the base path, without a trailing slash. */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  return `https://phantomzero-x.github.io${BASE_PATH}`;
}

/** Absolute URL for a site path. Always ends with "/" (trailingSlash). */
export function abs(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl()}${p.endsWith("/") ? p : `${p}/`}`;
}

/** Path for static files fetched at runtime (fetch() doesn't add basePath). */
export const asset = (path: string) => `${BASE_PATH}${path}`;

export const OG_IMAGE = { url: `${siteUrl()}/og.png`, width: 1200, height: 630 };
