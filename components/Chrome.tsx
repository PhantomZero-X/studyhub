import Link from "next/link";
import { REPO_URL, SITE_NAME } from "@/lib/site";
import { SUBJECTS } from "@/lib/subjects";

export function Logo() {
  return (
    <span className="logo__mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="16" height="16">
        <path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function Header() {
  return (
    <header className="header">
      <div className="header__inner">
        <Link href="/" className="logo" aria-label={`${SITE_NAME} home`}>
          <Logo />
          <span>{SITE_NAME}</span>
        </Link>
        <div className="navwrap">
          <nav className="nav" aria-label="Subjects">
            {SUBJECTS.map((s) => (
              <Link key={s.slug} href={`/${s.slug}/`}>
                {s.short}
              </Link>
            ))}
            <Link href="/review/">Review</Link>
            <Link href="/progress/">Progress</Link>
          </nav>
          <span className="navwrap__fade" aria-hidden="true" />
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <span>
          {SITE_NAME}: free, no account. Your progress lives only in this browser (export it from <Link href="/progress/">Progress</Link>).
        </span>
        <span className="footer__links">
          <a href={REPO_URL} target="_blank" rel="noopener">
            Source
          </a>
          <Link href="/about/">About</Link>
        </span>
      </div>
    </footer>
  );
}

export function Crumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {items.map((it, i) => (
          <li key={i}>{it.href ? <Link href={it.href}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}
