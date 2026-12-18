# StackLens

**简体中文** | [English](./README.en.md) | [在线演示](https://stacklens.justvibe.cloud/)

> A multi-stack code-reading trainer for the AI era built with Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Zod citation validation, Shiki syntax highlighting, and a BYOK AI tutor locked to official documentation claims.

面向 AI 时代的多栈**代码认读**训练平台：不求一开始就全栈精通，先建立跨语言快速读懂陌生代码的能力。

- **官方为据**：每条 claim 绑定官方文档 URL（内置域名 allowlist 校验，杜绝编造概念）
- **多语言对照**：TypeScript / Vue / React / Go / Python / Java 并排模式对照
- **扫读顺序 + 闯关微练习**：学习路径（`/paths`）、模式库（`/patterns`）、每日挑战与错题复仇（`/challenge`）
- **AI 助教（BYOK）**：上下文严格锁定本课 claims 与官方文档引用，支持自定义 OpenAI 兼容接口

## 系统架构

```mermaid
flowchart LR
  Content["src/content/patterns/*.json<br/>14 组多栈代码模式卡片"] --> Validator["Zod Schema + Allowlist<br/>npm run validate:content"]
  Validator --> SSG["Next.js 16 App Router (SSG)<br/>/paths · /patterns · /challenge"]
  SSG --> Shiki["Shiki 多语言高亮 + 微练习"]
  SSG --> Tutor["/api/ai/chat (BYOK)<br/>锁定本课 Claims 的 AI 助教"]
  SSG --> Progress["localStorage<br/>XP / 闯关 / 错题复仇进度"]
```

## 快速开始

```bash
npm install
npm run validate:content   # 校验内容 citation
npm run dev                # http://localhost:3000
```

## 使用

1. 打开学习路径 `/paths` 或模式库 `/patterns`
2. 按扫读顺序阅读对照代码，完成微练习
3. （可选）在 `/settings` 填写兼容 OpenAI 的 Base URL / API Key / Model，在课页使用助教

## 内容约定

模式卡片位于 `src/content/patterns/*.json`，须包含：

- `authorities[]`：官方文档链接（host 在 allowlist 内）
- `claims[]`：可检验事实，每条 `authority_refs` 指向 authorities 下标
- `snippets`：覆盖 `languages` 中每种语言
- `quizzes`：至少一题

```bash
npm run validate:content
```

- Schema：`src/content/schema.ts`
- 加载：`src/content/load.ts`（Zod 解析，失败即抛错）

## 技术栈

- Next.js App Router + TypeScript + Tailwind CSS 4
- Zod 内容校验 · Shiki 高亮 · localStorage 进度

## 原则

> 以官方文档为课本，以模式对照为教学法，以 AI 为随身助教。
