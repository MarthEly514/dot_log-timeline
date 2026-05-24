import React from 'react';
import { ActivityLog } from '../types';
import { triggerHaptic } from './HapticFeedback';
import { Download, TrendingUp, HelpCircle, FileText, ArrowUpRight, BarChart2 } from 'lucide-react';

interface AnalyticsViewProps {
  logs: ActivityLog[];
  selectedDate: string;
  hapticsEnabled: boolean;
}

export default function AnalyticsView({ logs, selectedDate, hapticsEnabled }: AnalyticsViewProps) {
  // 1. Compute dynamic metrics based on logs for the SELECTED DATE
  const dayLogs = logs.filter((l) => l.date === selectedDate);
  const totalMinutes = dayLogs.reduce((sum, l) => sum + l.duration, 0);
  const productiveMinutes = dayLogs
    .filter((l) => l.category === 'Work' || l.category === 'Study')
    .reduce((sum, l) => sum + l.duration, 0);
  const breakMinutes = dayLogs
    .filter((l) => l.category === 'Break')
    .reduce((sum, l) => sum + l.duration, 0);

  const totalHrs = (totalMinutes / 60).toFixed(1);
  const productiveHrs = (productiveMinutes / 60).toFixed(1);
  const breakHrs = (breakMinutes / 60).toFixed(1);

  // Compute category distribution values
  const categories: Record<string, number> = { Work: 0, Study: 0, Break: 0, Personal: 0, Other: 0 };
  dayLogs.forEach((l) => {
    categories[l.category] = (categories[l.category] || 0) + l.duration;
  });

  const maxCatValue = Math.max(...Object.values(categories), 1);

  // 2. Export CSV functionality
  const handleExportCSV = () => {
    triggerHaptic('success', hapticsEnabled);
    try {
      const headers = ['ID', 'Title', 'Category', 'Description', 'Start Time', 'Duration (mins)', 'Tags', 'Date'];
      const rows = logs.map((log) => [
        log.id,
        `"${log.title.replace(/"/g, '""')}"`,
        log.category,
        `"${log.description ? log.description.replace(/"/g, '""') : ''}"`,
        log.startTime,
        log.duration,
        `"${log.tags.join(', ')}"`,
        log.date,
      ]);

      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `dotlog_export_${selectedDate}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      alert('Could not export spreadsheet document.');
    }
  };

  return (
    <div id="analytics-statistics-view" className="space-y-8 animate-fade-in max-w-xl mx-auto pb-8">
      
      {/* Micro Metrics Highlights matches screenshot 3 */}
      <div className="space-y-4">
        
        {/* Total Tracked Card */}
        <div className="bg-neutral-100 dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-850">
          <span className="font-mono text-[10px] uppercase font-bold text-neutral-500 tracking-widest block">Total Tracked</span>
          <div className="flex items-baseline space-x-1 mt-1">
            <span className="text-4xl font-extrabold tracking-tight font-sans text-black dark:text-white">{totalHrs}</span>
            <span className="text-sm font-mono text-neutral-500">hrs</span>
          </div>
          {/* Progress bar line */}
          <div className="mt-4 h-1.5 w-full bg-neutral-250 dark:bg-neutral-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-black dark:bg-white rounded-full transition-all duration-300" 
              style={{ width: `${Math.min((totalMinutes / 600) * 100, 100)}%` }} 
            />
          </div>
        </div>

        {/* Dynamic Dual columns layout: High Emphasis (Productive) vs Inactive (Break) */}
        <div className="grid grid-cols-2 gap-4">
          
          {/* Productive Card (Highly styled black focus card) */}
          <div className="bg-black text-white dark:bg-white dark:text-black rounded-2xl p-5 border border-neutral-900 shadow-md flex flex-col justify-between h-40">
            <div>
              <div className="flex justify-between items-start">
                <span className="font-mono text-[9px] uppercase tracking-widest text-neutral-400 dark:text-neutral-600 block">Productive</span>
                <TrendingUp size={16} className="text-white dark:text-black" />
              </div>
              <div className="flex items-baseline space-x-1 mt-3">
                <span className="text-3xl font-extrabold tracking-tight font-sans">{productiveHrs}</span>
                <span className="text-xs font-mono text-neutral-300 dark:text-neutral-700">hrs</span>
              </div>
            </div>
            <p className="text-[10px] font-mono text-neutral-400 dark:text-neutral-600 tracking-wide">
              {Math.round((productiveMinutes / (8 * 60)) * 100)}% of daily focus targets
            </p>
          </div>

          {/* Break Card */}
          <div className="bg-neutral-100 dark:bg-neutral-900 rounded-2xl p-5 border border-neutral-200 dark:border-neutral-850 flex flex-col justify-between h-40 text-black dark:text-white">
            <div>
              <span className="font-mono text-[9px] uppercase tracking-widest text-neutral-500 block">Rest intervals</span>
              <div className="flex items-baseline space-x-1 mt-3">
                <span className="text-3xl font-extrabold tracking-tight font-sans text-black dark:text-white">{breakHrs}</span>
                <span className="text-xs font-mono text-neutral-500">hrs</span>
              </div>
            </div>
            {/* Minimalist 3-block level indicators */}
            <div className="flex space-x-1 mt-2">
              <div className={`h-3 w-1.5 rounded-full ${breakMinutes > 0 ? 'bg-black dark:bg-white' : 'bg-neutral-300 dark:bg-neutral-850'}`} />
              <div className={`h-3 w-1.5 rounded-full ${breakMinutes > 45 ? 'bg-black dark:bg-white' : 'bg-neutral-300 dark:bg-neutral-850'}`} />
              <div className={`h-3 w-1.5 rounded-full ${breakMinutes > 90 ? 'bg-black dark:bg-white' : 'bg-neutral-300 dark:bg-neutral-850'}`} />
            </div>
          </div>

        </div>

      </div>

      {/* Category Graph Distribution Container */}
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 space-y-4">
        <h4 className="font-bold text-neutral-950 dark:text-neutral-50 text-md tracking-tight">Category Distribution</h4>
        
        {dayLogs.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-400 font-mono">No category telemetry logged on this date</div>
        ) : (
          <div className="space-y-3.5 pt-2">
            {Object.entries(categories).map(([cat, val]) => {
              const percentage = Math.round((val / maxCatValue) * 100);
              const totalMinsStr = val >= 60 ? `${Math.floor(val/60)}h ${val%60}m` : `${val}m`;
              if (val === 0) return null;
              
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="font-sans font-medium">{cat}</span>
                    <span className="font-mono text-neutral-400">{totalMinsStr}</span>
                  </div>
                  <div className="h-4 w-full bg-neutral-100 dark:bg-neutral-900 rounded border border-neutral-200 dark:border-neutral-800 overflow-hidden flex">
                    <div 
                      className="bg-black dark:bg-white h-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Most Active Hour matches screenshot 3 */}
      <div className="bg-neutral-150 dark:bg-neutral-900/40 rounded-2xl p-5 border border-neutral-200 dark:border-neutral-800">
        <span className="font-mono text-[9px] uppercase tracking-widest text-neutral-400 block">Most Active Hour</span>
        <h4 className="text-xl font-extrabold font-mono tracking-tight text-black dark:text-white mt-1">14:00 — 15:00</h4>
        <p className="text-xs text-neutral-500 font-sans mt-0.5">Deep Focus Sprint block.</p>
      </div>

      {/* Weekly Trend Columns matches screenshot 3 */}
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 space-y-5">
        <div className="flex justify-between items-baseline">
          <h4 className="font-bold text-neutral-950 dark:text-neutral-50 text-md tracking-tight">Weekly Trend</h4>
          <span className="text-[10px] font-mono text-neutral-400">MAY 2026</span>
        </div>

        {/* SVG columns representing Week Trend */}
        <div className="flex items-end justify-between h-28 px-2 pt-2 border-b border-neutral-200 dark:border-neutral-800">
          {[
            { day: 'MON', val: 30, active: false },
            { day: 'TUE', val: 55, active: false },
            { day: 'WED', val: 40, active: false },
            { day: 'THU', val: 75, active: false },
            { day: 'FRI', val: 95, active: true }, // Current Active highly styled bold column matches screenshot 3
            { day: 'SAT', val: 25, active: false },
            { day: 'SUN', val: 18, active: false },
          ].map((col) => {
            return (
              <div key={col.day} className="flex flex-col items-center flex-1 space-y-2">
                <div className="w-8 sm:w-10 bg-neutral-100 dark:bg-neutral-900 rounded-t-md h-20 flex items-end overflow-hidden border border-neutral-200 dark:border-neutral-800">
                  <div 
                    className={`w-full rounded-t-sm transition-all duration-500 ${
                      col.active 
                        ? 'bg-black dark:bg-white' 
                        : 'bg-neutral-300 dark:bg-neutral-700'
                    }`}
                    style={{ height: `${col.val}%` }}
                  />
                </div>
                <span className={`font-mono text-[10px] ${col.active ? 'text-black dark:text-white font-bold' : 'text-neutral-400'}`}>
                  {col.day}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Activity Details List matches screenshot 3 */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold tracking-tight">Activity Details</h3>
          <button
            onClick={handleExportCSV}
            className="text-xs font-mono text-neutral-800 dark:text-neutral-200 font-bold hover:underline cursor-pointer flex items-center space-x-1"
          >
            <Download size={12} className="mr-1" />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Detailed logs */}
        <div className="space-y-3">
          {dayLogs.length === 0 ? (
            <div className="py-6 text-center text-xs text-neutral-400 font-mono">No session details available for today</div>
          ) : (
            dayLogs.map((log) => {
              const formatLogDuration = (mins: number) => {
                const hh = Math.floor(mins / 60).toString().padStart(2, '0');
                const mm = (mins % 60).toString().padStart(2, '0');
                return `${hh}:${mm}:00`;
              };

              return (
                <div 
                  key={log.id} 
                  className="flex bg-neutral-100 dark:bg-neutral-900 border border-neutral-150 dark:border-neutral-850 rounded-xl overflow-hidden hover:border-black dark:hover:border-white transition-all shadow-sm"
                >
                  {/* Left accent column matches screenshot 3 */}
                  <div className="w-1.5 bg-black dark:bg-white" />
                  
                  <div className="flex-1 p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center space-x-3">
                      <span className="font-mono text-xs text-neutral-400 font-semibold">{log.startTime}</span>
                      <div>
                        <h4 className="text-xs font-bold tracking-tight text-neutral-950 dark:text-neutral-50">{log.title}</h4>
                        <span className="text-[10px] font-mono text-neutral-400">
                          {log.category} • {log.tags[0] ? `#${log.tags[0]}` : 'General'}
                        </span>
                      </div>
                    </div>

                    <div className="font-mono text-xs text-neutral-700 dark:text-neutral-300 font-bold">
                      {formatLogDuration(log.duration)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
}
