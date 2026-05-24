import React, { useState, useEffect } from 'react';
import { ActivityCategory, ActivityLog, ActiveSession, AppSettings } from './types';
import { INITIAL_LOGS, DEFAULT_SETTINGS } from './initialData';
import { triggerHaptic } from './components/HapticFeedback';

// Views
import TimelineView from './components/TimelineView';
import LogActivityView from './components/LogActivityView';
import AnalyticsView from './components/AnalyticsView';
import SettingsView from './components/SettingsView';

// Icons represent Lucide system matching standard styles
import { CalendarDays, BarChart3, Plus, Settings, Sparkles, Moon, Sun, Menu, User, Bell, Search, Eye } from 'lucide-react';

export default function App() {
  // 1. Core Reactive States
  const [logs, setLogs] = useState<ActivityLog[]>(() => {
    try {
      const saved = localStorage.getItem('__dot_logs');
      return saved ? JSON.parse(saved) : INITIAL_LOGS;
    } catch {
      return INITIAL_LOGS;
    }
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem('__dot_settings');
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [activeSession, setActiveSession] = useState<ActiveSession | null>(() => {
    try {
      const saved = localStorage.getItem('__dot_active_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const getCurrentDate = () => {
    const d = new Date();
    return d.toISOString().slice(0, 10)
  };

  const [activeTab, setActiveTab] = useState<'timeline' | 'create' | 'analytics' | 'settings'>('timeline');
  const [selectedDate, setSelectedDate] = useState<string>(getCurrentDate());
  const [searchFilter, setSearchFilter] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);

  // 2. Synchronize states with Local Storage
  useEffect(() => {
    localStorage.setItem('__dot_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('__dot_settings', JSON.stringify(settings));
    // Apply initial dark theme state
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('__dot_active_session', JSON.stringify(activeSession));
  }, [activeSession]);

  // 3. Dynamic ticking of Active Session Stopwatch
  useEffect(() => {
    let timerId: any = null;
    if (activeSession) {
      timerId = setInterval(() => {
        setActiveSession((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            elapsedSeconds: prev.elapsedSeconds + 1,
          };
        });
      }, 1000);
    }
    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [activeSession]);

  // 4. Time tracking operation utilities
  const handleStartSession = (title: string, category: ActivityCategory, desc = '', initialDuration = 0) => {
    triggerHaptic('success', settings.hapticFeedback);
    // If we have an initial duration preload (like pre-loading the demo card), set the elapsed seconds appropriately
    const elapsedSeconds = initialDuration * 60;

    setActiveSession({
      id: Math.random().toString(),
      title,
      category,
      description: desc,
      startTime: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      elapsedSeconds,
      tags: category === 'Study' ? ['deepwork', 'project-alpha'] : ['active'],
    });
  };

  const handleStopActiveSession = () => {
    if (!activeSession) return;
    triggerHaptic('success', settings.hapticFeedback);

    // Compute final duration in minutes (round up to nearest minute, minimum 1)
    const finalDurationMins = Math.max(1, Math.round(activeSession.elapsedSeconds / 60));

    // Compile into log record list
    const addedLog: ActivityLog = {
      id: Math.random().toString(),
      title: activeSession.title,
      category: activeSession.category,
      description: activeSession.description || 'Clocked via live active tracker session.',
      startTime: activeSession.startTime,
      duration: finalDurationMins,
      tags: activeSession.tags,
      date: selectedDate,
      isFocused: activeSession.category === 'Work' || activeSession.category === 'Study',
    };

    setLogs((prev) => [addedLog, ...prev]);
    setActiveSession(null);
    setActiveTab('timeline'); // switch to timeline to view added record block
  };

  const handleExtendActiveSession = (mins: number) => {
    if (!activeSession) return;
    setActiveSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        elapsedSeconds: prev.elapsedSeconds + mins * 60,
      };
    });
  };

  const handleCreateManualLog = (newLog: Omit<ActivityLog, 'id'>) => {
    const fresh: ActivityLog = {
      ...newLog,
      id: Math.random().toString(),
      isFocused: newLog.category === 'Work' || newLog.category === 'Study',
    };
    setLogs((prev) => [fresh, ...prev]);
    setActiveTab('timeline');
  };

  const handleDuplicatePreviousLog = () => {
    if (logs.length > 0) {
      const lastLog = logs[0];
      const duplicated: ActivityLog = {
        ...lastLog,
        id: Math.random().toString(),
        startTime: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      };
      setLogs((prev) => [duplicated, ...prev]);
      setActiveTab('timeline');
    } else {
      alert('Error: No historical logs found to duplicate.');
    }
  };

  const handleDeleteLog = (id: string) => {
    setLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetDatabase = () => {
    setLogs(INITIAL_LOGS);
    setSettings(DEFAULT_SETTINGS);
    setActiveSession(null);
    setSelectedDate('2026-05-23');
    setActiveTab('timeline');
  };

  const handleImportBackup = (contents: string) => {
    try {
      const data = JSON.parse(contents);
      if (Array.isArray(data.logs)) {
        setLogs(data.logs);
      }
      if (data.settings) {
        setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      }
    } catch {
      throw new Error('Invalid format file.');
    }
  };

  const handleExportJSON = () => {
    triggerHaptic('success', settings.hapticFeedback);
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(
      JSON.stringify({ logs, settings, exportedAt: new Date().toISOString() }, null, 2)
    );
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `dotlog_database_${selectedDate}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.removeChild(downloadAnchor);
  };

  const handleExportCSV = () => {
    triggerHaptic('success', settings.hapticFeedback);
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
    const hrefUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', hrefUri);
    link.setAttribute('download', `dotlog_database_all.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpdateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const handleThemeChange = (isDark: boolean) => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  // 5. Title calculation based on Tab
  const getHeaderTitle = () => {
    if (activeTab === 'timeline') {
      try {
        const parts = selectedDate.split('-');
        const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
      } catch {
        return 'Friday, May 22 2026';
      }
    }
    if (activeTab === 'create') return 'Create Entry';
    if (activeTab === 'analytics') return 'Analytics Overview';
    if (activeTab === 'settings') return '.log Configurations';
    return 'Daily Timeline';
  };

  // Apply search filtering on logs list when passing to children
  const filteredLogs = logs.filter((log) => {
    const term = searchFilter.toLowerCase();
    if (!term) return true;
    return (
      log.title.toLowerCase().includes(term) ||
      log.description.toLowerCase().includes(term) ||
      log.category.toLowerCase().includes(term) ||
      log.tags.some(t => t.toLowerCase().includes(term))
    );
  });

  return (
    <div className="bg-neutral-50 dark:bg-black text-neutral-900 dark:text-neutral-50 min-h-screen flex flex-col font-sans transition-colors duration-200">

      {/* 1. Header Navigation Bar (Matches visual mockup top spacing) */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-black/95 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-900 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              triggerHaptic('click', settings.hapticFeedback);
              setIsSearchVisible(!isSearchVisible);
            }}
            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-full transition cursor-pointer"
            title="Search logs"
          >
            <Search size={18} className="text-neutral-700 dark:text-neutral-300" />
          </button>

          <h1 className="font-extrabold text-lg sm:text-xl tracking-tight text-neutral-900 dark:text-white transition-all">
            {getHeaderTitle()}
          </h1>
        </div>

        {/* Global theme shortcut or indicator indicator */}
        <div className="flex items-center space-x-1.5">
          <span className="font-mono text-[9px] px-2.5 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-500 max-sm:hidden">
            V1.0 Pro Edition
          </span>
          <button
            onClick={() => {
              triggerHaptic('success', settings.hapticFeedback);
              const isDark = !settings.darkMode;
              handleUpdateSettings({ darkMode: isDark });
              handleThemeChange(isDark)

            }}
            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-full cursor-pointer transition"
            title="Toggle theme visual"
          >
            {settings.darkMode ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      {/* Optional Search Toolbar */}
      {isSearchVisible && (
        <div className="bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-900 px-6 py-3.5 animate-fade-in">
          <div className="max-w-md mx-auto relative">
            <input
              type="text"
              placeholder="Search by keyword, tag, or category..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-neutral-100 dark:bg-neutral-900 text-sm py-2 px-3.5 rounded-lg border border-neutral-200 dark:border-neutral-850 focus:outline-none focus:border-black"
            />
            {searchFilter && (
              <button
                onClick={() => setSearchFilter('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-black font-mono"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2. Main Subviews Renderer Module Container */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-8 md:py-12 overflow-y-auto">
        {activeTab === 'timeline' && (
          <TimelineView
            logs={filteredLogs}
            activeSession={activeSession}
            onStartSession={handleStartSession}
            onStopSession={handleStopActiveSession}
            onDeleteLog={handleDeleteLog}
            onExtendActiveSession={handleExtendActiveSession}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            hapticsEnabled={settings.hapticFeedback}
          />
        )}

        {activeTab === 'create' && (
          <LogActivityView
            onSaveLog={handleCreateManualLog}
            onDuplicatePrevious={handleDuplicatePreviousLog}
            selectedDate={selectedDate}
            hapticsEnabled={settings.hapticFeedback}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            logs={filteredLogs}
            selectedDate={selectedDate}
            hapticsEnabled={settings.hapticFeedback}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetDatabase={handleResetDatabase}
            onImportBackup={handleImportBackup}
            onExportJSON={handleExportJSON}
            onExportCSV={handleExportCSV}
            hapticsEnabled={settings.hapticFeedback}
          />
        )}
      </main>

      {/* 3. Bottom Navigation Tab Bar (Matches exact screenshots with clean pill shapes) */}
      <footer className="sticky bottom-0 z-40 bg-white/95 dark:bg-black/95 border-t border-neutral-200 dark:border-neutral-900 py-3.5 px-6 backdrop-blur-md">
        <div className="max-w-md mx-auto flex justify-between items-center">

          {/* Tab 1: Timeline Stream */}
          <button
            onClick={() => {
              triggerHaptic('double', settings.hapticFeedback);
              setActiveTab('timeline');
            }}
            className={`flex flex-col items-center justify-center py-2 px-5 rounded-xl cursor-pointer transition-all duration-250 ${activeTab === 'timeline'
              ? 'bg-black text-white dark:bg-white dark:text-black shadow'
              : 'text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            title="Timeline Logs"
          >
            <CalendarDays size={20} />
          </button>

          {/* Tab 2: Statistics / Analytics view */}
          <button
            onClick={() => {
              triggerHaptic('double', settings.hapticFeedback);
              setActiveTab('analytics');
            }}
            className={`flex flex-col items-center justify-center py-2 px-5 rounded-xl cursor-pointer transition-all duration-250 ${activeTab === 'analytics'
              ? 'bg-black text-white dark:bg-white dark:text-black shadow'
              : 'text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            title="Analytics Overview"
          >
            <BarChart3 size={20} />
          </button>

          {/* Tab 3: Create Entry Form shortcut matching placement */}
          <button
            onClick={() => {
              triggerHaptic('double', settings.hapticFeedback);
              setActiveTab('create');
            }}
            className={`flex flex-col items-center justify-center py-2 px-5 rounded-xl cursor-pointer transition-all duration-250 ${activeTab === 'create'
              ? 'bg-black text-white dark:bg-white dark:text-black shadow'
              : 'text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            title="Manual Create"
          >
            <Plus size={20} />
          </button>

          {/* Tab 4: App Configurations Settings */}
          <button
            onClick={() => {
              triggerHaptic('double', settings.hapticFeedback);
              setActiveTab('settings');
            }}
            className={`flex flex-col items-center justify-center py-2 px-5 rounded-xl cursor-pointer transition-all duration-250 ${activeTab === 'settings'
              ? 'bg-black text-white dark:bg-white dark:text-black shadow'
              : 'text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            title="Preferences & Theme"
          >
            <Settings size={20} />
          </button>

        </div>
      </footer>

    </div>
  );
}
