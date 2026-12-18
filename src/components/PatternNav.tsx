import Link from "next/link";
import type { Pattern } from "@/content/schema";
import { STAGE_META } from "@/content/schema";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function PatternNav({
  pattern,
  prev,
  next,
  index,
  total,
}: {
  pattern: Pattern;
  prev?: Pattern;
  next?: Pattern;
  index: number;
  total: number;
}) {
  const stage = STAGE_META[pattern.stage];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span
          className="rounded-full px-2 py-0.5 font-medium"
          style={{
            backgroundColor: stage.color + "22",
            color: stage.color,
          }}
        >
          {stage.label}
        </span>
        <span className="text-zinc-500">
          主线第 {index + 1} / {total} 课
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {prev ? (
          <Link
            href={`/patterns/${prev.id}`}
            className="inline-flex max-w-[46%] items-center gap-1 rounded-lg border border-zinc-800 px-3 py-2 text-xs text-zinc-400 hover:border-zinc-600 hover:text-zinc-200"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" />
            <span className="truncate">上一课：{prev.title}</span>
          </Link>
        ) : (
          <span className="text-xs text-zinc-600">已是第一课</span>
        )}
        {next ? (
          <Link
            href={`/patterns/${next.id}`}
            className="inline-flex max-w-[46%] items-center gap-1 rounded-lg border border-emerald-900/50 bg-emerald-950/20 px-3 py-2 text-xs text-emerald-300 hover:border-emerald-700"
          >
            <span className="truncate">下一课：{next.title}</span>
            <ChevronRight className="h-4 w-4 shrink-0" />
          </Link>
        ) : (
          <Link
            href="/challenge/boss-cross-stack"
            className="text-xs text-amber-400 hover:underline"
          >
            主线已完成 → 进入综合测验
          </Link>
        )}
      </div>
    </div>
  );
}
