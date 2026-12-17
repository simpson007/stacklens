"use client";

import { useEffect } from "react";
import type { Pattern } from "@/content/schema";
import { CodePanel } from "./CodePanel";
import { QuizPanel } from "./QuizPanel";
import { AiTutor } from "./AiTutor";
import { AuthorityList } from "./AuthorityList";
import { ClaimsList } from "./ClaimsList";
import { PatternNav } from "./PatternNav";
import { setLastVisited } from "@/lib/progress";
import { LANGUAGE_META } from "@/content/schema";
import { patternsById } from "@/content/load";
import Link from "next/link";
import { Swords, Zap } from "lucide-react";

export function PatternClient({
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
  useEffect(() => {
    setLastVisited(pattern.id);
  }, [pattern.id]);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <PatternNav
        pattern={pattern}
        prev={prev}
        next={next}
        index={index}
        total={total}
      />

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded bg-zinc-800 px-2 py-0.5 font-mono text-zinc-300">
            主线 #{pattern.order}
          </span>
          <span className="rounded bg-zinc-800 px-2 py-0.5 text-zinc-300">
            {pattern.level}
          </span>
          <span
            className={
              pattern.status === "verified"
                ? "rounded bg-emerald-950 px-2 py-0.5 text-emerald-400"
                : "rounded bg-amber-950 px-2 py-0.5 text-amber-300"
            }
          >
            {pattern.status === "verified" ? "已对照官方" : pattern.status}
          </span>
          {pattern.tags.map((t) => (
            <span
              key={t}
              className="rounded bg-zinc-900 px-2 py-0.5 text-zinc-500"
            >
              {t}
            </span>
          ))}
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
          {pattern.title}
        </h1>
        <p className="max-w-3xl text-zinc-400">{pattern.summary}</p>
        {pattern.prerequisites && pattern.prerequisites.length > 0 && (
          <p className="text-xs text-zinc-500">
            建议先学：{" "}
            {pattern.prerequisites.map((id, i) => (
              <span key={id}>
                {i > 0 && "、"}
                <Link
                  href={`/patterns/${id}`}
                  className="text-sky-400 hover:underline"
                >
                  {patternsById[id]?.title ?? id}
                </Link>
              </span>
            ))}
          </p>
        )}
        <p className="rounded-lg border border-zinc-800 bg-zinc-900/50 px-3 py-2 text-sm text-zinc-300">
          <span className="font-medium text-zinc-100">一句话：</span>
          {pattern.intent}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {pattern.languages.map((l) => (
            <span
              key={l}
              className="rounded-full border border-zinc-700 px-2 py-0.5 text-xs text-zinc-300"
              style={{ borderColor: LANGUAGE_META[l].color + "66" }}
            >
              {LANGUAGE_META[l].label}
            </span>
          ))}
          <div className="ml-auto flex flex-wrap gap-2">
            <Link
              href={`/challenge/drill/${pattern.id}`}
              className="inline-flex items-center gap-1 rounded-full border border-violet-800/50 bg-violet-950/30 px-2.5 py-0.5 text-xs text-violet-300 hover:bg-violet-950/50"
            >
              <Zap className="h-3 w-3" />
              本课速刷 5 题
            </Link>
            <Link
              href="/challenge"
              className="inline-flex items-center gap-1 rounded-full border border-amber-800/50 bg-amber-950/30 px-2.5 py-0.5 text-xs text-amber-300 hover:bg-amber-950/50"
            >
              <Swords className="h-3 w-3" />
              闯关大厅
            </Link>
          </div>
        </div>
      </header>

      <CodePanel pattern={pattern} />

      <div className="grid gap-6 lg:grid-cols-2">
        <AuthorityList
          authorities={pattern.authorities}
          versions={pattern.doc_versions}
        />
        <ClaimsList claims={pattern.claims} authorities={pattern.authorities} />
      </div>

      {pattern.risk_notes && pattern.risk_notes.length > 0 && (
        <section className="rounded-xl border border-amber-900/40 bg-amber-950/15 p-4">
          <h2 className="mb-2 text-sm font-semibold text-amber-200">
            修 Bug 时多看两眼
          </h2>
          <ul className="list-inside list-disc space-y-1 text-sm text-amber-100/80">
            {pattern.risk_notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <QuizPanel pattern={pattern} />
        <AiTutor pattern={pattern} />
      </div>

      <PatternNav
        pattern={pattern}
        prev={prev}
        next={next}
        index={index}
        total={total}
      />
    </div>
  );
}
