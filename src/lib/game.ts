/** 闯关 / 成长 / 每日 / 错题 — 本地游戏化状态 */

export type GameState = {
  xp: number;
  streak: number;
  lastPlayDate: string | null;
  bestCombo: number;
  challengesCleared: string[];
  stars: Record<string, number>;
  totalCorrect: number;
  totalAnswered: number;
  /** 错题 id 列表（挑战题库 id） */
  wrongIds: string[];
  /** 每日挑战完成日期 YYYY-MM-DD */
  dailyDoneDate: string | null;
  /** 每日已领宝箱日期 */
  dailyChestDate: string | null;
  /** 连续领宝箱天数（用于展示） */
  chestStreak: number;
  /** 模式课速刷历史 patternId -> 最高分 */
  drillBest: Record<string, number>;
};

const KEY = "stacklens-game-v1";

export const emptyGame = (): GameState => ({
  xp: 0,
  streak: 0,
  lastPlayDate: null,
  bestCombo: 0,
  challengesCleared: [],
  stars: {},
  totalCorrect: 0,
  totalAnswered: 0,
  wrongIds: [],
  dailyDoneDate: null,
  dailyChestDate: null,
  chestStreak: 0,
  drillBest: {},
});

export function loadGame(): GameState {
  if (typeof window === "undefined") return emptyGame();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyGame();
    return { ...emptyGame(), ...JSON.parse(raw) } as GameState;
  } catch {
    return emptyGame();
  }
}

export function saveGame(state: GameState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function calcXp(opts: {
  correct: number;
  total: number;
  maxCombo: number;
  secondsLeftBonus: number;
  multiplier?: number;
}) {
  const base = opts.correct * 20;
  const comboBonus = Math.min(opts.maxCombo, 10) * 5;
  const perfect = opts.correct === opts.total && opts.total > 0 ? 40 : 0;
  const timeBonus = Math.min(30, Math.floor(opts.secondsLeftBonus / 5));
  const raw = base + comboBonus + perfect + timeBonus;
  return Math.round(raw * (opts.multiplier ?? 1));
}

export function starsFromScore(correct: number, total: number): 1 | 2 | 3 {
  if (total === 0) return 1;
  const r = correct / total;
  if (r >= 1) return 3;
  if (r >= 0.7) return 2;
  return 1;
}

export function levelFromXp(xp: number) {
  let level = 1;
  let need = 100;
  let remain = xp;
  while (remain >= need) {
    remain -= need;
    level += 1;
    need = 80 + level * 40;
  }
  return { level, xpIntoLevel: remain, xpForNext: need, title: levelTitle(level) };
}

function levelTitle(level: number) {
  if (level < 3) return "认读萌新";
  if (level < 5) return "扫读学徒";
  if (level < 8) return "跨栈猎手";
  if (level < 12) return "Bug 读心者";
  return "多栈老司机";
}

function bumpPlayStreak(g: GameState) {
  const today = todayKey();
  if (g.lastPlayDate === today) return;
  if (g.lastPlayDate === yesterdayKey()) g.streak += 1;
  else g.streak = 1;
  g.lastPlayDate = today;
}

export function recordWrong(questionIds: string[]) {
  if (!questionIds.length) return loadGame();
  const g = loadGame();
  const set = new Set(g.wrongIds);
  for (const id of questionIds) set.add(id);
  // 最多留 40 道，防止无限涨
  g.wrongIds = [...set].slice(-40);
  saveGame(g);
  return g;
}

export function clearWrong(questionIds: string[]) {
  const g = loadGame();
  const remove = new Set(questionIds);
  g.wrongIds = g.wrongIds.filter((id) => !remove.has(id));
  saveGame(g);
  return g;
}

export function applyChallengeResult(
  challengeId: string,
  opts: {
    correct: number;
    total: number;
    maxCombo: number;
    secondsLeft: number;
    wrongQuestionIds?: string[];
    correctQuestionIds?: string[];
    /** 每日挑战 / 复仇 / 速刷 等加成 */
    multiplier?: number;
    markDaily?: boolean;
  },
) {
  const g = loadGame();
  const xpGain = calcXp({
    correct: opts.correct,
    total: opts.total,
    maxCombo: opts.maxCombo,
    secondsLeftBonus: Math.max(0, opts.secondsLeft),
    multiplier: opts.multiplier,
  });
  const stars = starsFromScore(opts.correct, opts.total);
  const prevStars = g.stars[challengeId] ?? 0;

  g.xp += xpGain;
  g.totalCorrect += opts.correct;
  g.totalAnswered += opts.total;
  g.bestCombo = Math.max(g.bestCombo, opts.maxCombo);

  if (stars >= 1 && !g.challengesCleared.includes(challengeId)) {
    g.challengesCleared.push(challengeId);
  }
  // 动态关（daily/revenge/drill）也记星，便于展示
  if (stars > prevStars) g.stars[challengeId] = stars;

  if (opts.wrongQuestionIds?.length) {
    const set = new Set(g.wrongIds);
    opts.wrongQuestionIds.forEach((id) => set.add(id));
    g.wrongIds = [...set].slice(-40);
  }
  if (opts.correctQuestionIds?.length) {
    const ok = new Set(opts.correctQuestionIds);
    g.wrongIds = g.wrongIds.filter((id) => !ok.has(id));
  }

  bumpPlayStreak(g);

  if (opts.markDaily) {
    g.dailyDoneDate = todayKey();
  }

  saveGame(g);
  return { game: g, xpGain, stars };
}

/** 每日宝箱：完成每日挑战后可领，按连续天数加码 */
export function claimDailyChest(): {
  ok: boolean;
  xp: number;
  reason?: string;
  game: GameState;
} {
  const g = loadGame();
  const today = todayKey();
  if (g.dailyChestDate === today) {
    return { ok: false, xp: 0, reason: "今天的宝箱已经领过啦", game: g };
  }
  if (g.dailyDoneDate !== today) {
    return { ok: false, xp: 0, reason: "先打完今日挑战再开箱", game: g };
  }

  if (g.dailyChestDate === yesterdayKey()) g.chestStreak += 1;
  else g.chestStreak = 1;

  const xp = 30 + Math.min(g.chestStreak, 14) * 5 + (g.streak >= 3 ? 15 : 0);
  g.xp += xp;
  g.dailyChestDate = today;
  saveGame(g);
  return { ok: true, xp, game: g };
}

export function recordDrillBest(patternId: string, correct: number) {
  const g = loadGame();
  const prev = g.drillBest[patternId] ?? 0;
  if (correct > prev) g.drillBest[patternId] = correct;
  saveGame(g);
  return g;
}

/** 稳定伪随机：同一天同一 seed 题目顺序固定 */
export function seededShuffle<T>(arr: T[], seed: string): T[] {
  const a = [...arr];
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  for (let i = a.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const j = Math.abs(h) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
