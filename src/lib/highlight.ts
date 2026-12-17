import { codeToHtml } from "shiki";
import { LANGUAGE_META, type Language } from "@/content/schema";

export async function highlightCode(code: string, language: Language) {
  const lang = LANGUAGE_META[language].shiki;
  return codeToHtml(code, {
    lang,
    theme: "github-dark-default",
  });
}
