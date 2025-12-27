import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Habit, HabitRecord } from '../types';
import { Plus, Trash2, Edit2, Check } from 'lucide-react';

interface HabitTrackerProps {
  habits: Habit[];
  records: HabitRecord[];
  onSave: (h: Habit) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string, date: string) => void;
}

export const HabitTracker: React.FC<HabitTrackerProps> = ({ habits, records, onSave, onDelete, onToggle }) => {
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Habit>>({});
  
  // Date Logic
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const todayDate = now.getDate();
  const monthName = now.toLocaleString('default', { month: 'long' });

  const getDateKey = (day: number) => {
    return `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const handleEdit = (habit: Habit) => {
    setIsEditing(habit.id);
    setEditForm(habit);
  };

  const handleCreate = () => {
    const newId = crypto.randomUUID();
    setIsEditing(newId);
    setEditForm({ id: newId, name: '', description: '', isActive: true });
  };

  const handleSave = () => {
    if (editForm.id && editForm.name) {
      onSave(editForm as Habit);
      setIsEditing(null);
      setEditForm({});
    }
  };

  // Chart Data
  const chartData = useMemo(() => {
    const data = [];
    for (let i = 1; i <= daysInMonth; i++) {
      const dayStr = getDateKey(i);
      const count = records.filter(r => r.date === dayStr).length;
      data.push({
        day: i,
        completed: count,
        date: dayStr
      });
    }
    return data;
  }, [records, daysInMonth, currentMonth, currentYear]);

  // Calculate daily totals for the bottom row
  const getDailyScore = (day: number) => {
      const dayStr = getDateKey(day);
      return records.filter(r => r.date === dayStr).length;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full items-start">
      {/* Table Section */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-fit">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
          <div className="flex items-center gap-2">
             <h2 className="text-lg font-semibold text-slate-800">Habit Tracker</h2>
             <span className="text-sm font-medium text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">{monthName}</span>
          </div>
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
          >
            <Plus size={16} /> New Habit
          </button>
        </div>
        
        {/* Edit Form */}
        {isEditing && (
            <div className="p-4 bg-indigo-50 border-b border-indigo-100 animate-in fade-in slide-in-from-top-2">
                <div className="flex flex-col gap-2">
                    <input 
                        type="text" 
                        placeholder="Habit Name" 
                        className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-indigo-500"
                        value={editForm.name || ''}
                        onChange={e => setEditForm({...editForm, name: e.target.value})}
                    />
                    <input 
                        type="text" 
                        placeholder="Description (optional)" 
                        className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-indigo-500 text-sm"
                        value={editForm.description || ''}
                        onChange={e => setEditForm({...editForm, description: e.target.value})}
                    />
                    <div className="flex items-center gap-2 mt-1">
                        <button onClick={handleSave} className="bg-indigo-600 text-white px-3 py-1 rounded text-sm hover:bg-indigo-700">Save</button>
                        <button onClick={() => setIsEditing(null)} className="text-slate-500 px-3 py-1 rounded text-sm hover:bg-slate-200">Cancel</button>
                    </div>
                </div>
            </div>
        )}

        <div className="overflow-x-auto custom-scrollbar p-2">
          {habits.length === 0 && !isEditing ? (
             <div className="flex flex-col items-center justify-center p-10 text-slate-400">
               <p>No habits tracked yet.</p>
               <p className="text-sm">Click "New Habit" to start.</p>
             </div>
          ) : (
            <table className="border-separate border-spacing-y-2 min-w-max">
                <thead>
                    <tr>
                        <th className="sticky left-0 z-20 bg-white p-2 text-left text-xs font-semibold text-slate-600 min-w-[150px]">
                            Habit
                        </th>
                        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => (
                            <th 
                                key={day} 
                                className={`p-1 text-[10px] md:text-xs font-medium min-w-[36px] text-center ${day === todayDate ? 'text-indigo-600 font-bold' : 'text-slate-400'}`}
                            >
                                {day}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {habits.map(habit => (
                        <tr key={habit.id} className="group">
                            {/* Sticky First Column Data */}
                            <td className="sticky left-0 z-10 bg-white p-2 border-r border-slate-50 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.05)]">
                                <div className="flex justify-between items-center gap-2">
                                    <div className="min-w-0">
                                        <div className="font-medium text-slate-700 text-sm truncate max-w-[100px] md:max-w-[120px]" title={habit.name}>
                                            {habit.name}
                                        </div>
                                        {habit.description && <div className="text-[10px] text-slate-400 truncate max-w-[100px]">{habit.description}</div>}
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                                        <button onClick={() => handleEdit(habit)} className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded">
                                            <Edit2 size={14} />
                                        </button>
                                        <button onClick={() => onDelete(habit.id)} className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded">
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            </td>
                            {/* Day Cells */}
                            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                                const dateKey = getDateKey(day);
                                const isCompleted = records.some(r => r.habitId === habit.id && r.date === dateKey);
                                return (
                                    <td 
                                        key={day} 
                                        className="p-1 text-center"
                                    >
                                        <button
                                            onClick={() => onToggle(habit.id, dateKey)}
                                            className={`w-8 h-8 rounded-[10px] flex items-center justify-center transition-all duration-200 ${
                                                isCompleted
                                                ? 'bg-green-500 text-white shadow-sm scale-100'
                                                : 'bg-slate-100 hover:bg-slate-200 scale-95 hover:scale-100'
                                            }`}
                                        >
                                            {isCompleted && <Check size={18} strokeWidth={3} className="animate-in zoom-in duration-200" />}
                                        </button>
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                    {/* Daily Score Row */}
                    <tr>
                         <td className="sticky left-0 z-10 bg-white p-2 text-right text-xs font-semibold text-slate-400 border-t border-slate-100 mt-2">
                            Daily Score
                        </td>
                        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => (
                            <td key={day} className="p-1 text-center border-t border-slate-100">
                                <div className="text-xs font-medium text-slate-400 mt-1">
                                    {getDailyScore(day)}
                                </div>
                            </td>
                        ))}
                    </tr>
                </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-[400px]">
        <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-xl">
          <h2 className="text-lg font-semibold text-slate-800">Monthly Analytics</h2>
        </div>
        <div className="flex-1 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" stroke="#94a3b8" tick={{fontSize: 12}} />
              <YAxis allowDecimals={false} stroke="#94a3b8" tick={{fontSize: 12}} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                labelStyle={{ color: '#64748b', marginBottom: '0.25rem' }}
              />
              <Line 
                type="monotone" 
                dataKey="completed" 
                stroke="#6366f1" 
                strokeWidth={3}
                dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                activeDot={{ r: 6, fill: '#4f46e5' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};