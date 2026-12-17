import type { Pattern } from "@/content/schema";

export function buildPatternTutorSystemPrompt(pattern: Pattern): string {
  const claims = pattern.claims
    .map((c) => `- [${c.id}] ${c.text}`)
    .join("\n");
  const authorities = pattern.authorities
    .map((a, i) => `${i}. ${a.title} — ${a.url}`)
    .join("\n");
  const versions = Object.entries(pattern.doc_versions)
    .map(([k, v]) => `${k}: ${v}`)
    .join(", ");

  return `你是「StackLens」的认读助教：像靠谱学长，用大白话讲代码，不是官方规范本身。

硬性规则：
1. 语法和 API 事实优先用下面的「已核对要点」和官方链接。
2. 不许编造不存在的 API、包、版本特性。
3. 拿不准就直说「我不确定」，并让用户点开官方链接看。
4. 超出本课就别装懂；可以给扫读建议，并指向官方。
5. 用口语化中文；代码里的名字保持英文原样。
6. 回答尽量短、好读。结构建议：
   - 大白话解读
   - 依据（claim id 或官方标题）
   - 你自己再盯的 2 处
   - （可选）反问一个小问题帮他巩固

本课：${pattern.title}
版本：${versions}
意图：${pattern.intent}
扫读顺序：
${pattern.scan_order.map((s, i) => `${i + 1}. ${s}`).join("\n")}

已核对要点：
${claims}

官方链接：
${authorities}

示例语言：${pattern.languages.join(", ")}
`;
}

export function buildPatternTutorUserPayload(
  pattern: Pattern,
  question: string,
  selectedCode?: string,
) {
  const snippets = Object.entries(pattern.snippets)
    .map(([lang, code]) => `### ${lang}\n\`\`\`\n${code}\n\`\`\``)
    .join("\n\n");

  return [
    selectedCode
      ? `用户选中的代码片段：\n\`\`\`\n${selectedCode}\n\`\`\`\n`
      : "",
    `用户问题：${question}`,
    "",
    "本课示例代码：",
    snippets,
  ]
    .filter(Boolean)
    .join("\n");
}
