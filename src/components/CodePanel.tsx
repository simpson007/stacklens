"use client";

import { useEffect, useState } from "react";
import { LANGUAGE_META, type Language, type Pattern } from "@/content/schema";
import { highlightCode } from "@/lib/highlight";
import { cn } from "@/lib/cn";

export function CodePanel({
  pattern,
  onSelectLanguage,
}: {
  pattern: Pattern;
  onSelectLanguage?: (lang: Language) => void;
}) {
  const langs = pattern.languages;
  const [lang, setLang] = useState<Language>(langs[0]);
  const [html, setHtml] = useState<string>("");
  const [showAnnotations, setShowAnnotations] = useState(false);
  const [scanStep, setScanStep] = useState(0);

  useEffect(() => {
    if (!langs.includes(lang)) setLang(langs[0]);
  }, [langs, lang]);

  useEffect(() => {
    let cancelled = false;
    const code = pattern.snippets[lang] ?? "";
    highlightCode(code, lang).then((h) => {
      if (!cancelled) setHtml(h);
    });
    onSelectLanguage?.(lang);
    return () => {
      cancelled = true;
    };
  }, [lang, pattern, onSelectLanguage]);

  const annotations = pattern.annotations?.[lang] ?? [];
  const snippet = pattern.snippets[lang] ?? "";
  const lines = snippet.split("\n");

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
      <div className="flex flex-wrap items-center gap-1 border-b border-zinc-800 p-2">
        {langs.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLang(l)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition",
              lang === l
                ? "bg-zinc-100 text-zinc-900"
                : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200",
            )}
            style={
              lang === l
                ? { boxShadow: `inset 0 -2px 0 ${LANGUAGE_META[l].color}` }
                : undefined
            }
          >
            {LANGUAGE_META[l].label}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-zinc-400">
            <input
              type="checkbox"
              checked={showAnnotations}
              onChange={(e) => setShowAnnotations(e.target.checked)}
              className="rounded border-zinc-600"
            />
            显示行注（建议先自己看）
          </label>
        </div>
      </div>

      <div className="border-b border-zinc-800 bg-zinc-900/50 px-3 py-2">
        <div className="mb-1 flex items-center justify-between text-xs text-zinc-500">
          <span>眼睛往哪看（扫读步骤）</span>
          <span>
            {scanStep + 1}/{pattern.scan_order.length}
          </span>
        </div>
        <p className="text-sm text-amber-200/90">{pattern.scan_order[scanStep]}</p>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            className="rounded border border-zinc-700 px-2 py-0.5 text-xs text-zinc-300 hover:bg-zinc-800"
            onClick={() => setScanStep((s) => Math.max(0, s - 1))}
          >
            上一步
          </button>
          <button
            type="button"
            className="rounded border border-zinc-700 px-2 py-0.5 text-xs text-zinc-300 hover:bg-zinc-800"
            onClick={() =>
              setScanStep((s) =>
                Math.min(pattern.scan_order.length - 1, s + 1),
              )
            }
          >
            下一步
          </button>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[1fr_220px]">
        <div
          className="code-block max-h-[480px] overflow-auto p-3 text-sm leading-relaxed [&_pre]:m-0 [&_pre]:bg-transparent! [&_code]:font-mono"
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {showAnnotations && (
          <aside className="max-h-[480px] overflow-auto border-t border-zinc-800 p-3 lg:border-t-0 lg:border-l">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              行注 · {LANGUAGE_META[lang].label}
            </h3>
            {annotations.length === 0 ? (
              <p className="text-xs text-zinc-600">这门语言这课还没写行注</p>
            ) : (
              <ul className="space-y-2">
                {annotations.map((a) => (
                  <li key={`${a.line}-${a.note}`} className="text-xs">
                    <span className="font-mono text-sky-400">L{a.line}</span>
                    <span className="text-zinc-500">
                      {" "}
                      {lines[a.line - 1]?.trim().slice(0, 40) ?? ""}
                    </span>
                    <p className="mt-0.5 text-zinc-300">{a.note}</p>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
