import React from 'react';
import { useDashboardData } from './services/dbHooks';
import { HabitTracker } from './components/HabitTracker';
import { GoalTracker } from './components/GoalTracker';
import { Pomodoro } from './components/Pomodoro';
import { GitHubWidget } from './components/GitHubWidget';
import { LayoutDashboard, Loader2 } from 'lucide-react';
import FocusTimer from './components/FocusTimer';

const App: React.FC = () => {
  const { 
    habits, 
    records, 
    goals, 
    loading, 
    actions 
  } = useDashboardData();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
            <p className="text-slate-500 font-medium">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200">
              <LayoutDashboard className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                FocusFlow
              </h1>
              <p className="text-slate-500 text-sm">
                Your personal productivity command center
              </p>
            </div>
          </div>
          <div className="text-right hidden md:block">
            <p className="text-sm font-medium text-slate-900">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
            <p className="text-xs text-slate-400">Keep pushing forward</p>
          </div>
        </header>

        {/* Row 1: Habit Tracker (Table + Graph) */}
        <section>
          <HabitTracker
            habits={habits}
            records={records}
            onSave={actions.saveHabit}
            onDelete={actions.deleteHabit}
            onToggle={actions.toggleHabit}
          />
        </section>

        {/* Row 2: Pomodoro & Goals */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 h-auto md:h-[420px]">
          <Pomodoro habits={habits} onSessionComplete={actions.saveSession} />
          <GoalTracker
            goals={goals}
            onSave={actions.saveGoal}
            onDelete={actions.deleteGoal}
          />
        </section>

        {/* Row 3: GitHub Graph */}
        <section>
          <GitHubWidget />
        </section>

        {/* Row 4: Focus Timer */}
        <section>
          <FocusTimer />
        </section>

        {/* Footer */}
        <footer className="text-center text-slate-400 text-sm py-8 border-t border-slate-200 mt-12">
          <p>
            &copy; {new Date().getFullYear()} FocusFlow Dashboard. Built with
            React & Tailwind.
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;
