"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { buildRevengeChallenge } from "@/content/challenges";
import { ChallengeRunner } from "@/components/ChallengeRunner";
import { loadGame } from "@/lib/game";
import type { ChallengeMeta, ChallengeQuestion } from "@/content/challenges";

export default function RevengePage() {
  const [pack, setPack] = useState<{
    meta: ChallengeMeta;
    questions: ChallengeQuestion[];
  } | null | "loading">("loading");

  useEffect(() => {
    const g = loadGame();
    setPack(buildRevengeChallenge(g.wrongIds));
  }, []);

  if (pack === "loading") {
    return (
      <p className="p-16 text-center text-sm text-zinc-500">正在翻错题本…</p>
    );
  }

  if (!pack) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="mb-2 text-xl font-semibold text-zinc-100">
          错题本是空的
        </h1>
        <p className="mb-6 text-sm text-zinc-500">
          完成任意测验后，答错的题目会自动归档到这里方便集中复习。
        </p>
        <Link
          href="/challenge"
          className="inline-block rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-zinc-950"
        >
          返回测验中心
        </Link>
      </div>
    );
  }

  return (
    <ChallengeRunner challenge={pack.meta} questions={pack.questions} />
  );
}
