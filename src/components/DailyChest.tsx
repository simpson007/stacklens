"use client";

import { useEffect, useState } from "react";
import {
  claimDailyChest,
  loadGame,
  todayKey,
  type GameState,
} from "@/lib/game";
import { notifyGameUpdated } from "@/components/XpBar";
import { sfx, initSfxFromStorage } from "@/lib/sfx";
import { Gift, Check } from "lucide-react";
import { cn } from "@/lib/cn";

export function DailyChest() {
  const [game, setGame] = useState<GameState | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [pop, setPop] = useState<number | null>(null);

  useEffect(() => {
    initSfxFromStorage();
    setGame(loadGame());
  }, []);

  if (!game) return null;

  const today = todayKey();
  const dailyDone = game.dailyDoneDate === today;
  const claimed = game.dailyChestDate === today;
  const canClaim = dailyDone && !claimed;

  function open() {
    const r = claimDailyChest();
    setGame(r.game);
    if (r.ok) {
      sfx.chest();
      setPop(r.xp);
      setMsg(`开箱成功！+${r.xp} XP（连续宝箱 ${r.game.chestStreak} 天）`);
      notifyGameUpdated();
      setTimeout(() => setPop(null), 1500);
    } else {
      setMsg(r.reason ?? "暂时不能开");
    }
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border p-4",
        canClaim
          ? "border-amber-600/50 bg-gradient-to-r from-amber-950/50 to-orange-950/30"
          : "border-zinc-800 bg-zinc-900/40",
      )}
    >
      {pop != null && (
        <span className="pointer-events-none absolute right-6 top-4 animate-bounce text-lg font-bold text-amber-300">
          +{pop}
        </span>
      )}
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
            canClaim
              ? "bg-amber-500/20 text-amber-300 animate-pulse"
              : "bg-zinc-800 text-zinc-500",
          )}
        >
          {claimed ? <Check className="h-6 w-6" /> : <Gift className="h-6 w-6" />}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-zinc-100">每日打卡宝箱</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">
            完成今日挑战后开启。连续领奖经验会涨一点。
            {game.chestStreak > 0 && !claimed && (
              <> 当前宝箱连续 {game.chestStreak} 天。</>
            )}
          </p>
          <button
            type="button"
            disabled={!canClaim}
            onClick={open}
            className={cn(
              "mt-3 rounded-lg px-3 py-1.5 text-sm font-semibold",
              canClaim
                ? "bg-amber-500 text-zinc-950 hover:bg-amber-400"
                : "cursor-not-allowed bg-zinc-800 text-zinc-500",
            )}
          >
            {claimed
              ? "今天已领过"
              : dailyDone
                ? "开箱！"
                : "先打每日挑战"}
          </button>
          {msg && (
            <p className="mt-2 text-xs text-amber-200/90">{msg}</p>
          )}
        </div>
      </div>
    </div>
  );
}
