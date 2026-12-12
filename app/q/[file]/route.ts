import { questionsFor } from "@/lib/questions";
import { SUBJECTS } from "@/lib/subjects";

// Emits static /q/<subject>.json files that the quiz fetches at runtime.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return SUBJECTS.map((s) => ({ file: `${s.slug}.json` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const slug = file.replace(/\.json$/, "");
  return Response.json({ subject: slug, questions: questionsFor(slug) });
}
