import Link from "next/link";
import { notFound } from "next/navigation";
import { getPath, getPatternsForPath, paths } from "@/content/load";
import { ArrowRight } from "lucide-react";

export function generateStaticParams() {
  return paths.map((p) => ({ id: p.id }));
}

export default async function PathDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const path = getPath(id);
  if (!path) notFound();
  const items = getPatternsForPath(id);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="mb-2 text-xs text-zinc-500">学习路径</p>
      <h1 className="mb-2 text-2xl font-semibold">{path.title}</h1>
      <p className="mb-2 text-zinc-400">{path.description}</p>
      <p className="mb-8 text-xs text-zinc-600">
        {path.audience} · 约 {path.estimated_hours} 小时
      </p>
      <ol className="space-y-3">
        {items.map((p, i) => (
          <li key={p.id}>
            <Link
              href={`/patterns/${p.id}`}
              className="flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900/40 px-4 py-4 hover:border-zinc-600"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-sm font-medium text-zinc-300">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-zinc-100">{p.title}</p>
                <p className="truncate text-xs text-zinc-500">{p.summary}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-zinc-600" />
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
