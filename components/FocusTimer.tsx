import { Focus } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

type Entry = { time: string; value: string | null };

function FocusTimer() {
  const [startTime, setStartTime] = useState("07:00");
  const [endTime, setEndTime] = useState("11:00");
  const [gap, setGap] = useState(15);
  const [task, setTask] = useState("coding");

  const [running, setRunning] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [focusPercent, setFocusPercent] = useState<number | null>(null);

  const [popupOpen, setPopupOpen] = useState(false);
  const [popupValue, setPopupValue] = useState("");

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentTimeRef = useRef("");

  useEffect(() => {
    if ("Notification" in window) {
      Notification.requestPermission();
    }
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js");
    }
  }, []);

  const parse = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d;
  };

  const fmt = (d: Date) =>
    d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const startSession = () => {
    const s = parse(startTime);
    const e = parse(endTime);
    if (s >= e) return alert("Invalid time range");

    setEntries([]);
    setFocusPercent(null);
    setRunning(true);

    let next = new Date(s);
    trigger(next);

    timerRef.current = setInterval(() => {
      next = new Date(next.getTime() + gap * 60000);
      if (next >= e) stopSession();
      else trigger(next);
    }, gap * 60000);
  };

  const stopSession = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setRunning(false);
    setPopupOpen(false);

    if (entries.length > 0) {
      const match = entries.filter(
        (e) =>
          e.value && e.value.trim().toLowerCase() === task.trim().toLowerCase()
      ).length;
      setFocusPercent(Math.round((match / entries.length) * 100));
    }
  };

  // ✅ Works on desktop + Android
  const trigger = async (time: Date) => {
    currentTimeRef.current = fmt(time);

    // Always open popup in site
    setPopupValue("");
    setPopupOpen(true);

    // Show OS notification via Service Worker
    if ("serviceWorker" in navigator && Notification.permission === "granted") {
      const reg = await navigator.serviceWorker.getRegistration();
      reg?.showNotification("Focus Check ⏰", {
        body: `What are you doing now? Expected: ${task}`,
        tag: "focus-check",
      });
    }

    // Auto close after 1 min → NaN
    timeoutRef.current = setTimeout(() => {
      setEntries((p) => [...p, { time: currentTimeRef.current, value: null }]);
      setPopupOpen(false);
    }, 60000);
  };

  const submitPopup = () => {
    setEntries((p) => [
      ...p,
      {
        time: currentTimeRef.current,
        value: popupValue || null,
      },
    ]);
    setPopupValue("");
    setPopupOpen(false);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col">
      <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-xl flex justify-between items-center">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <Focus size={20} className="text-orange-500" /> Focus Timer
        </h2>
        <button
          onClick={running ? stopSession : startSession}
          className="text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 p-1.5 rounded-full transition-colors"
        >
          <Focus size={20} />
        </button>
      </div>

      <div className="p-4 flex-1 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-slate-600">Start</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full border rounded-md px-2 py-1"
              disabled={running}
            />
          </div>
          <div>
            <label className="text-sm text-slate-600">End</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full border rounded-md px-2 py-1"
              disabled={running}
            />
          </div>
          <div>
            <label className="text-sm text-slate-600">Gap (min)</label>
            <input
              type="number"
              min={1}
              value={gap}
              onChange={(e) => setGap(Number(e.target.value))}
              className="w-full border rounded-md px-2 py-1"
              disabled={running}
            />
          </div>
          <div>
            <label className="text-sm text-slate-600">Task</label>
            <input
              type="text"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              className="w-full border rounded-md px-2 py-1"
              disabled={running}
            />
          </div>
        </div>

        <button
          onClick={running ? stopSession : startSession}
          className={`w-full py-2 rounded-md text-white ${
            running ? "bg-red-500" : "bg-indigo-600"
          }`}
        >
          {running ? "Stop Session" : "Start Session"}
        </button>

        {focusPercent !== null && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-md text-green-700">
            Focus Percentage: <b>{focusPercent}%</b>
          </div>
        )}

        <div className="space-y-1 max-h-40 overflow-y-auto text-sm">
          {entries.map((e, i) => (
            <div
              key={i}
              className="flex justify-between border-b py-1 text-slate-700"
            >
              <span>{e.time}</span>
              <span>{e.value ?? "NaN"}</span>
            </div>
          ))}
        </div>
      </div>

      {popupOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-5 w-80 shadow-lg space-y-3">
            <h3 className="font-semibold text-slate-800">
              What are you doing now?
            </h3>
            <input
              autoFocus
              type="text"
              value={popupValue}
              onChange={(e) => setPopupValue(e.target.value)}
              className="w-full border rounded-md px-2 py-1"
              placeholder={`Expected: ${task}`}
            />
            <button
              onClick={submitPopup}
              className="w-full bg-indigo-600 text-white py-2 rounded-md"
            >
              Submit
            </button>
            <p className="text-xs text-slate-500">
              Auto closes in 1 minute if no input.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default FocusTimer;
