"use client";

import { useEffect, useState } from "react";
import { loadGame, levelFromXp, type GameState } from "@/lib/game";
import { Flame, Star, Zap } from "lucide-react";

export function XpBar({ compact }: { compact?: boolean }) {
  const [game, setGame] = useState<GameState | null>(null);

  useEffect(() => {
    setGame(loadGame());
    const onFocus = () => setGame(loadGame());
    window.addEventListener("focus", onFocus);
    window.addEventListener("stacklens-game", onFocus);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("stacklens-game", onFocus);
    };
  }, []);

  if (!game) {
    return (
      <div className="h-8 w-28 animate-pulse rounded-full bg-zinc-800/80" />
    );
  }

  const { level, xpIntoLevel, xpForNext, title } = levelFromXp(game.xp);
  const pct = Math.min(100, Math.round((xpIntoLevel / xpForNext) * 100));

  if (compact) {
    return (
      <div
        className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 text-xs"
        title={`${title} · ${game.xp} XP`}
      >
        <Zap className="h-3.5 w-3.5 text-amber-400" />
        <span className="font-semibold text-amber-200">Lv.{level}</span>
        <span className="text-zinc-500">{game.xp}XP</span>
        {game.streak > 0 && (
          <span className="inline-flex items-center gap-0.5 text-orange-400">
            <Flame className="h-3 w-3" />
            {game.streak}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-zinc-100">
            Lv.{level} · {title}
          </p>
          <p className="text-xs text-zinc-500">总经验 {game.xp} XP</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-zinc-400">
          <span className="inline-flex items-center gap-1 text-orange-400">
            <Flame className="h-3.5 w-3.5" />
            连续 {game.streak} 天
          </span>
          <span className="inline-flex items-center gap-1 text-amber-300">
            <Star className="h-3.5 w-3.5" />
            通关 {game.challengesCleared.length}
          </span>
        </div>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-1 text-right text-[11px] text-zinc-600">
        下一级还需 {xpForNext - xpIntoLevel} XP
      </p>
    </div>
  );
}

export function notifyGameUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("stacklens-game"));
  }
}
