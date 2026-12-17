import { notFound } from "next/navigation";
import {
  challengeList,
  getChallenge,
  getChallengeQuestions,
} from "@/content/challenges";
import { ChallengeRunner } from "@/components/ChallengeRunner";

export function generateStaticParams() {
  return challengeList.map((c) => ({ id: c.id }));
}

export default async function ChallengePlayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const challenge = getChallenge(id);
  if (!challenge) notFound();
  const questions = getChallengeQuestions(id);
  if (!questions.length) notFound();

  return <ChallengeRunner challenge={challenge} questions={questions} />;
}
