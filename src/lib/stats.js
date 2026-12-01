import { streakOf } from './dates';

export const minutesOn = (sessions, day) =>
  sessions.filter((s) => s.day === day).reduce((a, s) => a + s.minutes, 0);

export const totalMinutes = (sessions) => sessions.reduce((a, s) => a + s.minutes, 0);

export const points = (tasks, habits, sessions) =>
  tasks.filter((t) => t.done).length * 10 +
  habits.reduce((a, h) => a + h.days.length, 0) * 5 +
  Math.floor(totalMinutes(sessions) / 5);

// Racha global: días seguidos con al menos un hábito marcado
export const activeStreak = (habits) =>
  streakOf([...new Set(habits.flatMap((h) => h.days))]);
