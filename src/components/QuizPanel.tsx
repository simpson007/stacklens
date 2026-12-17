"use client";

import { useMemo, useState } from "react";
import type { Pattern, Quiz } from "@/content/schema";
import {
  markPatternComplete,
  markQuizComplete,
  loadProgress,
} from "@/lib/progress";
import { loadGame, saveGame } from "@/lib/game";
import { notifyGameUpdated } from "@/components/XpBar";
import { cn } from "@/lib/cn";

function scoreIntent(answer: string, keywords: string[]) {
  const lower = answer.toLowerCase();
  const hit = keywords.filter((k) => lower.includes(k.toLowerCase())).length;
  return hit / Math.max(keywords.length, 1);
}

function awardLearnXp(amount: number) {
  const g = loadGame();
  g.xp += amount;
  g.totalCorrect += 1;
  g.totalAnswered += 1;
  saveGame(g);
  notifyGameUpdated();
}

export function QuizPanel({ pattern }: { pattern: Pattern }) {
  const [progressTick, setProgressTick] = useState(0);
  const completed = useMemo(() => {
    void progressTick;
    return new Set(loadProgress().completedQuizzes[pattern.id] ?? []);
  }, [pattern.id, progressTick]);

  function onQuizDone(quizId: string, firstTime: boolean) {
    markQuizComplete(pattern.id, quizId);
    if (firstTime) awardLearnXp(12);
    const next = loadProgress().completedQuizzes[pattern.id] ?? [];
    if (next.length >= pattern.quizzes.length) {
      markPatternComplete(pattern.id);
      if (firstTime) awardLearnXp(20);
    }
    setProgressTick((t) => t + 1);
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-200">练一练（不限时）</h2>
          <p className="text-xs text-zinc-500">
            做对有小经验。想刺激一点去「闯关」。
          </p>
        </div>
        <span className="text-xs text-zinc-500">
          {completed.size}/{pattern.quizzes.length} 完成
        </span>
      </div>
      {pattern.quizzes.map((q) => (
        <QuizCard
          key={q.id}
          quiz={q}
          done={completed.has(q.id)}
          onDone={(first) => onQuizDone(q.id, first)}
        />
      ))}
    </section>
  );
}

function QuizCard({
  quiz,
  done,
  onDone,
}: {
  quiz: Quiz;
  done: boolean;
  onDone: (firstTime: boolean) => void;
}) {
  const [choice, setChoice] = useState<string | null>(null);
  const [intent, setIntent] = useState("");
  const [revealed, setRevealed] = useState(done);
  const [feedback, setFeedback] = useState<string | null>(
    done ? "这题你过关啦" : null,
  );
  const [correct, setCorrect] = useState<boolean | null>(done ? true : null);

  function submit() {
    if (quiz.type === "single_choice") {
      const ok = choice === quiz.answer_id;
      setCorrect(ok);
      setFeedback(ok ? "对了！就这手感。" : "还差一点，看看下面的说明。");
      setRevealed(true);
      if (ok) onDone(!done);
      return;
    }
    if (quiz.type === "intent") {
      const ratio = scoreIntent(intent, quiz.keywords);
      const ok = ratio >= 0.25 && intent.trim().length >= 8;
      setCorrect(ok);
      setFeedback(
        ok
          ? `意思抓到了。参考说法：${quiz.reference_answer}`
          : `再想想核心在干嘛。参考：${quiz.reference_answer}`,
      );
      setRevealed(true);
      if (ok) onDone(!done);
      return;
    }
    if (quiz.type === "click_line") {
      setFeedback(
        `对照代码看这几行就行：${quiz.answer_lines.join("、")} 行`,
      );
      setRevealed(true);
      setCorrect(true);
      onDone(!done);
    }
  }

  return (
    <div
      className={cn(
        "rounded-xl border p-4",
        done
          ? "border-emerald-900/60 bg-emerald-950/20"
          : "border-zinc-800 bg-zinc-900/40",
      )}
    >
      <p className="mb-3 text-sm font-medium leading-relaxed text-zinc-100">
        {quiz.prompt}
      </p>

      {quiz.type === "single_choice" && (
        <ul className="space-y-2">
          {quiz.options.map((o) => (
            <li key={o.id}>
              <label className="flex cursor-pointer items-start gap-2 text-sm text-zinc-300">
                <input
                  type="radio"
                  name={quiz.id}
                  disabled={revealed && correct === true}
                  checked={choice === o.id}
                  onChange={() => setChoice(o.id)}
                  className="mt-1"
                />
                {o.text}
              </label>
            </li>
          ))}
        </ul>
      )}

      {quiz.type === "intent" && (
        <textarea
          value={intent}
          onChange={(e) => setIntent(e.target.value)}
          disabled={revealed && correct === true}
          rows={3}
          placeholder="用自己的话写一句就行，别抄代码…"
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-emerald-700"
        />
      )}

      {quiz.type === "click_line" && (
        <p className="text-xs text-zinc-500">
          提交后会告诉你该盯哪几行（语言：{quiz.language}）。
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={submit}
          disabled={
            (quiz.type === "single_choice" && !choice) ||
            (quiz.type === "intent" && intent.trim().length < 4) ||
            (correct === true && revealed)
          }
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          提交看看
        </button>
        {feedback && (
          <span
            className={cn(
              "text-sm",
              correct ? "text-emerald-400" : "text-amber-300",
            )}
          >
            {feedback}
          </span>
        )}
      </div>
      {revealed && (
        <p className="mt-2 text-xs leading-relaxed text-zinc-400">
          {quiz.explanation}
        </p>
      )}
    </div>
  );
}
