import React, { useState, useEffect, useRef } from "react";
import { Habit, FocusSession } from "../types";
import { Play, Pause, RotateCcw, Timer, Volume2 } from "lucide-react";

const DAILY_TOTALS_KEY = "dashboard_daily_focus_totals";

interface PomodoroProps {
  habits: Habit[];
  onSessionComplete: (session: FocusSession) => void;
}

export const Pomodoro: React.FC<PomodoroProps> = ({
  habits,
  onSessionComplete,
}) => {
  // Timer settings
  const [focusTime, setFocusTime] = useState(25);
  const [breakTime, setBreakTime] = useState(5);

  // Timer State
  const [timeLeft, setTimeLeft] = useState(focusTime * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<"focus" | "break">("focus");
  const [selectedHabitId, setSelectedHabitId] = useState<string>("");
  const [startError, setStartError] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const sessionLoggedRef = useRef<boolean>(false);

  const updateDailyTotalForHabit = (habitId: string, minutes: number) => {
    if (!habitId || minutes <= 0) return;
    const today = new Date().toISOString().split("T")[0];
    const raw = localStorage.getItem(DAILY_TOTALS_KEY);
    const totals: Record<string, Record<string, number>> = raw
      ? JSON.parse(raw)
      : {};
    const todayTotals = totals[today] || {};
    const newTotal = (todayTotals[habitId] || 0) + minutes;
    totals[today] = { ...todayTotals, [habitId]: newTotal };
    localStorage.setItem(DAILY_TOTALS_KEY, JSON.stringify(totals));
  };

  const logCurrentSessionOnce = () => {
    if (sessionLoggedRef.current || !selectedHabitId || mode !== "focus")
      return;
    updateDailyTotalForHabit(selectedHabitId, focusTime);
    sessionLoggedRef.current = true;
  };

  useEffect(() => {
    // Reset timer when settings change if not active
    if (!isActive) {
      setTimeLeft(mode === "focus" ? focusTime * 60 : breakTime * 60);
    }
  }, [focusTime, breakTime, mode]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      // Timer finished
      handleTimerComplete();
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  const handleTimerComplete = () => {
    setIsActive(false);
    playNotificationSound();

    if (mode === "focus") {
      logCurrentSessionOnce();
      // Log session
      if (selectedHabitId) {
        onSessionComplete({
          id: crypto.randomUUID(),
          habitId: selectedHabitId,
          focusMinutes: focusTime,
          date: new Date().toISOString(),
        });
      }
      // Switch to break
      setMode("break");
      setTimeLeft(breakTime * 60);
    } else {
      // Switch to focus
      setMode("focus");
      setTimeLeft(focusTime * 60);
    }
    sessionLoggedRef.current = false;
  };

  const playNotificationSound = () => {
    // Simple beep using AudioContext or fallback
    try {
      const AudioContext =
        window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContext) {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 440;
        gain.gain.value = 0.1;
        osc.start();
        setTimeout(() => osc.stop(), 500);
      }
    } catch (e) {
      console.error("Audio play failed", e);
    }
  };

  const toggleTimer = () => {
    if (!isActive && !selectedHabitId) {
      setStartError("Please select a habit before starting the timer.");
      return;
    }
    setStartError(null);
    if (!isActive && mode === "focus" && timeLeft === focusTime * 60) {
      logCurrentSessionOnce();
    }
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === "focus" ? focusTime * 60 : breakTime * 60);
    sessionLoggedRef.current = false;
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Calculate progress for ring
  const totalTime = mode === "focus" ? focusTime * 60 : breakTime * 60;
  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col relative overflow-hidden">
      {/* Background Progress Bar (Subtle) */}
      <div
        className={`absolute bottom-0 left-0 h-1 transition-all duration-1000 ease-linear ${
          mode === "focus" ? "bg-indigo-500" : "bg-emerald-500"
        }`}
        style={{ width: `${progress}%` }}
      />

      <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-xl flex justify-between items-center z-10">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <Timer
            size={20}
            className={
              mode === "focus" ? "text-indigo-500" : "text-emerald-500"
            }
          />
          Pomodoro
        </h2>
        <div className="text-xs font-medium px-2 py-1 rounded bg-white border border-slate-200 text-slate-500 uppercase">
          {mode}
        </div>
      </div>

      <div className="flex-1 p-6 flex flex-col items-center justify-center space-y-6 z-10">
        {/* Timer Display */}
        <div className="text-center">
          <div
            className={`text-6xl font-bold font-mono tracking-tighter tabular-nums ${
              mode === "focus" ? "text-slate-800" : "text-emerald-600"
            }`}
          >
            {formatTime(timeLeft)}
          </div>
          <p className="text-slate-400 text-sm mt-1">
            {isActive ? "Stay focused!" : "Ready to start?"}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={toggleTimer}
            disabled={!isActive && !selectedHabitId}
            className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 ${
              isActive
                ? "bg-amber-100 text-amber-600 hover:bg-amber-200"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
            } ${
              !isActive && !selectedHabitId
                ? "opacity-60 cursor-not-allowed"
                : ""
            }`}
          >
            {isActive ? (
              <Pause fill="currentColor" />
            ) : (
              <Play fill="currentColor" className="ml-1" />
            )}
          </button>
          <button
            onClick={resetTimer}
            className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 transition-colors"
          >
            <RotateCcw size={18} />
          </button>
        </div>

        {/* Settings & Linking */}
        <div className="w-full space-y-3 pt-4 border-t border-slate-100">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Link to Habit
            </label>
            <select
              value={selectedHabitId}
              onChange={(e) => setSelectedHabitId(e.target.value)}
              className="w-full text-sm p-2 rounded border border-slate-200 bg-slate-50 focus:outline-none focus:border-indigo-500"
              disabled={isActive}
            >
              <option value="">-- No specific habit --</option>
              {habits.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
            {startError && (
              <p className="text-amber-600 text-xs mt-1">{startError}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Focus (min)
              </label>
              <input
                type="number"
                value={focusTime}
                onChange={(e) => setFocusTime(Number(e.target.value))}
                className="w-full text-sm p-2 rounded border border-slate-200 bg-slate-100 text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-500 transition-colors"
                min="1"
                max="60"
                disabled={isActive}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Break (min)
              </label>
              <input
                type="number"
                value={breakTime}
                onChange={(e) => setBreakTime(Number(e.target.value))}
                className="w-full text-sm p-2 rounded border border-slate-200 bg-slate-100 text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-500 transition-colors"
                min="1"
                max="30"
                disabled={isActive}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
