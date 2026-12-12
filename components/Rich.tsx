import { Fragment, type ReactNode } from "react";

/** Tiny safe renderer: ```fenced code```, `inline code`, **bold**, and line breaks. No HTML injection. */
export function Rich({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/```/);
  const out: ReactNode[] = [];
  parts.forEach((part, i) => {
    if (i % 2 === 1) {
      const nl = part.indexOf("\n");
      const lang = nl > -1 ? part.slice(0, nl).trim() : "";
      const code = (nl > -1 && /^[\w+#-]*$/.test(lang) ? part.slice(nl + 1) : part).replace(/\n$/, "");
      out.push(
        <pre key={i} className="code" data-lang={lang || undefined}>
          <code>{code}</code>
        </pre>,
      );
    } else if (part.trim()) {
      const paras = part.replace(/^\n+|\n+$/g, "").split(/\n{2,}/);
      paras.forEach((para, j) =>
        out.push(
          <p key={`${i}-${j}`}>
            {para.split("\n").map((line, k) => (
              <Fragment key={k}>
                {k > 0 && <br />}
                {inline(line)}
              </Fragment>
            ))}
          </p>,
        ),
      );
    }
  });
  return <div className={`rich ${className ?? ""}`}>{out}</div>;
}

export function inline(s: string): ReactNode[] {
  return s.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((t, i) => {
    if (t.startsWith("`") && t.endsWith("`") && t.length > 1) return <code key={i}>{t.slice(1, -1)}</code>;
    if (t.startsWith("**") && t.endsWith("**") && t.length > 4) return <strong key={i}>{t.slice(2, -2)}</strong>;
    return <Fragment key={i}>{t}</Fragment>;
  });
}
