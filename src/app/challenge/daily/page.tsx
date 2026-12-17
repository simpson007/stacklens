"use client";

import { useMemo } from "react";
import { buildDailyChallenge } from "@/content/challenges";
import { ChallengeRunner } from "@/components/ChallengeRunner";

export default function DailyChallengePage() {
  const { meta, questions } = useMemo(() => buildDailyChallenge(), []);
  return <ChallengeRunner challenge={meta} questions={questions} />;
}
