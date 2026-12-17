"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { buildDrillChallenge } from "@/content/challenges";
import { ChallengeRunner } from "@/components/ChallengeRunner";
import { patterns } from "@/content/load";

export default function DrillPage() {
  const params = useParams();
  const patternId = String(params.patternId ?? "");
  const pattern = patterns.find((p) => p.id === patternId);
  const title = pattern?.title ?? patternId;
  const order = pattern?.order ?? 1;

  const pack = useMemo(
    () => buildDrillChallenge(patternId, title, order),
    [patternId, title, order],
  );

  return <ChallengeRunner challenge={pack.meta} questions={pack.questions} />;
}
