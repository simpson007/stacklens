import Link from "next/link";
import { BookOpen, Settings, Layers, Route, Swords } from "lucide-react";
import { HeaderXp } from "@/components/HeaderXp";
import { SfxToggle } from "@/components/SfxToggle";

const links = [
  { href: "/patterns", label: "模式库", icon: Layers },
  { href: "/paths", label: "学习路线", icon: Route },
  { href: "/challenge", label: "闯关", icon: Swords },
  { href: "/settings", label: "AI 设置", icon: Settings },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 font-semibold tracking-tight"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
            <BookOpen className="h-4 w-4" />
          </span>
          <span className="truncate">
            StackLens
            <span className="ml-2 hidden text-xs font-normal text-zinc-500 md:inline">
              先读懂，再协作
            </span>
          </span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <HeaderXp />
          <SfxToggle />
          <nav className="flex items-center gap-0.5 sm:gap-1">
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-zinc-300 transition hover:bg-zinc-800 hover:text-white sm:px-2.5"
              >
                <Icon className="h-4 w-4 opacity-70" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
