import { notFound } from "next/navigation";
import {
  getPattern,
  getPatternNeighbors,
  patterns,
} from "@/content/load";
import { PatternClient } from "@/components/PatternClient";

export function generateStaticParams() {
  return patterns.map((p) => ({ id: p.id }));
}

export default async function PatternPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pattern = getPattern(id);
  if (!pattern) notFound();
  const { prev, next, index } = getPatternNeighbors(id);

  return (
    <PatternClient
      pattern={pattern}
      prev={prev}
      next={next}
      index={index}
      total={patterns.length}
    />
  );
}
