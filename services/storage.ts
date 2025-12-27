import { Habit, HabitRecord, Goal, FocusSession } from '../types';

// Keys for LocalStorage
const KEYS = {
  HABITS: 'dashboard_habits',
  RECORDS: 'dashboard_habit_records',
  GOALS: 'dashboard_goals',
  SESSIONS: 'dashboard_focus_sessions',
};

// Helper to simulate network delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// --- Habits ---

export const getHabits = async (): Promise<Habit[]> => {
  await delay(50);
  const data = localStorage.getItem(KEYS.HABITS);
  return data ? JSON.parse(data) : [];
};

export const saveHabit = async (habit: Habit): Promise<Habit> => {
  await delay(50);
  const habits = await getHabits();
  const index = habits.findIndex((h) => h.id === habit.id);
  
  if (index >= 0) {
    habits[index] = habit;
  } else {
    habits.push(habit);
  }
  
  localStorage.setItem(KEYS.HABITS, JSON.stringify(habits));
  return habit;
};

export const deleteHabit = async (id: string): Promise<void> => {
  await delay(50);
  const habits = await getHabits();
  const filtered = habits.filter((h) => h.id !== id);
  localStorage.setItem(KEYS.HABITS, JSON.stringify(filtered));
  
  // Cascade delete records
  const records = await getHabitRecords();
  const filteredRecords = records.filter(r => r.habitId !== id);
  localStorage.setItem(KEYS.RECORDS, JSON.stringify(filteredRecords));
};

// --- Habit Records ---

export const getHabitRecords = async (): Promise<HabitRecord[]> => {
  await delay(50);
  const data = localStorage.getItem(KEYS.RECORDS);
  return data ? JSON.parse(data) : [];
};

export const toggleHabitCompletion = async (habitId: string, date: string): Promise<boolean> => {
  await delay(50);
  const records = await getHabitRecords();
  const existingIndex = records.findIndex(r => r.habitId === habitId && r.date === date);
  
  let completed = true;

  if (existingIndex >= 0) {
    // Toggle off if exists (delete record or set false, implementing delete for cleanliness)
    records.splice(existingIndex, 1);
    completed = false;
  } else {
    // Add new record
    records.push({
      id: crypto.randomUUID(),
      habitId,
      date,
      completed: true
    });
    completed = true;
  }
  
  localStorage.setItem(KEYS.RECORDS, JSON.stringify(records));
  return completed;
};

// --- Goals ---

export const getGoals = async (): Promise<Goal[]> => {
  await delay(50);
  const data = localStorage.getItem(KEYS.GOALS);
  return data ? JSON.parse(data) : [];
};

export const saveGoal = async (goal: Goal): Promise<Goal> => {
  await delay(50);
  const goals = await getGoals();
  const index = goals.findIndex((g) => g.id === goal.id);
  
  if (index >= 0) {
    goals[index] = goal;
  } else {
    goals.push(goal);
  }
  
  localStorage.setItem(KEYS.GOALS, JSON.stringify(goals));
  return goal;
};

export const deleteGoal = async (id: string): Promise<void> => {
  await delay(50);
  const goals = await getGoals();
  const filtered = goals.filter((g) => g.id !== id);
  localStorage.setItem(KEYS.GOALS, JSON.stringify(filtered));
};

// --- Focus Sessions ---

export const getFocusSessions = async (): Promise<FocusSession[]> => {
  await delay(50);
  const data = localStorage.getItem(KEYS.SESSIONS);
  return data ? JSON.parse(data) : [];
};

export const saveFocusSession = async (session: FocusSession): Promise<FocusSession> => {
  await delay(50);
  const sessions = await getFocusSessions();
  sessions.push(session);
  localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
  return session;
};

// --- Initial Seed ---
export const seedDatabase = () => {
  if (!localStorage.getItem(KEYS.HABITS)) {
    const habits: Habit[] = [
      { id: '1', name: 'Morning Jog', description: '30 mins cardio', isActive: true },
      { id: '2', name: 'Read Book', description: '10 pages', isActive: true },
      { id: '3', name: 'Code Project', description: 'Work on dashboard', isActive: true },
    ];
    localStorage.setItem(KEYS.HABITS, JSON.stringify(habits));
    
    // Seed some history for the graph
    const records: HabitRecord[] = [];
    const today = new Date();
    for (let i = 0; i < 15; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        // Randomly complete habits
        if (Math.random() > 0.4) records.push({ id: crypto.randomUUID(), habitId: '1', date: dateStr, completed: true });
        if (Math.random() > 0.6) records.push({ id: crypto.randomUUID(), habitId: '2', date: dateStr, completed: true });
        if (Math.random() > 0.3) records.push({ id: crypto.randomUUID(), habitId: '3', date: dateStr, completed: true });
    }
    localStorage.setItem(KEYS.RECORDS, JSON.stringify(records));
  }
  
  if (!localStorage.getItem(KEYS.GOALS)) {
    const goals: Goal[] = [
      { id: '1', title: 'Launch MVP', targetDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0] },
      { id: '2', title: 'Learn Rust', targetDate: new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0] }
    ];
    localStorage.setItem(KEYS.GOALS, JSON.stringify(goals));
  }
};
