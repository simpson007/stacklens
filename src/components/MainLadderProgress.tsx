"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadProgress } from "@/lib/progress";
import { CheckCircle2 } from "lucide-react";

type Props = {
  patternIds: string[];
  total: number;
};

export function MainLadderProgress({ patternIds, total }: Props) {
  const [done, setDone] = useState(0);
  const [nextId, setNextId] = useState<string | undefined>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const p = loadProgress();
    const set = new Set(p.completedPatterns);
    setDone(patternIds.filter((id) => set.has(id)).length);
    setNextId(patternIds.find((id) => !set.has(id)));
    setReady(true);
  }, [patternIds]);

  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="mb-8 rounded-2xl border border-emerald-900/40 bg-gradient-to-r from-emerald-950/50 to-zinc-900/40 p-5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-emerald-400">主线进度</p>
          <p className="text-lg font-semibold text-zinc-50">
            {ready ? (
              <>
                {done}
                <span className="text-zinc-500"> / {total}</span>
                <span className="ml-2 text-sm font-normal text-zinc-400">
                  课已完成
                </span>
              </>
            ) : (
              <span className="text-zinc-500">加载中…</span>
            )}
          </p>
        </div>
        {ready && done >= total ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            主线通关
          </span>
        ) : nextId ? (
          <Link
            href={`/patterns/${nextId}`}
            className="text-sm font-medium text-emerald-400 hover:underline"
          >
            继续下一课 →
          </Link>
        ) : null}
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-zinc-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-all duration-500"
          style={{ width: ready ? `${pct}%` : "0%" }}
        />
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        进度保存在本机。学完一课的小测并标记完成会推进这里。
      </p>
    </div>
  );
}
