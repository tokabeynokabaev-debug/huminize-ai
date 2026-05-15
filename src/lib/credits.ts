export const DAILY_LIMIT = 3;
const KEY = "uah_credits_v1";

type State = { date: string; used: number };

const today = () => new Date().toISOString().slice(0, 10);

export function readCredits(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      if (s.date === today()) return s;
    }
  } catch {}
  const fresh = { date: today(), used: 0 };
  localStorage.setItem(KEY, JSON.stringify(fresh));
  return fresh;
}

export function remaining(): number {
  const s = readCredits();
  return Math.max(0, DAILY_LIMIT - s.used);
}

export function consume(): number {
  const s = readCredits();
  const next = { date: s.date, used: Math.min(DAILY_LIMIT, s.used + 1) };
  localStorage.setItem(KEY, JSON.stringify(next));
  return Math.max(0, DAILY_LIMIT - next.used);
}
