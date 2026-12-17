"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_AI_SETTINGS,
  loadAiSettings,
  saveAiSettings,
  type AiSettings,
} from "@/lib/ai-settings";

export default function SettingsPage() {
  const [settings, setSettings] = useState<AiSettings>(DEFAULT_AI_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [testMsg, setTestMsg] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    setSettings(loadAiSettings());
  }, []);

  function persist() {
    saveAiSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function testConnection() {
    setTesting(true);
    setTestMsg(null);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseUrl: settings.baseUrl,
          apiKey: settings.apiKey,
          model: settings.model,
          system: "Reply with exactly: ok",
          user: "ping",
        }),
      });
      const data = (await res.json()) as { content?: string; error?: string };
      if (!res.ok || data.error) {
        setTestMsg(`失败：${data.error ?? res.status}`);
      } else {
        setTestMsg(`成功：${(data.content ?? "").slice(0, 80)}`);
      }
    } catch (e) {
      setTestMsg(e instanceof Error ? e.message : "错误");
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-semibold">AI 设置（BYOK）</h1>
      <p className="mb-6 text-sm text-zinc-500">
        Key 仅保存在浏览器 localStorage，经本站 API 路由转发到你配置的兼容
        OpenAI 的接口。不配置也可完成全部课程与练习。
      </p>

      <div className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <label className="block text-sm">
          <span className="mb-1 block text-zinc-400">Base URL</span>
          <input
            value={settings.baseUrl}
            onChange={(e) =>
              setSettings((s) => ({ ...s, baseUrl: e.target.value }))
            }
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-violet-700"
            placeholder="https://api.openai.com/v1"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-zinc-400">API Key</span>
          <input
            type="password"
            value={settings.apiKey}
            onChange={(e) =>
              setSettings((s) => ({ ...s, apiKey: e.target.value }))
            }
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-violet-700"
            placeholder="sk-..."
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-zinc-400">Model</span>
          <input
            value={settings.model}
            onChange={(e) =>
              setSettings((s) => ({ ...s, model: e.target.value }))
            }
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-violet-700"
            placeholder="gpt-4o-mini"
          />
        </label>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={persist}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
          >
            保存
          </button>
          <button
            type="button"
            disabled={testing || !settings.apiKey}
            onClick={testConnection}
            className="rounded-lg border border-zinc-600 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-800 disabled:opacity-40"
          >
            {testing ? "测试中…" : "测试连接"}
          </button>
          {saved && (
            <span className="self-center text-sm text-emerald-400">已保存</span>
          )}
        </div>
        {testMsg && (
          <p className="text-sm text-zinc-400 whitespace-pre-wrap">{testMsg}</p>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-zinc-800 p-4 text-xs leading-relaxed text-zinc-500">
        <p className="mb-2 font-medium text-zinc-400">隐私与原则</p>
        <ul className="list-inside list-disc space-y-1">
          <li>课程事实以官方文档为准；AI 仅作辅助解读。</li>
          <li>提问时会附带本课 claims 与示例代码，请勿粘贴敏感密钥进对话框。</li>
          <li>支持任何 OpenAI-compatible 网关（改 Base URL 即可）。</li>
        </ul>
      </div>
    </div>
  );
}
