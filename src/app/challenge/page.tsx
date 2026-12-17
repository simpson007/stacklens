"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { challengeList, difficultyLabel } from "@/content/challenges";
import { loadGame, levelFromXp, todayKey, type GameState } from "@/lib/game";
import { XpBar } from "@/components/XpBar";
import { DailyChest } from "@/components/DailyChest";
import { Lock, Swords, Star, Calendar, Skull, Volume2 } from "lucide-react";
import { cn } from "@/lib/cn";

export default function ChallengeHubPage() {
  const [game, setGame] = useState<GameState | null>(null);

  useEffect(() => {
    const sync = () => setGame(loadGame());
    sync();
    window.addEventListener("focus", sync);
    window.addEventListener("stacklens-game", sync);
    return () => {
      window.removeEventListener("focus", sync);
      window.removeEventListener("stacklens-game", sync);
    };
  }, []);

  const xp = game?.xp ?? 0;
  const today = todayKey();
  const dailyDone = game?.dailyDoneDate === today;
  const wrongCount = game?.wrongIds.length ?? 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8">
        <p className="mb-1 text-sm font-medium text-amber-400">闯关模式</p>
        <h1 className="mb-2 text-3xl font-semibold tracking-tight text-white">
          打关卡，涨经验，停不下来
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-zinc-400">
          关卡 1→4 由易到难，XP 解锁后一关。每日题前易后难。
          限时、连击、宝箱、错题复仇都在。右上角可关音效。
        </p>
      </div>

      <div className="mb-6">
        <XpBar />
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <Link
          href="/challenge/daily"
          className={cn(
            "rounded-2xl border p-4 transition hover:brightness-110",
            dailyDone
              ? "border-emerald-900/40 bg-emerald-950/20"
              : "border-sky-800/50 bg-gradient-to-br from-sky-950/40 to-violet-950/30",
          )}
        >
          <div className="mb-2 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-sky-400" />
            <span className="font-semibold text-zinc-50">每日挑战</span>
            {dailyDone ? (
              <span className="rounded bg-emerald-950 px-1.5 py-0.5 text-[10px] text-emerald-400">
                今日已完成
              </span>
            ) : (
              <span className="rounded bg-sky-950 px-1.5 py-0.5 text-[10px] text-sky-300">
                经验 ×1.5
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500">
            每天 5 道固定题。打完开宝箱，连续打卡经验更多。
          </p>
        </Link>

        <Link
          href="/challenge/revenge"
          className={cn(
            "rounded-2xl border p-4 transition",
            wrongCount > 0
              ? "border-rose-800/50 bg-rose-950/20 hover:border-rose-600/50"
              : "border-zinc-800 bg-zinc-950/40 opacity-70",
          )}
        >
          <div className="mb-2 flex items-center gap-2">
            <Skull className="h-5 w-5 text-rose-400" />
            <span className="font-semibold text-zinc-50">错题复仇</span>
            <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
              {wrongCount} 题待打脸
            </span>
          </div>
          <p className="text-xs text-zinc-500">
            {wrongCount > 0
              ? "专治打脸。答对自动移出错题本，经验 ×1.3。"
              : "错题本还是空的，先去打几关「攒仇」。"}
          </p>
        </Link>
      </div>

      <div className="mb-8">
        <DailyChest />
      </div>

      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-300">
        <Swords className="h-4 w-4 text-amber-400" />
        主线关卡
      </h2>
      <ol className="space-y-3">
        {challengeList.map((c, i) => {
          const locked = xp < c.unlockXp;
          const stars = game?.stars[c.id] ?? 0;
          const cleared = game?.challengesCleared.includes(c.id);

          return (
            <li key={c.id}>
              {locked ? (
                <div className="flex gap-4 rounded-2xl border border-zinc-800/80 bg-zinc-950/50 p-4 opacity-60">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-zinc-600">
                    <Lock className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-medium text-zinc-500">{c.title}</p>
                    <p className="text-xs text-zinc-600">
                      达到 {c.unlockXp} XP 解锁（当前 {xp}）
                    </p>
                  </div>
                </div>
              ) : (
                <Link
                  href={`/challenge/${c.id}`}
                  className={cn(
                    "flex gap-4 rounded-2xl border p-4 transition hover:border-amber-700/50 hover:bg-zinc-900/40",
                    cleared
                      ? "border-emerald-900/40 bg-emerald-950/10"
                      : "border-zinc-800 bg-zinc-900/30",
                  )}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/20 to-violet-500/20 text-sm font-bold text-amber-200">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="mb-0.5 flex flex-wrap items-center gap-2">
                      <h2 className="font-medium text-zinc-50">{c.title}</h2>
                      <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                        {difficultyLabel(c.difficulty)}
                      </span>
                      {stars > 0 && (
                        <span className="text-xs text-amber-400">
                          {"★".repeat(stars)}
                          <span className="text-zinc-700">
                            {"★".repeat(3 - stars)}
                          </span>
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-zinc-500">{c.blurb}</p>
                    <p className="mt-1 text-[11px] text-zinc-600">
                      {c.questionIds.length} 题 · 限时{" "}
                      {Math.floor(c.timeLimitSec / 60)}:
                      {String(c.timeLimitSec % 60).padStart(2, "0")} · 生命{" "}
                      {c.lives}
                    </p>
                  </div>
                  <Swords className="mt-1 h-5 w-5 shrink-0 text-zinc-600" />
                </Link>
              )}
            </li>
          );
        })}
      </ol>

      <p className="mt-8 text-center text-xs text-zinc-600">
        <Volume2 className="mr-1 inline h-3 w-3" />
        顶栏可开关音效 ·{" "}
        <Star className="mr-1 inline h-3 w-3 text-amber-500" />
        想搞懂再打？去{" "}
        <Link href="/patterns" className="text-emerald-500 hover:underline">
          模式库
        </Link>
        。段位：{game ? levelFromXp(game.xp).title : "…"}
      </p>
    </div>
  );
}
