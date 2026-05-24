import React, { useState } from 'react';
import { ActivityLog, ActiveSession, ActivityCategory } from '../types';
import { triggerHaptic } from './HapticFeedback';
import { Play, Square, Plus, Trash2, Clock, CalendarDays, Check, Flame } from 'lucide-react';

interface TimelineViewProps {
  logs: ActivityLog[];
  activeSession: ActiveSession | null;
  onStartSession: (title: string, category: ActivityCategory, desc?: string, initialDuration?: number) => void;
  onStopSession: () => void;
  onDeleteLog: (id: string) => void;
  onExtendActiveSession: (mins: number) => void;
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (date: string) => void;
  hapticsEnabled: boolean;
}

export default function TimelineView({
  logs,
  activeSession,
  onStartSession,
  onStopSession,
  onDeleteLog,
  onExtendActiveSession,
  selectedDate,
  onSelectDate,
  hapticsEnabled,
}: TimelineViewProps) {
  const [quickTitle, setQuickTitle] = useState('');
  const [quickCategory, setQuickCategory] = useState<ActivityCategory>('Work');
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  // Filters logs to show only the selected date
  const selectedLogs = logs.filter((log) => log.date === selectedDate);

  console.log("All Logs: ");
  console.log(logs);
  console.log(selectedLogs);


  // Generate a simple list of recent dates for quick switching (e.g. today, yesterday, 2 days ago)
  const getRecentDates = () => {
    const dates = [];
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    for (let i = -2; i <= 2; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const formatted = `${yyyy}-${mm}-${dd}`;
      
      let label = `${months[d.getMonth()]} ${d.getDate()}`;
      if (i === 0) label = 'Today';
      else if (i === -1) label = 'Yest.';
      else if (i === 1) label = 'Tom.';

      dates.push({ dateStr: formatted, label, weekday: days[d.getDay()] });
    }
    return dates;
  };

  const handleQuickExtend = (mins: number) => {
    triggerHaptic('success', hapticsEnabled);
    onExtendActiveSession(mins);
  };

  const handleToggleTimer = () => {
    if (activeSession) {
      triggerHaptic('warning', hapticsEnabled);
      onStopSession();
    } else {
      triggerHaptic('click', hapticsEnabled);
      onStartSession('Study - Data Structures', 'Study', 'Reviewing Hash Maps and AVL Trees for the upcoming technical round.', 90);
    }
  };

  const startCustomQuickActive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    triggerHaptic('success', hapticsEnabled);
    onStartSession(quickTitle, quickCategory, 'Launched from Quick Tracker panel.');
    setQuickTitle('');
    setIsQuickAddOpen(false);
  };

  const formatDateLabel = (isoDate: string) => {
    try {
      const parts = isoDate.split('-');
      const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return isoDate;
    }
  };

  return (
    <div id="timeline-container-view" className="space-y-8 animate-fade-in">
      
      {/* Date Switcher Slider */}
      <div className="flex flex-col space-y-3 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-neutral-500">
            <CalendarDays size={16} />
            <span className="font-mono text-xs uppercase tracking-wider">Calendar Orbit</span>
          </div>
          <span className="font-mono text-xs bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 px-2 py-0.5 rounded">
            {selectedDate}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {getRecentDates().map((item) => {
            const isSelected = item.dateStr === selectedDate;
            return (
              <button
                key={item.dateStr}
                onClick={() => {
                  triggerHaptic('double', hapticsEnabled);
                  onSelectDate(item.dateStr);
                }}
                className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all duration-200 ${
                  isSelected
                    ? 'bg-black text-white dark:bg-white dark:text-black font-semibold shadow-sm'
                    : 'bg-white dark:bg-neutral-950 text-neutral-500 hover:text-neutral-900 dark:hover:text-white border border-neutral-200 dark:border-neutral-800'
                }`}
              >
                <span className="text-[10px] uppercase font-mono tracking-tighter block">{item.weekday.slice(0, 3)}</span>
                <span className="text-sm font-bold block leading-none mt-1">{item.label.split(' ')[1] || item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Real-time Tracking Panel (Persistent top status widget) */}
      <div className="relative overflow-hidden bg-neutral-950 dark:bg-black text-white rounded-2xl p-6 border border-neutral-800 shadow-xl">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 w-24 h-24 bg-neutral-800 rounded-full blur-xl opacity-20 pointer-events-none" />
        
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium tracking-widest uppercase bg-neutral-850 border border-neutral-700 text-neutral-400">
              {activeSession ? '• ACTIVE TRACKER' : '• STANDBY'}
            </span>
            <h2 className="text-xl font-bold tracking-tight mt-2 min-h-[1.75rem]">
              {activeSession ? activeSession.title : 'No active focus session'}
            </h2>
            <p className="text-xs text-neutral-400 leading-relaxed font-sans max-w-sm min-h-[1rem]">
              {activeSession ? activeSession.description : 'Use the quick control below or trigger study sprint simulation.'}
            </p>
          </div>
          {activeSession && (
            <span className="font-mono text-xs bg-neutral-900 border border-neutral-800 px-2.5 py-1 rounded-md text-neutral-300">
              {activeSession.category.toUpperCase()}
            </span>
          )}
        </div>

        {/* Dynamic Timer Output */}
        <div className="mt-6 flex items-baseline space-x-2">
          {activeSession ? (
            <>
              <span className="font-mono text-4xl font-extrabold tracking-tight">
                {Math.floor(activeSession.elapsedSeconds / 3600).toString().padStart(2, '0')}
              </span>
              <span className="text-neutral-500 font-mono text-2xl">:</span>
              <span className="font-mono text-4xl font-extrabold tracking-tight">
                {Math.floor((activeSession.elapsedSeconds % 3600) / 60).toString().padStart(2, '0')}
              </span>
              <span className="text-neutral-500 font-mono text-2xl">:</span>
              <span className="font-mono text-4xl font-extrabold tracking-tight text-neutral-400">
                {(activeSession.elapsedSeconds % 60).toString().padStart(2, '0')}
              </span>
              <span className="text-xs font-mono ml-4 text-neutral-400 tracking-wider">elapsing</span>
            </>
          ) : (
            <span className="font-mono text-3xl font-extrabold tracking-tight text-neutral-600">00:00:00</span>
          )}
        </div>

        {/* Session Action Area */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-neutral-900">
          <div className="flex items-center space-x-2">
            {activeSession ? (
              <button
                onClick={onStopSession}
                className="flex items-center space-x-2 bg-white text-black font-semibold text-xs uppercase px-4 py-2 rounded-full hover:bg-neutral-200 transition-all cursor-pointer h-9 active:scale-95"
              >
                <Square size={12} className="fill-black" />
                <span>Stop Logging</span>
              </button>
            ) : (
              <button
                onClick={() => setIsQuickAddOpen(!isQuickAddOpen)}
                className="flex items-center space-x-2 bg-neutral-800 text-neutral-200 border border-neutral-700 font-semibold text-xs uppercase px-4 py-2 rounded-full hover:bg-neutral-700 transition-all cursor-pointer h-9 active:scale-95"
              >
                <Plus size={12} />
                <span>Quick Start</span>
              </button>
            )}

            {/* Quick Demo Pre-load triggers */}
            {!activeSession && (
              <button
                onClick={handleToggleTimer}
                className="text-xs text-neutral-400 hover:text-white underline font-mono cursor-pointer ml-2"
              >
                Load Demo Active Session
              </button>
            )}
          </div>

          {activeSession && (
            <div className="flex items-center space-x-1">
              <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider mr-2">Quick Extend:</span>
              <button
                onClick={() => handleQuickExtend(15)}
                className="font-mono text-xs border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:border-neutral-700 text-neutral-300 hover:text-white px-2.5 py-1 rounded"
              >
                +15m
              </button>
              <button
                onClick={() => handleQuickExtend(30)}
                className="font-mono text-xs border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:border-neutral-700 text-neutral-300 hover:text-white px-2.5 py-1 rounded"
              >
                +30m
              </button>
              <button
                onClick={() => handleQuickExtend(60)}
                className="font-mono text-xs border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:border-neutral-700 text-neutral-300 hover:text-white px-2.5 py-1 rounded"
              >
                +60m
              </button>
            </div>
          )}
        </div>

        {/* Quick Launch Panel Container */}
        {isQuickAddOpen && !activeSession && (
          <form onSubmit={startCustomQuickActive} className="mt-4 pt-4 border-t border-neutral-800 space-y-3">
            <div className="text-xs font-mono uppercase text-neutral-400 tracking-wider">Quick Track Setup</div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="What are we doing? (e.g., Coding widget, Gym walk)"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-neutral-600 placeholder:text-neutral-600"
                required
              />
              <div className="flex gap-2">
                <select
                  value={quickCategory}
                  onChange={(e) => setQuickCategory(e.target.value as ActivityCategory)}
                  className="bg-neutral-900 border border-neutral-800 rounded-lg px-2 py-2 text-sm text-neutral-300 focus:outline-none"
                >
                  <option value="Work">Work</option>
                  <option value="Study">Study</option>
                  <option value="Break">Break</option>
                  <option value="Personal">Personal</option>
                  <option value="Other">Other</option>
                </select>
                <button
                  type="submit"
                  className="bg-white text-black font-semibold text-xs uppercase px-4 py-2 rounded-lg hover:bg-neutral-200 transition-all active:scale-95"
                >
                  Start
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Main Timeline Stream */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b pb-2">
          <h3 className="text-lg font-bold tracking-tight">Timeline Log Stream</h3>
          <span className="font-mono text-xs text-neutral-500">
            {selectedLogs.length} logs on {formatDateLabel(selectedDate)}
          </span>
        </div>

        {selectedLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl text-center p-6 bg-neutral-50 dark:bg-neutral-950/20">
            <Clock size={36} className="text-neutral-300 dark:text-neutral-700 mb-3" />
            <h4 className="font-medium text-neutral-800 dark:text-neutral-200">Silence in timeline</h4>
            <p className="text-xs text-neutral-500 max-w-sm mt-1">
              There are no logged activities for this date. Start an active stopwatch session or create a manual activity entry in log.activity!
            </p>
          </div>
        ) : (
          <div className="relative sm:pl-28 border-l-2 border-dashed border-neutral-200 dark:border-neutral-800 space-y-8 py-2 ml-4">
            
            {/* Iterating logs */}
            {selectedLogs.map((log) => {
              const isWorkCategory = log.category === 'Work' || log.category === 'Study';
              return (
                <div key={log.id} className="relative group">
                  
                  {/* Timeline Node Point */}
                  <div className="absolute -left-[41px] sm:-left-[49px] top-[14px] w-4 h-4 rounded-full border-4 border-white dark:border-neutral-900 bg-black dark:bg-white z-10 transition-transform group-hover:scale-125" />
                  
                  {/* Timestamp Floating Badge */}
                  <div className="absolute -left-[140px] top-[13px] w-[90px] text-right hidden lg:block">
                    <span className="font-mono text-xs text-neutral-400 font-medium">{log.startTime}</span>
                  </div>

                  {/* Main Card */}
                  <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 hover:border-black dark:hover:border-white transition-all shadow-sm">
                    <div className="flex justify-between items-start gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          {/* Mobile Timestamp */}
                          <span className="font-mono text-xs text-neutral-400 font-bold lg:hidden bg-neutral-100 dark:bg-neutral-900 px-1.5 py-0.5 rounded mr-1">
                            {log.startTime}
                          </span>
                          <h4 className="text-md font-bold tracking-tight text-neutral-950 dark:text-neutral-50">{log.title}</h4>
                        </div>
                        <p className="text-xs text-neutral-500 leading-relaxed font-sans mt-1">
                          {log.description || 'No description provided.'}
                        </p>
                      </div>
                      
                      <div className="flex flex-col items-end space-y-2">
                        {/* Status Chip */}
                        <span className={`font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-full ${
                          isWorkCategory 
                            ? 'bg-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900' 
                            : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400'
                        }`}>
                          {log.category.toUpperCase()}
                        </span>
                        
                        {/* Duration Badge */}
                        <span className="font-mono text-xs font-semibold text-neutral-900 dark:text-neutral-100 flex items-center space-x-1">
                          <Clock size={10} className="mr-1" />
                          {log.duration >= 60 
                            ? `${Math.floor(log.duration / 60)}h ${log.duration % 60}m` 
                            : `${log.duration}m`
                          }
                        </span>
                      </div>
                    </div>

                    {/* Bottom Tags Row */}
                    {log.tags && log.tags.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5 pt-3 border-t border-neutral-100 dark:border-neutral-900">
                        {log.tags.map((tag) => (
                          <span key={tag} className="font-mono text-[10px] text-neutral-400 hover:text-neutral-200">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Action Panel on Hover */}
                    <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-900 flex justify-between items-center bg-neutral-50/50 dark:bg-neutral-950/20 -mx-5 -mb-5 px-5 py-3 rounded-b-xl">
                      <span className="font-mono text-[10px] text-neutral-400">ID: LOG-{log.id.slice(0, 4)}</span>
                      <button
                        onClick={() => {
                          triggerHaptic('warning', hapticsEnabled);
                          onDeleteLog(log.id);
                        }}
                        className="text-neutral-400 hover:text-neutral-950 dark:hover:text-white p-1.5 hover:bg-neutral-200 dark:hover:bg-neutral-900 rounded-lg transition-all h-8 w-8 flex items-center justify-center cursor-pointer"
                        title="Delete record"
                      >
                        <Trash2 size={13} className="text-neutral-500" />
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Daily Target Progress Meter */}
      <div className="bg-neutral-100 dark:bg-neutral-900 rounded-2xl p-5 border border-neutral-200 dark:border-neutral-800">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center space-x-2">
            <Flame size={16} className="text-black dark:text-white" />
            <span className="text-xs font-mono uppercase tracking-widest font-semibold text-neutral-700 dark:text-neutral-300">Daily Momentum</span>
          </div>
          <span className="font-mono text-xs font-bold text-neutral-900 dark:text-neutral-100">
            {Math.round((logs.filter(l => l.date === selectedDate).reduce((sum, current) => sum + current.duration, 0) / 480) * 100)}%
          </span>
        </div>
        <div className="h-2 w-full bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-black dark:bg-white rounded-full transition-all duration-500"
            style={{ 
              width: `${Math.min(
                (logs.filter(l => l.date === selectedDate).reduce((sum, current) => sum + current.duration, 0) / 480) * 100, 
                100
              )}%` 
            }}
          />
        </div>
        <p className="text-[10px] text-neutral-500 font-mono mt-2 tracking-wide">
          Tracking target based on the custom 8.0-hour focus orbit. Add tasks to fill the ring.
        </p>
      </div>

    </div>
  );
}
