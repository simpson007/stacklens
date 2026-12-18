# StackLens

[简体中文](./README.md) | **English** | [Live Demo](https://stacklens.justvibe.cloud/)

A multi-stack **code-reading trainer** built for the AI era: before aiming for deep mastery in every language, build fast cross-language reading comprehension grounded in official documentation.

- **Citation-Checked Content**: Every conceptual claim binds to official documentation URLs verified against a strict domain allowlist via Zod.
- **Side-by-Side Multi-Language Comparison**: Compares equivalent engineering patterns across TypeScript, Vue, React, Go, Python, and Java.
- **Guided Scan Order + Micro-Drills**: Structured learning paths (`/paths`), pattern library (`/patterns`), daily challenges, and mistake-review drills (`/challenge`).
- **BYOK AI Tutor**: Context is strictly scoped to the active lesson's verified claims and official citations; supports any OpenAI-compatible Base URL / API Key / Model in `/settings`.

---

## Architecture

```mermaid
flowchart LR
  Content["src/content/patterns/*.json<br/>14 Multi-Stack Pattern Cards"] --> Validator["Zod Schema + Domain Allowlist<br/>npm run validate:content"]
  Validator --> SSG["Next.js 16 App Router (SSG)<br/>/paths · /patterns · /challenge"]
  SSG --> Shiki["Shiki Syntax Highlighting + Quizzes"]
  SSG --> Tutor["/api/ai/chat (BYOK)<br/>Claim-Scoped AI Tutor"]
  SSG --> Progress["localStorage<br/>XP / Streaks / Mistake Review"]
```

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack, SSG), React, TypeScript
- **Styling & Rendering**: Tailwind CSS 4, Shiki syntax highlighting
- **Validation & Data**: Zod schema + domain allowlist checker (`scripts/validate-content.mjs`), `localStorage` progress tracking

---

## Quick Start

```bash
npm install
npm run validate:content   # Validate all 14 pattern cards & citation URLs
npm run dev                # Start at http://localhost:3000
npm run build              # Validate content + production build
```

---

## Content Schema Convention

Pattern cards live in `src/content/patterns/*.json` and must include:
- `authorities[]`: Official documentation URLs matching the host allowlist
- `claims[]`: Verifiable technical facts referencing `authority_refs`
- `snippets`: Code implementations covering every declared language
- `quizzes`: At least one comprehension check

---

## License

MIT
