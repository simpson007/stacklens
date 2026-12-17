"use client";

import Link from "next/link";
import { XpBar } from "@/components/XpBar";

export function HeaderXp() {
  return (
    <Link href="/challenge" className="hidden sm:block" title="去闯关涨经验">
      <XpBar compact />
    </Link>
  );
}
