import challengesJson from "./challenges/index.json";
import questionsJson from "./challenges/questions.json";
import { seededShuffle, todayKey } from "@/lib/game";

export type ChallengeQuestion = {
  id: string;
  type: "single";
  prompt: string;
  code?: string;
  language?: string;
  options: { id: string; text: string }[];
  answerId: string;
  explain: string;
  hint: string;
  /** 1 最易 → 4 最难 */
  difficulty: number;
  /** 绑定的模式课 id；速刷优先从此池选题 */
  patternIds?: string[];
};

export type ChallengeMeta = {
  id: string;
  title: string;
  blurb: string;
  difficulty: number;
  timeLimitSec: number;
  lives: number;
  unlockXp: number;
  tags: string[];
  questionIds: string[];
  xpMultiplier?: number;
  markDaily?: boolean;
  kind?: "standard" | "daily" | "revenge" | "drill";
};

export const challengeList = challengesJson as ChallengeMeta[];
export const allQuestions = questionsJson as ChallengeQuestion[];
export const questionById: Record<string, ChallengeQuestion> = Object.fromEntries(
  allQuestions.map((q) => [q.id, q]),
);

export function getChallenge(id: string) {
  return challengeList.find((c) => c.id === id);
}

export function getChallengeQuestions(id: string): ChallengeQuestion[] {
  const c = getChallenge(id);
  if (!c) return [];
  // 关卡内保持配置顺序（已按易→难排）
  return c.questionIds.map((qid) => questionById[qid]).filter(Boolean);
}

export function difficultyLabel(d: number) {
  return ["", "入门", "进阶", "上阵", "Boss"][d] ?? `Lv.${d}`;
}

/**
 * 每日挑战：由易到难抽 5 题
 * 结构：2 道 d1/d2 热身 + 2 道 d2/d3 + 1 道偏难收尾
 */
export function buildDailyChallenge(): {
  meta: ChallengeMeta;
  questions: ChallengeQuestion[];
} {
  const day = todayKey();
  const easy = seededShuffle(
    allQuestions.filter((q) => q.difficulty <= 2),
    `daily-easy-${day}`,
  );
  const mid = seededShuffle(
    allQuestions.filter((q) => q.difficulty === 3),
    `daily-mid-${day}`,
  );
  const hard = seededShuffle(
    allQuestions.filter((q) => q.difficulty >= 4),
    `daily-hard-${day}`,
  );

  const picked: ChallengeQuestion[] = [];
  const take = (pool: ChallengeQuestion[], n: number) => {
    for (const q of pool) {
      if (picked.length >= 5) break;
      if (picked.some((p) => p.id === q.id)) continue;
      if (n <= 0) break;
      picked.push(q);
      n -= 1;
    }
  };
  take(easy, 2);
  take(mid, 2);
  take(hard, 1);
  // 不够则从全库按难度补
  if (picked.length < 5) {
    take(
      seededShuffle(
        [...allQuestions].sort((a, b) => a.difficulty - b.difficulty),
        `daily-fill-${day}`,
      ),
      5 - picked.length,
    );
  }

  // 最终再按难度排一次，保证答题体验「越往后越难」
  const questions = [...picked].sort(
    (a, b) => a.difficulty - b.difficulty || a.id.localeCompare(b.id),
  );

  return {
    meta: {
      id: `daily-${day}`,
      title: `每日挑战 · ${day.slice(5)}`,
      blurb: "5 题：前易后难。打完开打卡宝箱，经验 ×1.5。",
      difficulty: 2,
      timeLimitSec: 150,
      lives: 3,
      unlockXp: 0,
      tags: ["每日", "由易到难", "×1.5 经验"],
      questionIds: questions.map((q) => q.id),
      xpMultiplier: 1.5,
      markDaily: true,
      kind: "daily",
    },
    questions,
  };
}

export function buildRevengeChallenge(wrongIds: string[]): {
  meta: ChallengeMeta;
  questions: ChallengeQuestion[];
} | null {
  const ids = wrongIds.filter((id) => questionById[id]);
  if (ids.length < 1) return null;
  const questions = ids
    .map((id) => questionById[id])
    .sort((a, b) => a.difficulty - b.difficulty)
    .slice(0, 6);
  return {
    meta: {
      id: `revenge-${todayKey()}`,
      title: "错题复仇",
      blurb: `从易到难复习你错过的 ${questions.length} 题。答对移出错题本。经验 ×1.3。`,
      difficulty: Math.max(...questions.map((q) => q.difficulty)),
      timeLimitSec: 30 * questions.length + 30,
      lives: 2,
      unlockXp: 0,
      tags: ["复仇", "错题本"],
      questionIds: questions.map((q) => q.id),
      xpMultiplier: 1.3,
      kind: "revenge",
    },
    questions,
  };
}

/** 模式课速刷：优先 patternIds 绑定题，不足再按难度补；题序由易到难 */
export function buildDrillChallenge(
  patternId: string,
  patternTitle: string,
  patternOrder = 1,
): { meta: ChallengeMeta; questions: ChallengeQuestion[] } {
  const preferMax =
    patternOrder <= 2 ? 2 : patternOrder <= 5 ? 3 : patternOrder <= 10 ? 4 : 4;
  const preferMin = patternOrder <= 2 ? 1 : patternOrder <= 7 ? 2 : 3;

  const bound = allQuestions.filter((q) =>
    (q.patternIds ?? []).includes(patternId),
  );
  const boundSorted = [...bound].sort(
    (a, b) => a.difficulty - b.difficulty || a.id.localeCompare(b.id),
  );

  const picked: ChallengeQuestion[] = [];
  const take = (pool: ChallengeQuestion[], n: number) => {
    for (const q of pool) {
      if (picked.length >= n) break;
      if (picked.some((p) => p.id === q.id)) continue;
      picked.push(q);
    }
  };

  // 先用绑定题（打乱后仍按难度排，保证贴课）
  take(seededShuffle(boundSorted, `drill-bound-${patternId}`), 5);

  if (picked.length < 5) {
    const fill = allQuestions
      .filter(
        (q) =>
          q.difficulty >= preferMin &&
          q.difficulty <= preferMax &&
          !picked.some((p) => p.id === q.id),
      )
      .sort((a, b) => a.difficulty - b.difficulty);
    take(seededShuffle(fill, `drill-fill-${patternId}`), 5);
  }
  if (picked.length < 5) {
    const any = allQuestions
      .filter((q) => !picked.some((p) => p.id === q.id))
      .sort((a, b) => a.difficulty - b.difficulty);
    take(seededShuffle(any, `drill-any-${patternId}`), 5);
  }

  const questions = [...picked]
    .slice(0, 5)
    .sort((a, b) => a.difficulty - b.difficulty || a.id.localeCompare(b.id));

  const boundCount = questions.filter((q) =>
    (q.patternIds ?? []).includes(patternId),
  ).length;

  return {
    meta: {
      id: `drill-${patternId}`,
      title: `速刷 · ${patternTitle}`,
      blurb:
        boundCount > 0
          ? `本课绑定 ${boundCount}/${questions.length} 题，由易到难。`
          : `本课暂无专属题，按难度补题，由易到难。`,
      difficulty: Math.max(...questions.map((q) => q.difficulty), preferMax),
      timeLimitSec: 120,
      lives: 3,
      unlockXp: 0,
      tags: ["速刷", patternId],
      questionIds: questions.map((q) => q.id),
      xpMultiplier: 1.2,
      kind: "drill",
    },
    questions,
  };
}
