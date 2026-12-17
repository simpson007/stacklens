import Link from "next/link";
import { patternsByStage } from "@/content/load";
import { LANGUAGE_META, STAGE_META } from "@/content/schema";

export default function PatternsPage() {
  const groups = patternsByStage();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-semibold">模式库 · 由易到难</h1>
      <p className="mb-8 max-w-2xl text-sm leading-relaxed text-zinc-500">
        按主线序号往下学：先打底，再搭桥，再上阵。
        跳着学容易懵——前面的锚点后面都要用。
      </p>

      <div className="space-y-10">
        {groups.map(({ stage, items }) => {
          const meta = STAGE_META[stage];
          return (
            <section key={stage}>
              <div className="mb-3 flex flex-wrap items-end gap-2">
                <h2
                  className="text-lg font-semibold"
                  style={{ color: meta.color }}
                >
                  {meta.label}
                </h2>
                <p className="text-xs text-zinc-500">{meta.blurb}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {items.map((p) => (
                  <Link
                    key={p.id}
                    href={`/patterns/${p.id}`}
                    className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-5 transition hover:border-zinc-600"
                  >
                    <div className="mb-2 flex flex-wrap gap-2 text-xs">
                      <span className="rounded bg-zinc-800 px-2 py-0.5 font-mono text-zinc-300">
                        #{p.order}
                      </span>
                      <span className="rounded bg-zinc-800 px-2 py-0.5 text-zinc-300">
                        {p.level}
                      </span>
                      {p.status === "verified" && (
                        <span className="rounded bg-emerald-950 px-2 py-0.5 text-emerald-400">
                          已对照官方
                        </span>
                      )}
                    </div>
                    <h3 className="mb-1 font-medium text-zinc-100">{p.title}</h3>
                    <p className="mb-3 line-clamp-2 text-sm text-zinc-500">
                      {p.summary}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {p.languages.map((l) => (
                        <span
                          key={l}
                          className="text-[11px]"
                          style={{ color: LANGUAGE_META[l].color }}
                        >
                          {LANGUAGE_META[l].label}
                        </span>
                      ))}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
