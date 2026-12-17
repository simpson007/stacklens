import Link from "next/link";
import { paths } from "@/content/load";

export default function PathsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-semibold">学习路线</h1>
      <p className="mb-8 max-w-2xl text-sm leading-relaxed text-zinc-500">
        每条路线内部都按从易到难排好了。第一次来请走「主线」；
        有基础再选特训。学到一半想刷题，去闯关。
      </p>
      <div className="grid gap-4">
        {paths.map((p) => (
          <Link
            key={p.id}
            href={`/paths/${p.id}`}
            className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-6 transition hover:border-zinc-600"
          >
            <h2 className="mb-1 text-lg font-medium text-zinc-50">{p.title}</h2>
            <p className="mb-3 text-sm leading-relaxed text-zinc-400">
              {p.description}
            </p>
            <p className="text-xs text-zinc-600">
              适合：{p.audience} · 大约 {p.estimated_hours} 小时 ·{" "}
              {p.pattern_ids.length} 课
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
