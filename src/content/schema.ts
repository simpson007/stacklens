import { z } from "zod";

/** Domains allowed as official documentation sources. */
export const OFFICIAL_HOST_ALLOWLIST = [
  "vuejs.org",
  "cn.vuejs.org",
  "react.dev",
  "www.typescriptlang.org",
  "typescriptlang.org",
  "go.dev",
  "pkg.go.dev",
  "docs.python.org",
  "docs.oracle.com",
  "openjdk.org",
  "docs.oracle.com",
] as const;

export const LanguageSchema = z.enum([
  "typescript",
  "vue",
  "react",
  "go",
  "python",
  "java",
]);

export type Language = z.infer<typeof LanguageSchema>;

export const AuthoritySchema = z.object({
  source: z.literal("official"),
  title: z.string().min(1),
  url: z.string().url(),
  retrieved_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  quote_or_claim: z.string().min(1),
});

export const ClaimSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  authority_refs: z.array(z.number().int().nonnegative()).min(1),
});

export const AnnotationSchema = z.object({
  line: z.number().int().positive(),
  note: z.string().min(1),
});

export const QuizOptionSchema = z.object({
  id: z.string(),
  text: z.string(),
});

export const SingleChoiceQuizSchema = z.object({
  type: z.literal("single_choice"),
  id: z.string(),
  prompt: z.string(),
  options: z.array(QuizOptionSchema).min(2),
  answer_id: z.string(),
  explanation: z.string(),
  claim_ids: z.array(z.string()).optional(),
});

export const ClickLineQuizSchema = z.object({
  type: z.literal("click_line"),
  id: z.string(),
  prompt: z.string(),
  language: LanguageSchema,
  answer_lines: z.array(z.number().int().positive()).min(1),
  explanation: z.string(),
  claim_ids: z.array(z.string()).optional(),
});

export const IntentQuizSchema = z.object({
  type: z.literal("intent"),
  id: z.string(),
  prompt: z.string(),
  reference_answer: z.string(),
  keywords: z.array(z.string()).min(1),
  explanation: z.string(),
});

export const QuizSchema = z.discriminatedUnion("type", [
  SingleChoiceQuizSchema,
  ClickLineQuizSchema,
  IntentQuizSchema,
]);

/** 学习阶段：由易到难 */
export const StageSchema = z.enum([
  "foundation",
  "bridge",
  "application",
  "synthesis",
]);

export type Stage = z.infer<typeof StageSchema>;

export const STAGE_META: Record<
  Stage,
  { label: string; blurb: string; order: number; color: string }
> = {
  foundation: {
    label: "第 1 阶 · 基础",
    blurb: "先掌握函数入口、组件状态与基本控制流，建立跨语言阅读基准。",
    order: 1,
    color: "#34d399",
  },
  bridge: {
    label: "第 2 阶 · 进阶",
    blurb: "聚焦错误处理、空值收窄与模块化组织，理解不同语言的表达差异。",
    order: 2,
    color: "#38bdf8",
  },
  application: {
    label: "第 3 阶 · 工程实践",
    blurb: "覆盖异步请求、HTTP 接口、中间件、并发与配置管理等真实业务场景。",
    order: 3,
    color: "#a78bfa",
  },
  synthesis: {
    label: "第 4 阶 · 综合审查",
    blurb: "结合测试、日志与代码审查习惯，系统化核查复杂逻辑与生成代码。",
    order: 4,
    color: "#fbbf24",
  },
};

export const PatternSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    summary: z.string().min(1),
    /** 全局主线序号，越小越先学 */
    order: z.number().int().positive(),
    /** 认知阶段 */
    stage: StageSchema,
    level: z.enum(["L1", "L2", "L3", "L4"]),
    tags: z.array(z.string()),
    status: z.enum(["verified", "needs_review", "draft"]),
    languages: z.array(LanguageSchema).min(1),
    doc_versions: z.record(z.string(), z.string()),
    prerequisites: z.array(z.string()).optional(),
    scan_order: z.array(z.string()).min(1),
    intent: z.string().min(1),
    authorities: z.array(AuthoritySchema).min(1),
    claims: z.array(ClaimSchema).min(1),
    snippets: z
      .object({
        typescript: z.string().min(1).optional(),
        vue: z.string().min(1).optional(),
        react: z.string().min(1).optional(),
        go: z.string().min(1).optional(),
        python: z.string().min(1).optional(),
        java: z.string().min(1).optional(),
      })
      .partial(),
    annotations: z
      .object({
        typescript: z.array(AnnotationSchema).optional(),
        vue: z.array(AnnotationSchema).optional(),
        react: z.array(AnnotationSchema).optional(),
        go: z.array(AnnotationSchema).optional(),
        python: z.array(AnnotationSchema).optional(),
        java: z.array(AnnotationSchema).optional(),
      })
      .partial()
      .optional(),
    quizzes: z.array(QuizSchema).min(1),
    risk_notes: z.array(z.string()).optional(),
  })
  .superRefine((data, ctx) => {
    data.authorities.forEach((a, i) => {
      try {
        const host = new URL(a.url).hostname.replace(/^www\./, "");
        const allowed = OFFICIAL_HOST_ALLOWLIST.some(
          (h) => host === h || host.endsWith(`.${h}`),
        );
        if (!allowed) {
          ctx.addIssue({
            code: "custom",
            message: `Authority URL host not in allowlist: ${host}`,
            path: ["authorities", i, "url"],
          });
        }
      } catch {
        ctx.addIssue({
          code: "custom",
          message: "Invalid authority URL",
          path: ["authorities", i, "url"],
        });
      }
    });

    data.claims.forEach((c, i) => {
      for (const ref of c.authority_refs) {
        if (ref >= data.authorities.length) {
          ctx.addIssue({
            code: "custom",
            message: `claim ${c.id} authority_refs out of range: ${ref}`,
            path: ["claims", i, "authority_refs"],
          });
        }
      }
    });

    for (const lang of data.languages) {
      if (!data.snippets[lang]) {
        ctx.addIssue({
          code: "custom",
          message: `Missing snippet for language: ${lang}`,
          path: ["snippets", lang],
        });
      }
    }
  });

export type Pattern = z.infer<typeof PatternSchema>;
export type Authority = z.infer<typeof AuthoritySchema>;
export type Claim = z.infer<typeof ClaimSchema>;
export type Quiz = z.infer<typeof QuizSchema>;

export const PathSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  audience: z.string(),
  estimated_hours: z.number(),
  pattern_ids: z.array(z.string()).min(1),
});

export type LearningPath = z.infer<typeof PathSchema>;

export const LANGUAGE_META: Record<
  Language,
  { label: string; shiki: string; color: string }
> = {
  typescript: { label: "TypeScript", shiki: "typescript", color: "#3178c6" },
  vue: { label: "Vue", shiki: "vue", color: "#42b883" },
  react: { label: "React", shiki: "tsx", color: "#61dafb" },
  go: { label: "Go", shiki: "go", color: "#00add8" },
  python: { label: "Python", shiki: "python", color: "#3776ab" },
  java: { label: "Java", shiki: "java", color: "#ed8b00" },
};
