"use client";

import { useEffect, useState } from "react";
import type { Pattern } from "@/content/schema";
import { hasAiConfigured, loadAiSettings } from "@/lib/ai-settings";
import {
  buildPatternTutorSystemPrompt,
  buildPatternTutorUserPayload,
} from "@/lib/ai-prompt";
import Link from "next/link";
import { Bot, Loader2 } from "lucide-react";

const PRESETS = [
  "用大白话讲讲这段在干嘛，按扫读顺序来。",
  "和 TS 比，Go / Python 处理错误有啥不一样？",
  "如果是 AI 生成漏了错误处理，我该先看哪？",
  "这一课最容易看走眼的点是啥？",
];

export function AiTutor({ pattern }: { pattern: Pattern }) {
  const [question, setQuestion] = useState(PRESETS[0]);
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [configured, setConfigured] = useState(false);

  useEffect(() => {
    setConfigured(hasAiConfigured());
  }, []);

  async function ask(q: string) {
    setLoading(true);
    setError(null);
    setAnswer(null);
    const settings = loadAiSettings();
    if (!hasAiConfigured(settings)) {
      setError("还没接模型。去「AI 设置」填一下 Key 就行，不填也能学完。");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseUrl: settings.baseUrl,
          apiKey: settings.apiKey,
          model: settings.model,
          system: buildPatternTutorSystemPrompt(pattern),
          user: buildPatternTutorUserPayload(pattern, q),
        }),
      });
      const data = (await res.json()) as { content?: string; error?: string };
      if (!res.ok || data.error) {
        setError(data.error ?? `请求失败 ${res.status}`);
      } else {
        setAnswer(data.content ?? "");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "网络好像有点问题");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-xl border border-violet-900/40 bg-violet-950/15 p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Bot className="h-4 w-4 text-violet-300" />
        <h2 className="text-sm font-semibold text-violet-200">卡住了？问 AI</h2>
        <span className="rounded bg-violet-950 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-violet-400">
          助教 · 可能说错
        </span>
      </div>
      <p className="mb-3 text-xs leading-relaxed text-zinc-500">
        它只能根据本课已核对的内容和示例来答，不是第二本官方文档。
        {!configured && (
          <>
            {" "}
            <Link href="/settings" className="text-violet-400 hover:underline">
              去接模型 →
            </Link>
          </>
        )}
      </p>

      <div className="mb-2 flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setQuestion(p)}
            className="rounded-full border border-zinc-700 px-2 py-0.5 text-[11px] text-zinc-400 hover:border-violet-700 hover:text-violet-200"
          >
            {p.slice(0, 16)}…
          </button>
        ))}
      </div>

      <textarea
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        rows={3}
        className="mb-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-violet-700"
        placeholder="随便问，比如：这段错误会怎么冒出来？"
      />
      <button
        type="button"
        disabled={loading || !question.trim()}
        onClick={() => ask(question)}
        className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-40"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        问一下
      </button>

      {error && (
        <p className="mt-3 rounded-lg border border-red-900/50 bg-red-950/30 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}
      {answer && (
        <div className="mt-3 space-y-2">
          <div className="max-h-80 overflow-auto whitespace-pre-wrap rounded-lg border border-zinc-800 bg-zinc-950/80 p-3 text-sm leading-relaxed text-zinc-200">
            {answer}
          </div>
          <div className="text-xs text-zinc-500">
            建议再点开官方核对：
            {pattern.authorities.slice(0, 3).map((a) => (
              <a
                key={a.url}
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 text-emerald-500 hover:underline"
              >
                {a.title.slice(0, 20)}…
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
