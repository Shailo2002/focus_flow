import React, { useState } from 'react';
import { Goal } from '../types';
import { differenceInCalendarDays, parseISO } from 'date-fns';
import { Flag, Trash2, Plus, Calendar } from 'lucide-react';

interface GoalTrackerProps {
  goals: Goal[];
  onSave: (g: Goal) => void;
  onDelete: (id: string) => void;
}

export const GoalTracker: React.FC<GoalTrackerProps> = ({ goals, onSave, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newGoal, setNewGoal] = useState<Partial<Goal>>({});

  const handleSave = () => {
    if (newGoal.title && newGoal.targetDate) {
      onSave({
        id: crypto.randomUUID(),
        title: newGoal.title,
        targetDate: newGoal.targetDate
      });
      setIsAdding(false);
      setNewGoal({});
    }
  };

  const getDaysRemaining = (targetDate: string) => {
    const today = new Date();
    const target = parseISO(targetDate);
    const diff = differenceInCalendarDays(target, today);
    return diff;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col">
      <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-xl flex justify-between items-center">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <Flag size={20} className="text-orange-500" /> Goals
        </h2>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 p-1.5 rounded-full transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto custom-scrollbar">
        {isAdding && (
          <div className="mb-4 p-3 bg-orange-50 border border-orange-100 rounded-lg animate-in fade-in zoom-in-95">
            <input 
              className="w-full mb-2 p-2 rounded border border-orange-200 text-sm focus:outline-none focus:border-orange-400" 
              placeholder="Goal Title" 
              value={newGoal.title || ''}
              onChange={e => setNewGoal({...newGoal, title: e.target.value})}
            />
            <input 
              type="date"
              className="w-full mb-2 p-2 rounded border border-orange-200 text-sm focus:outline-none focus:border-orange-400 text-slate-600"
              value={newGoal.targetDate || ''}
              onChange={e => setNewGoal({...newGoal, targetDate: e.target.value})}
            />
            <div className="flex gap-2">
              <button onClick={handleSave} className="flex-1 bg-orange-500 text-white py-1 rounded text-sm hover:bg-orange-600 font-medium">Add Goal</button>
              <button onClick={() => setIsAdding(false)} className="px-3 py-1 bg-white text-slate-500 border border-slate-200 rounded text-sm hover:bg-slate-50">Cancel</button>
            </div>
          </div>
        )}

        {goals.length === 0 && !isAdding && (
            <div className="text-center text-slate-400 py-6">
                Set a deadline and track your countdowns.
            </div>
        )}

        <div className="space-y-3">
          {goals.map(goal => {
            const daysLeft = getDaysRemaining(goal.targetDate);
            const isUrgent = daysLeft <= 3 && daysLeft >= 0;
            const isOverdue = daysLeft < 0;

            return (
              <div key={goal.id} className="relative group bg-white border border-slate-100 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium text-slate-800">{goal.title}</h3>
                    <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                      <Calendar size={12} />
                      <span>{goal.targetDate}</span>
                    </div>
                  </div>
                  <div className={`text-center px-3 py-1 rounded-lg min-w-[60px] ${
                    isOverdue ? 'bg-red-100 text-red-600' :
                    isUrgent ? 'bg-orange-100 text-orange-600' :
                    'bg-emerald-50 text-emerald-600'
                  }`}>
                    <span className="block text-xl font-bold leading-none">{Math.abs(daysLeft)}</span>
                    <span className="text-[10px] uppercase font-bold tracking-wider">
                        {isOverdue ? 'Overdue' : 'Days'}
                    </span>
                  </div>
                </div>
                
                <button 
                  onClick={() => onDelete(goal.id)}
                  className="absolute -top-2 -right-2 bg-white shadow-sm border border-slate-200 p-1.5 rounded-full text-slate-400 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
