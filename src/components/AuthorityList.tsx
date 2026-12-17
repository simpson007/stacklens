import { ExternalLink, ShieldCheck } from "lucide-react";
import type { Authority } from "@/content/schema";

export function AuthorityList({
  authorities,
  versions,
}: {
  authorities: Authority[];
  versions?: Record<string, string>;
}) {
  return (
    <section className="rounded-xl border border-emerald-900/50 bg-emerald-950/20 p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-emerald-400" />
        <h2 className="text-sm font-semibold text-emerald-300">
          这些说法有官方出处
        </h2>
        {versions && (
          <span className="text-xs text-zinc-500">
            对照版本：
            {Object.entries(versions)
              .map(([k, v]) => `${k} ${v}`)
              .join(" · ")}
          </span>
        )}
      </div>
      <ul className="space-y-3">
        {authorities.map((a, i) => (
          <li key={i} className="text-sm">
            <a
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-start gap-1.5 font-medium text-emerald-400 hover:underline"
            >
              <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {a.title}
            </a>
            <p className="mt-1 pl-5 text-zinc-400">{a.quote_or_claim}</p>
            <p className="mt-0.5 pl-5 text-xs text-zinc-600">
              我们核对过的日期：{a.retrieved_at}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-zinc-500">
        记不住细节没关系，点开绿链回官方看一眼就行。AI 说的如果和这里打架，听官方的。
      </p>
    </section>
  );
}
