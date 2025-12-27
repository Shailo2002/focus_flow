import { useState, useEffect, useCallback } from 'react';
import * as db from './storage';
import { Habit, HabitRecord, Goal, FocusSession } from '../types';

export function useDashboardData() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [records, setRecords] = useState<HabitRecord[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey(k => k + 1), []);

  useEffect(() => {
    db.seedDatabase();
    Promise.all([
      db.getHabits(),
      db.getHabitRecords(),
      db.getGoals(),
      db.getFocusSessions()
    ]).then(([h, r, g, s]) => {
      setHabits(h);
      setRecords(r);
      setGoals(g);
      setSessions(s);
      setLoading(false);
    });
  }, [refreshKey]);

  return {
    habits,
    records,
    goals,
    sessions,
    loading,
    refresh,
    actions: {
      saveHabit: async (h: Habit) => { await db.saveHabit(h); refresh(); },
      deleteHabit: async (id: string) => { await db.deleteHabit(id); refresh(); },
      toggleHabit: async (id: string, date: string) => { await db.toggleHabitCompletion(id, date); refresh(); },
      saveGoal: async (g: Goal) => { await db.saveGoal(g); refresh(); },
      deleteGoal: async (id: string) => { await db.deleteGoal(id); refresh(); },
      saveSession: async (s: FocusSession) => { await db.saveFocusSession(s); refresh(); }
    }
  };
}
