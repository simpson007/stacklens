"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChallengeMeta, ChallengeQuestion } from "@/content/challenges";
import { applyChallengeResult, recordDrillBest } from "@/lib/game";
import { notifyGameUpdated } from "@/components/XpBar";
import { initSfxFromStorage, sfx } from "@/lib/sfx";
import { cn } from "@/lib/cn";
import {
  CheckCircle2,
  Heart,
  Lightbulb,
  Timer,
  XCircle,
  Zap,
  Flame,
} from "lucide-react";
import Link from "next/link";

type Phase = "intro" | "playing" | "feedback" | "result";

export function ChallengeRunner({
  challenge,
  questions,
  autoStart = false,
}: {
  challenge: ChallengeMeta;
  questions: ChallengeQuestion[];
  autoStart?: boolean;
}) {
  const [phase, setPhase] = useState<Phase>(autoStart ? "playing" : "intro");
  const [index, setIndex] = useState(0);
  const [lives, setLives] = useState(challenge.lives);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [lastOk, setLastOk] = useState<boolean | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(challenge.timeLimitSec);
  const [floatXp, setFloatXp] = useState<string | null>(null);
  const [wrongInRun, setWrongInRun] = useState<string[]>([]);
  const [correctInRun, setCorrectInRun] = useState<string[]>([]);
  const [shake, setShake] = useState(false);
  const [pulseCombo, setPulseCombo] = useState(false);
  const [result, setResult] = useState<{
    xpGain: number;
    stars: number;
  } | null>(null);

  const q = questions[index];
  const total = questions.length;
  const progressPct = useMemo(
    () => Math.round((index / Math.max(total, 1)) * 100),
    [index, total],
  );

  useEffect(() => {
    initSfxFromStorage();
  }, []);

  const finish = useCallback(
    (
      correct: number,
      maxC: number,
      secs: number,
      wrongIds: string[],
      correctIds: string[],
    ) => {
      const r = applyChallengeResult(challenge.id, {
        correct,
        total,
        maxCombo: maxC,
        secondsLeft: secs,
        wrongQuestionIds: wrongIds,
        correctQuestionIds: correctIds,
        multiplier: challenge.xpMultiplier ?? 1,
        markDaily: challenge.markDaily,
      });
      if (challenge.kind === "drill") {
        const patternId = challenge.id.replace(/^drill-/, "");
        recordDrillBest(patternId, correct);
      }
      setResult({ xpGain: r.xpGain, stars: r.stars });
      notifyGameUpdated();
      sfx.clear();
      setPhase("result");
    },
    [challenge, total],
  );

  useEffect(() => {
    if (phase !== "playing") return;
    if (secondsLeft <= 0) {
      finish(correctCount, maxCombo, 0, wrongInRun, correctInRun);
      return;
    }
    if (secondsLeft <= 10 && secondsLeft > 0) {
      sfx.tick();
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [
    phase,
    secondsLeft,
    correctCount,
    maxCombo,
    finish,
    wrongInRun,
    correctInRun,
  ]);

  function start() {
    sfx.click();
    setPhase("playing");
    setIndex(0);
    setLives(challenge.lives);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setSelected(null);
    setShowHint(false);
    setLastOk(null);
    setSecondsLeft(challenge.timeLimitSec);
    setResult(null);
    setFloatXp(null);
    setWrongInRun([]);
    setCorrectInRun([]);
  }

  function submit() {
    if (!q || selected == null || phase !== "playing") return;
    const ok = selected === q.answerId;
    setLastOk(ok);

    if (ok) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setCorrectCount((c) => c + 1);
      setCorrectInRun((ids) => [...ids, q.id]);
      if (nextCombo >= 3) {
        sfx.combo(nextCombo);
        setPulseCombo(true);
        setTimeout(() => setPulseCombo(false), 400);
      } else {
        sfx.correct();
      }
      const pop =
        nextCombo >= 3
          ? `连击 ×${nextCombo}！+${15 + nextCombo * 2}`
          : "+20";
      setFloatXp(pop);
      setTimeout(() => setFloatXp(null), 900);
      setPhase("feedback");
    } else {
      setCombo(0);
      setWrongInRun((ids) => [...ids, q.id]);
      const nextLives = lives - 1;
      setLives(nextLives);
      sfx.wrong();
      setShake(true);
      setTimeout(() => setShake(false), 400);
      setPhase("feedback");
    }
  }

  function goNext() {
    sfx.click();
    if (lastOk === false && lives <= 0) {
      finish(correctCount, maxCombo, secondsLeft, wrongInRun, correctInRun);
      return;
    }
    const isLast = index + 1 >= total;
    if (isLast) {
      finish(correctCount, maxCombo, secondsLeft, wrongInRun, correctInRun);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setShowHint(false);
    setLastOk(null);
    setPhase("playing");
  }

  if (phase === "intro") {
    return (
      <div className="mx-auto max-w-lg space-y-6 px-4 py-10">
        <div className="rounded-2xl border border-zinc-800 bg-gradient-to-b from-zinc-900 to-zinc-950 p-6">
          <p className="mb-1 text-xs font-medium text-amber-400">
            {challenge.kind === "daily" && "每日练习 · 经验加成"}
            {challenge.kind === "revenge" && "错题回顾"}
            {challenge.kind === "drill" && "专题练习"}
            {(!challenge.kind || challenge.kind === "standard") &&
              "分级代码认读测验"}
          </p>
          <h1 className="mb-2 text-2xl font-semibold text-white">
            {challenge.title}
          </h1>
          <p className="mb-4 text-sm leading-relaxed text-zinc-400">
            {challenge.blurb}
          </p>
          <ul className="mb-6 space-y-2 text-sm text-zinc-300">
            <li className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-sky-400" />
              限时 {Math.floor(challenge.timeLimitSec / 60)} 分{" "}
              {challenge.timeLimitSec % 60} 秒
            </li>
            <li className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-rose-400" />
              生命 {challenge.lives} 点（答错扣 1）
            </li>
            <li className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-400" />
              答对加经验
              {challenge.xpMultiplier && challenge.xpMultiplier > 1
                ? ` · 本关 ×${challenge.xpMultiplier}`
                : ""}
              ，连击越高越厚
            </li>
          </ul>
          <button
            type="button"
            onClick={start}
            className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-orange-900/30 hover:brightness-110"
          >
            开始测验
          </button>
        </div>
      </div>
    );
  }

  if (phase === "result" && result) {
    const ratio = total ? correctCount / total : 0;
    const cheer =
      ratio >= 1
        ? "全部答对，本组模式已扎实掌握。"
        : ratio >= 0.7
          ? "掌握情况良好，错题已归档，可在错题回顾中复盘。"
          : "建议回到模式库对照官方说明再看一遍核心规则。";

    return (
      <div className="mx-auto max-w-lg space-y-6 px-4 py-10">
        <div className="relative overflow-hidden rounded-2xl border border-amber-900/40 bg-zinc-900 p-6 text-center">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(251,191,36,0.18),_transparent_55%)]" />
          <p className="relative text-sm text-amber-300">本关结算</p>
          <h2 className="relative mt-1 text-2xl font-bold text-white">
            {correctCount}/{total} 答对
          </h2>
          <div className="relative mt-3 flex justify-center gap-1 text-2xl">
            {[1, 2, 3].map((s) => (
              <span
                key={s}
                className={
                  s <= result.stars
                    ? "scale-110 text-amber-400 transition"
                    : "text-zinc-700"
                }
              >
                ★
              </span>
            ))}
          </div>
          <p className="relative mt-4 text-3xl font-bold text-emerald-400">
            +{result.xpGain} XP
          </p>
          {challenge.markDaily && (
            <p className="relative mt-2 text-sm text-amber-200">
              今日练习已完成，可返回测验中心领取当日奖励。
            </p>
          )}
          <p className="relative mt-2 text-sm text-zinc-400">{cheer}</p>
          <p className="relative mt-1 text-xs text-zinc-600">
            最高连击 ×{maxCombo}
            {wrongInRun.length > 0 && ` · ${wrongInRun.length} 题进了错题本`}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={start}
            className="flex-1 rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400"
          >
            再来一局
          </button>
          <Link
            href="/challenge"
            className="flex-1 rounded-xl border border-zinc-700 py-2.5 text-center text-sm text-zinc-200 hover:bg-zinc-900"
          >
            回大厅
          </Link>
          {wrongInRun.length > 0 && (
            <Link
              href="/challenge/revenge"
              className="flex-1 rounded-xl border border-rose-800/50 py-2.5 text-center text-sm text-rose-300 hover:bg-rose-950/30"
            >
              错题回顾
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (!q) {
    return <p className="p-8 text-center text-zinc-500">题目加载失败</p>;
  }

  return (
    <div
      className={cn(
        "mx-auto max-w-xl px-4 py-6 transition-transform",
        shake && "sl-shake",
        pulseCombo && "scale-[1.01]",
      )}
    >
      <div className="mb-4 flex items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-1">
          {Array.from({ length: challenge.lives }).map((_, i) => (
            <Heart
              key={i}
              className={cn(
                "h-5 w-5 transition",
                i < lives ? "fill-rose-500 text-rose-500" : "text-zinc-700",
              )}
            />
          ))}
        </div>
        <div className="flex items-center gap-3">
          {combo >= 2 && (
            <span className="inline-flex animate-pulse items-center gap-1 rounded-full bg-orange-500/15 px-2 py-0.5 text-xs font-semibold text-orange-300">
              <Flame className="h-3.5 w-3.5" />
              连击 ×{combo}
            </span>
          )}
          <span
            className={cn(
              "inline-flex items-center gap-1 font-mono text-sm tabular-nums",
              secondsLeft <= 15 ? "text-rose-400" : "text-zinc-400",
            )}
          >
            <Timer className="h-4 w-4" />
            {Math.floor(secondsLeft / 60)}:
            {String(secondsLeft % 60).padStart(2, "0")}
          </span>
        </div>
      </div>

      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-zinc-800">
        <div
          className="h-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all duration-300"
          style={{
            width: `${
              phase === "feedback"
                ? Math.round(((index + 1) / total) * 100)
                : progressPct
            }%`,
          }}
        />
      </div>

      <p className="mb-1 text-xs text-zinc-500">
        第 {index + 1} / {total} 题
      </p>
      <h2 className="mb-4 text-lg font-semibold leading-snug text-zinc-50">
        {q.prompt}
      </h2>

      {q.code && (
        <pre className="mb-4 max-h-48 overflow-auto rounded-xl border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs leading-relaxed text-zinc-300">
          {q.code}
        </pre>
      )}

      <ul className="space-y-2">
        {q.options.map((o) => {
          const isSel = selected === o.id;
          const reveal = phase === "feedback";
          const isAns = o.id === q.answerId;
          return (
            <li key={o.id}>
              <button
                type="button"
                disabled={phase !== "playing"}
                onClick={() => {
                  sfx.click();
                  setSelected(o.id);
                }}
                className={cn(
                  "w-full rounded-xl border px-3 py-3 text-left text-sm transition",
                  reveal && isAns && "border-emerald-600 bg-emerald-950/40",
                  reveal && isSel && !isAns && "border-rose-700 bg-rose-950/30",
                  !reveal && isSel && "border-violet-500 bg-violet-950/30",
                  !reveal &&
                    !isSel &&
                    "border-zinc-800 bg-zinc-900/40 hover:border-zinc-600",
                  phase !== "playing" && "cursor-default",
                )}
              >
                <span className="mr-2 font-mono text-xs text-zinc-500">
                  {o.id.toUpperCase()}.
                </span>
                {o.text}
              </button>
            </li>
          );
        })}
      </ul>

      {phase === "playing" && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!selected}
            onClick={submit}
            className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-40"
          >
            就选这个
          </button>
          <button
            type="button"
            onClick={() => {
              setShowHint(true);
              sfx.click();
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-zinc-700 px-3 py-2.5 text-sm text-zinc-400 hover:bg-zinc-900"
          >
            <Lightbulb className="h-4 w-4 text-amber-400" />
            提示
          </button>
          {showHint && (
            <span className="text-xs text-amber-200/90">{q.hint}</span>
          )}
        </div>
      )}

      {phase === "feedback" && (
        <div
          className={cn(
            "mt-4 rounded-xl border p-4",
            lastOk
              ? "border-emerald-800/60 bg-emerald-950/25"
              : "border-rose-900/50 bg-rose-950/20",
          )}
        >
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
            {lastOk ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                <span className="text-emerald-300">漂亮！</span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-rose-400" />
                <span className="text-rose-300">差一点点</span>
              </>
            )}
            {floatXp && lastOk && (
              <span className="ml-auto animate-bounce text-amber-300">
                {floatXp}
              </span>
            )}
          </div>
          <p className="text-sm leading-relaxed text-zinc-300">{q.explain}</p>
          <button
            type="button"
            onClick={goNext}
            className="mt-3 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-white"
          >
            {index + 1 >= total || (lastOk === false && lives <= 0)
              ? "看成绩"
              : "下一题 →"}
          </button>
        </div>
      )}
    </div>
  );
}
