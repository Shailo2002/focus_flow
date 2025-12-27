import React, { useState, useEffect } from 'react';
import { Github, RefreshCw, AlertCircle } from 'lucide-react';
import { Tooltip, ResponsiveContainer } from 'recharts';

interface GitHubWidgetProps {
    initialUsername?: string;
}

// Helper to get color based on count (GitHub colors)
const getLevelColor = (count: number) => {
    if (count === 0) return 'bg-slate-100';
    if (count <= 2) return 'bg-emerald-200';
    if (count <= 5) return 'bg-emerald-400';
    if (count <= 10) return 'bg-emerald-600';
    return 'bg-emerald-800';
};

interface ContributionDay {
    date: string;
    count: number;
}

export const GitHubWidget: React.FC<GitHubWidgetProps> = ({ initialUsername = '' }) => {
    const [username, setUsername] = useState(initialUsername);
    const [data, setData] = useState<ContributionDay[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const savedUser = localStorage.getItem('dashboard_gh_user');
        if (savedUser) setUsername(savedUser);
    }, []);

    const fetchData = async (user: string) => {
        if (!user) return;
        setLoading(true);
        setError('');
        
        try {
            // Using a public API that scrapes contribution graph
            const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`);
            if (!res.ok) throw new Error('User not found');
            const json = await res.json();
            
            // Transform data: Flatten nested structure if needed, or just take total[202X]
            // The API returns { total: {}, contributions: [ { date, count, level }... ] }
            // We'll take the last 365 days or so
            const contributions: ContributionDay[] = json.contributions || [];
            
            // Filter to last 5 months for better visual fit on dashboard
            const endDate = new Date();
            const startDate = new Date();
            startDate.setMonth(startDate.getMonth() - 11); // Last 12 months roughly
            
            const filtered = contributions.filter(c => new Date(c.date) >= startDate);
            setData(filtered);
            localStorage.setItem('dashboard_gh_user', user);
        } catch (err) {
            setError('Could not load data. Check username.');
            setData([]); 
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        fetchData(username);
    };
    
    // Auto-fetch on mount if username exists
    useEffect(() => {
        if (username) fetchData(username);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Calculate Grid Dimensions
    // 7 rows (days), ~52 columns (weeks)
    const weeks = [];
    let currentWeek: ContributionDay[] = [];
    
    // Pad start to align with Sunday if necessary, though simpler to just flow grid
    // We will render columns. 
    data.forEach((day, i) => {
        currentWeek.push(day);
        if (currentWeek.length === 7 || i === data.length - 1) {
            while(currentWeek.length < 7) {
                // Pad end of last week
                 currentWeek.push({date: 'pad-' + i, count: -1}); 
            }
            weeks.push(currentWeek);
            currentWeek = [];
        }
    });

    const totalContributions = data.reduce((acc, curr) => acc + (curr.count > 0 ? curr.count : 0), 0);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col gap-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-3">
                    <Github size={24} className="text-slate-800" />
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800">GitHub Contributions</h2>
                        <p className="text-xs text-slate-500">
                            {totalContributions > 0 
                                ? `${totalContributions} contributions in the last year` 
                                : 'Track your coding streak'}
                        </p>
                    </div>
                </div>
                
                <form onSubmit={handleSubmit} className="flex items-center gap-2 w-full md:w-auto">
                    <input 
                        type="text" 
                        placeholder="GitHub Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="px-3 py-1.5 rounded border border-slate-300 bg-slate-100 text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-indigo-500 w-full md:w-48 transition-colors"
                    />
                    <button 
                        type="submit" 
                        disabled={loading}
                        className="bg-slate-800 text-white p-1.5 rounded hover:bg-slate-700 disabled:opacity-50"
                    >
                        {loading ? <RefreshCw size={18} className="animate-spin"/> : <RefreshCw size={18} />}
                    </button>
                </form>
            </div>

            {error && (
                <div className="flex items-center gap-2 text-red-500 text-sm bg-red-50 p-2 rounded">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            {data.length > 0 && (
                <div className="w-full overflow-x-auto custom-scrollbar pb-2">
                    <div className="flex gap-1 min-w-max">
                        {weeks.map((week, wIndex) => (
                            <div key={wIndex} className="flex flex-col gap-1">
                                {week.map((day, dIndex) => (
                                    <div 
                                        key={day.date}
                                        className={`w-3 h-3 rounded-sm ${day.count === -1 ? 'bg-transparent' : getLevelColor(day.count)} transition-colors hover:ring-2 ring-indigo-300 ring-offset-1`}
                                        title={day.count >= 0 ? `${day.date}: ${day.count} contributions` : ''}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            {data.length === 0 && !loading && !error && (
                <div className="h-32 flex items-center justify-center bg-slate-50 rounded-lg border border-dashed border-slate-200 text-slate-400 text-sm">
                    Enter a username to visualize activity.
                </div>
            )}
        </div>
    );
};