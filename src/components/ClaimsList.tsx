import type { Claim, Authority } from "@/content/schema";

export function ClaimsList({
  claims,
  authorities,
}: {
  claims: Claim[];
  authorities: Authority[];
}) {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
      <h2 className="mb-1 text-sm font-semibold text-zinc-200">
        这一课只要记住这些
      </h2>
      <p className="mb-3 text-xs text-zinc-500">
        用人话写的「硬事实」。每条都能点回官方。
      </p>
      <ul className="space-y-2">
        {claims.map((c) => (
          <li
            key={c.id}
            className="rounded-lg border border-zinc-800/80 bg-zinc-950/50 px-3 py-2 text-sm"
          >
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs text-amber-300/90">
                {c.id}
              </code>
              {c.authority_refs.map((ref) => (
                <a
                  key={ref}
                  href={authorities[ref]?.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-emerald-500 hover:underline"
                  title={authorities[ref]?.title}
                >
                  官方出处 {ref + 1}
                </a>
              ))}
            </div>
            <p className="leading-relaxed text-zinc-300">{c.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
