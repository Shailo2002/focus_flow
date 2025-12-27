export interface Habit {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
}

export interface HabitRecord {
  id: string;
  habitId: string;
  date: string; // ISO Date String YYYY-MM-DD
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  targetDate: string; // ISO Date String YYYY-MM-DD
}

export interface FocusSession {
  id: string;
  habitId: string | null;
  focusMinutes: number;
  date: string; // ISO Timestamp
}

export interface GitHubData {
  date: string;
  count: number;
  level: number;
}
