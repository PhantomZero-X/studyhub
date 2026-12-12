import Link from "next/link";
import { Crumbs } from "@/components/Chrome";
import { pageMeta } from "@/lib/seo";
import { REPO_URL } from "@/lib/site";

export const metadata = pageMeta({
  title: "About",
  description: "What StudyHub is, where the questions come from, and how your data is handled.",
  path: "/about/",
});

export default function About() {
  return (
    <article className="prose">
      <Crumbs items={[{ href: "/", label: "Home" }, { label: "About" }]} />
      <h1 className="page-title">About StudyHub</h1>
      <p>
        StudyHub is a free, on-demand study site. No accounts, no streaks, no daily reminders: open a subject when you feel like it and practice for as long as you want.
      </p>
      <h2>The questions</h2>
      <p>
        Every question is hand-written with an explanation, from beginner to college / exam level. Law covers general concepts shared across legal systems (not any one
        country&apos;s statutes); accounting follows IFRS Accounting Standards. They&apos;re study aids, not legal or professional advice. Spot a mistake? Open an issue on{" "}
        <a href={REPO_URL} target="_blank" rel="noopener">
          GitHub
        </a>
        .
      </p>
      <h2>Live questions</h2>
      <p>
        The live sections show recent real questions from Stack Exchange sites, fetched directly by your browser from the public Stack Exchange API (content is CC BY-SA,
        each item links to its source). Without an API key, each network gets 300 requests a day, so results are saved for 15 minutes.
      </p>
      <h2>Your data</h2>
      <p>
        Progress is stored in your browser&apos;s localStorage and never sent anywhere. Use <Link href="/progress/">Progress</Link> to export a backup or move it to another
        device.
      </p>
    </article>
  );
}
