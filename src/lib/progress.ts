export type ProgressState = {
  completedQuizzes: Record<string, string[]>; // patternId -> quizIds
  completedPatterns: string[];
  lastVisitedPatternId?: string;
};

const KEY = "stacklens-progress-v1";

const empty: ProgressState = {
  completedQuizzes: {},
  completedPatterns: [],
};

export function loadProgress(): ProgressState {
  if (typeof window === "undefined") return empty;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    return { ...empty, ...JSON.parse(raw) } as ProgressState;
  } catch {
    return empty;
  }
}

export function saveProgress(state: ProgressState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function markQuizComplete(patternId: string, quizId: string) {
  const state = loadProgress();
  const list = new Set(state.completedQuizzes[patternId] ?? []);
  list.add(quizId);
  state.completedQuizzes[patternId] = [...list];
  saveProgress(state);
  return state;
}

export function markPatternComplete(patternId: string) {
  const state = loadProgress();
  if (!state.completedPatterns.includes(patternId)) {
    state.completedPatterns.push(patternId);
  }
  saveProgress(state);
  return state;
}

export function setLastVisited(patternId: string) {
  const state = loadProgress();
  state.lastVisitedPatternId = patternId;
  saveProgress(state);
}
