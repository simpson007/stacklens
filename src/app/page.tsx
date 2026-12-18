import Link from "next/link";
import { patterns, paths } from "@/content/load";
import { STAGE_META } from "@/content/schema";
import { MainLadderProgress } from "@/components/MainLadderProgress";
import {
  ArrowRight,
  BookMarked,
  Bot,
  ShieldCheck,
  Swords,
  Sparkles,
} from "lucide-react";

const CIRCLE_NUM =
  /^[①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳]\s*/;

export default function HomePage() {
  const mainPath = paths.find((p) => p.id === "main-ladder") ?? paths[0];
  const mainIds = mainPath.pattern_ids;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <section className="mb-10 max-w-3xl">
        <p className="mb-3 text-sm font-medium text-emerald-400">
          跨语言代码阅读与对照训练
        </p>
        <h1 className="mb-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          快速读懂陌生技术栈的
          <span className="bg-gradient-to-r from-emerald-400 to-sky-400 bg-clip-text text-transparent">
            核心模式
          </span>
        </h1>
        <p className="mb-6 text-lg leading-relaxed text-zinc-400">
          将 {mainIds.length} 个高频工程模式按难度编排（基础 → 进阶 → 工程实践 → 综合审查），
          用 TypeScript / Vue / React / Go / Python / Java 横向对照，并附官方技术文档引用。
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/paths/${mainPath.id}`}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-500"
          >
            按主线路线开始
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/challenge"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-orange-900/20 hover:brightness-110"
          >
            <Swords className="h-4 w-4" />
            进入分级测验
          </Link>
          <Link
            href="/settings"
            className="inline-flex items-center gap-2 rounded-lg border border-violet-800/60 px-4 py-2.5 text-sm font-medium text-violet-200 hover:bg-violet-950/40"
          >
            <Bot className="h-4 w-4" />
            配置自备模型（BYOK）
          </Link>
        </div>
      </section>

      <MainLadderProgress patternIds={mainIds} total={mainIds.length} />

      <section className="mb-12">
        <h2 className="mb-4 text-lg font-semibold">主线难度阶梯</h2>
        <ol className="grid gap-3 sm:grid-cols-5">
          {patterns.map((p) => {
            const stage = STAGE_META[p.stage];
            return (
              <li key={p.id}>
                <Link
                  href={`/patterns/${p.id}`}
                  className="flex h-full flex-col rounded-xl border border-zinc-800 bg-zinc-900/40 p-3 transition hover:border-zinc-600"
                >
                  <span
                    className="mb-1 text-[10px] font-medium"
                    style={{ color: stage.color }}
                  >
                    {stage.label.replace("第 ", "").replace(" · ", " ")}
                  </span>
                  <span className="text-xs font-mono text-zinc-500">
                    #{p.order}
                  </span>
                  <span className="mt-1 text-sm font-medium leading-snug text-zinc-100">
                    {p.title.replace(CIRCLE_NUM, "")}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="mb-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: BookMarked,
            title: "循序渐进",
            body: "15 个核心模式按前置依赖排序，支持逐课串联阅读。",
            color: "text-sky-400",
          },
          {
            icon: Swords,
            title: "分级测验",
            body: "涵盖语法基础、错误处理、异步并发与综合审查，并支持错题回顾。",
            color: "text-amber-400",
          },
          {
            icon: ShieldCheck,
            title: "官方文档校验",
            body: "每条结论均关联语言或框架官方文档 URL，拒绝拍脑袋总结。",
            color: "text-emerald-400",
          },
          {
            icon: Bot,
            title: "上下文问答",
            body: "支持自带 API Key 接入兼容模型，仅围绕当前课程代码作答。",
            color: "text-violet-400",
          },
        ].map(({ icon: Icon, title, body, color }) => (
          <div
            key={title}
            className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5"
          >
            <Icon className={`mb-3 h-5 w-5 ${color}`} />
            <h2 className="mb-1 font-semibold text-zinc-100">{title}</h2>
            <p className="text-sm leading-relaxed text-zinc-500">{body}</p>
          </div>
        ))}
      </section>

      <section className="mb-12 rounded-2xl border border-amber-900/30 bg-gradient-to-r from-amber-950/40 to-zinc-900/40 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <p className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-amber-400">
            <Sparkles className="h-3.5 w-3.5" />
            学练结合
          </p>
          <h2 className="text-lg font-semibold text-zinc-50">
            系统阅读走学习路线，检验掌握度直接做分级测验。
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            测验难度与课程阶梯对齐，答错的题目会自动归档至错题本。
          </p>
        </div>
        <Link
          href="/challenge"
          className="mt-4 inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400 sm:mt-0"
        >
          进入测验中心
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <section className="mb-12">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-lg font-semibold">学习路线</h2>
          <Link href="/paths" className="text-sm text-emerald-400 hover:underline">
            全部
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {paths.map((p) => (
            <Link
              key={p.id}
              href={`/paths/${p.id}`}
              className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4 transition hover:border-zinc-600"
            >
              <h3 className="mb-1 font-medium text-zinc-100">{p.title}</h3>
              <p className="mb-3 line-clamp-2 text-xs text-zinc-500">
                {p.description}
              </p>
              <p className="text-xs text-zinc-600">
                大约 {p.estimated_hours} 小时 · {p.pattern_ids.length} 课
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
