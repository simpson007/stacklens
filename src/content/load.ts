import {
  PatternSchema,
  PathSchema,
  STAGE_META,
  type LearningPath,
  type Pattern,
  type Stage,
} from "./schema";

import functionsBasics from "./patterns/functions-basics.json";
import componentPropsState from "./patterns/component-props-state.json";
import errorChannels from "./patterns/error-channels.json";
import asyncFetchError from "./patterns/async-fetch-error.json";
import httpHandler from "./patterns/http-handler.json";
import typesNull from "./patterns/types-null.json";
import modulesImports from "./patterns/modules-imports.json";
import collectionsIterate from "./patterns/collections-iterate.json";
import middlewarePipeline from "./patterns/middleware-pipeline.json";
import readAiCode from "./patterns/read-ai-code.json";
import concurrencyBasics from "./patterns/concurrency-basics.json";
import formsInput from "./patterns/forms-input.json";
import configEnv from "./patterns/config-env.json";
import testsReading from "./patterns/tests-reading.json";
import loggingObservability from "./patterns/logging-observability.json";
import pathsJson from "./paths/index.json";

const rawPatterns = [
  functionsBasics,
  componentPropsState,
  errorChannels,
  asyncFetchError,
  httpHandler,
  typesNull,
  modulesImports,
  collectionsIterate,
  middlewarePipeline,
  readAiCode,
  concurrencyBasics,
  formsInput,
  configEnv,
  testsReading,
  loggingObservability,
];

function parsePattern(raw: unknown): Pattern {
  const result = PatternSchema.safeParse(raw);
  if (!result.success) {
    const id =
      typeof raw === "object" && raw && "id" in raw
        ? String((raw as { id: unknown }).id)
        : "unknown";
    throw new Error(
      `Invalid pattern "${id}": ${JSON.stringify(result.error.issues, null, 2)}`,
    );
  }
  return result.data;
}

export const patterns: Pattern[] = rawPatterns
  .map(parsePattern)
  .sort((a, b) => a.order - b.order);

export const patternsById: Record<string, Pattern> = Object.fromEntries(
  patterns.map((p) => [p.id, p]),
);

export function patternsByStage(): { stage: Stage; items: Pattern[] }[] {
  const stages = (Object.keys(STAGE_META) as Stage[]).sort(
    (a, b) => STAGE_META[a].order - STAGE_META[b].order,
  );
  return stages
    .map((stage) => ({
      stage,
      items: patterns.filter((p) => p.stage === stage),
    }))
    .filter((g) => g.items.length > 0);
}

export const paths: LearningPath[] = pathsJson.map((p) => {
  const result = PathSchema.safeParse(p);
  if (!result.success) {
    throw new Error(`Invalid path: ${JSON.stringify(result.error.issues)}`);
  }
  for (const id of result.data.pattern_ids) {
    if (!patternsById[id]) {
      throw new Error(`Path ${result.data.id} references missing pattern ${id}`);
    }
  }
  return result.data;
});

export function getPattern(id: string): Pattern | undefined {
  return patternsById[id];
}

export function getPath(id: string): LearningPath | undefined {
  return paths.find((p) => p.id === id);
}

export function getPatternsForPath(pathId: string): Pattern[] {
  const path = getPath(pathId);
  if (!path) return [];
  return path.pattern_ids.map((id) => patternsById[id]).filter(Boolean);
}

export function getPatternNeighbors(id: string) {
  const idx = patterns.findIndex((p) => p.id === id);
  if (idx < 0) return { prev: undefined, next: undefined, index: -1 };
  return {
    prev: patterns[idx - 1],
    next: patterns[idx + 1],
    index: idx,
  };
}
