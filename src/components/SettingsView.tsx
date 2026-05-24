import React from 'react';
import { AppSettings } from '../types';
import { triggerHaptic } from './HapticFeedback';
import { Download, Upload, ShieldCheck, RefreshCw, Layers, ExternalLink, Moon } from 'lucide-react';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (settings: Partial<AppSettings>) => void;
  onResetDatabase: () => void;
  onImportBackup: (JSONData: string) => void;
  onExportJSON: () => void;
  onExportCSV: () => void;
  hapticsEnabled: boolean;
}

export default function SettingsView({
  settings,
  onUpdateSettings,
  onResetDatabase,
  onImportBackup,
  onExportJSON,
  onExportCSV,
  hapticsEnabled,
}: SettingsViewProps) {
  
  const handleToggleDarkMode = () => {
    triggerHaptic('double', hapticsEnabled);
    const newValue = !settings.darkMode;
    onUpdateSettings({ darkMode: newValue });

    // Instantly append class dark to html or body
    if (newValue) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleToggleReminders = () => {
    triggerHaptic('double', hapticsEnabled);
    onUpdateSettings({ dailyReminders: !settings.dailyReminders });
  };

  const handleToggleHaptic = () => {
    const newValue = !settings.hapticFeedback;
    // Trigger vibration before changing to warn/notify
    triggerHaptic('success', newValue);
    onUpdateSettings({ hapticFeedback: newValue });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      triggerHaptic('success', hapticsEnabled);
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const contents = event.target?.result as string;
          onImportBackup(contents);
          alert('Success: Database restored from JSON backup package.');
        } catch (err) {
          alert('Error: Invalid backup file specified.');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div id="settings-preferences-view" className="space-y-8 animate-fade-in max-w-lg mx-auto pb-12">
      
      {/* Settings Screen Header matches screenshot 4 */}
      <div className="flex justify-between items-baseline border-b pb-4 border-neutral-200 dark:border-neutral-800">
        <h1 className="text-4xl font-extrabold tracking-tight font-sans text-neutral-950 dark:text-neutral-50 flex items-center">
          .log
        </h1>
        <span className="font-mono text-xs uppercase text-neutral-400">Settings_v1.0</span>
      </div>

      {/* 1. APPEARANCE SEGMENT */}
      <div className="space-y-3">
        <div className="flex items-center space-x-2 text-neutral-500">
          <span className="text-sm">•</span>
          <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-neutral-500">Appearance</span>
        </div>

        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 hover:border-black dark:hover:border-white transition-all shadow-sm">
          <div className="flex justify-between items-center">
            <div className="space-y-0.5">
              <h4 className="font-bold text-sm tracking-tight text-neutral-950 dark:text-neutral-50">Dark Mode</h4>
              <p className="text-xs text-neutral-400">Switch between light and dark interfaces</p>
            </div>
            
            {/* Minimalist Switch Toggle slider */}
            <button
              onClick={handleToggleDarkMode}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors outline-none cursor-pointer ${
                settings.darkMode ? 'bg-black text-white border border-white dark:bg-white dark:text-black' : 'bg-neutral-200 border border-neutral-300'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                  settings.darkMode ? 'translate-x-5 bg-black dark:bg-neutral-950' : 'bg-white'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* 2. PREFERENCES SEGMENT */}
      <div className="space-y-3">
        <div className="flex items-center space-x-2 text-neutral-500">
          <span className="text-sm">•</span>
          <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-neutral-500">Preferences</span>
        </div>

        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-850 rounded-xl divide-y divide-neutral-100 dark:divide-neutral-900 shadow-sm">
          
          {/* Daily Reminders card */}
          <div className="p-5 flex justify-between items-center">
            <div className="space-y-0.5">
              <h4 className="font-bold text-sm tracking-tight">Daily Reminders</h4>
              <p className="text-xs text-neutral-400">Prompt to log active focus hours at 8:00 PM</p>
            </div>
            
            <button
              onClick={handleToggleReminders}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors outline-none cursor-pointer ${
                settings.dailyReminders ? 'bg-black dark:bg-white' : 'bg-neutral-200'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                  settings.dailyReminders ? 'translate-x-5 bg-white dark:bg-black' : 'bg-white'
                }`}
              />
            </button>
          </div>

          {/* Reminder Time setting card with time picker input */}
          <div className="p-5 flex justify-between items-center">
            <div className="space-y-0.5">
              <h4 className="font-bold text-sm tracking-tight">Reminder Time</h4>
              <p className="text-xs text-neutral-400">Set daily reminder notification hour</p>
            </div>

            <input
              type="time"
              value={settings.reminderTime}
              onChange={(e) => {
                triggerHaptic('double', hapticsEnabled);
                onUpdateSettings({ reminderTime: e.target.value });
              }}
              className="bg-black dark:bg-neutral-900 border border-neutral-800 dark:border-neutral-700 text-white font-mono text-xs font-semibold px-3 py-1.5 rounded-lg focus:outline-none"
            />
          </div>

          {/* Tactile Chime Feedback Toggle card (Haptic indicator) */}
          <div className="p-5 flex justify-between items-center">
            <div className="space-y-0.5">
              <h4 className="font-bold text-sm tracking-tight">Haptic Sound Feedback</h4>
              <p className="text-xs text-neutral-400">Play mechanical clicks & trigger device vibrations</p>
            </div>

            <button
              onClick={handleToggleHaptic}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors outline-none cursor-pointer ${
                settings.hapticFeedback ? 'bg-black dark:bg-white' : 'bg-neutral-200'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                  settings.hapticFeedback ? 'translate-x-5 bg-white dark:bg-black' : 'bg-white'
                }`}
              />
            </button>
          </div>

        </div>
      </div>

      {/* 3. DATA MANAGEMENT SEGMENT */}
      <div className="space-y-3">
        <div className="flex items-center space-x-2 text-neutral-500">
          <span className="text-sm">•</span>
          <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-neutral-500">Data Management</span>
        </div>

        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 space-y-5 shadow-sm">
          
          {/* Mock Backup Cloud matches screenshot 4 */}
          <div className="flex justify-between items-start">
            <div className="space-y-0.5">
              <h4 className="font-bold text-sm tracking-tight">Backup Cloud</h4>
              <p className="text-xs text-neutral-400">Sync your local logs to the secure web vault</p>
            </div>
            <button
              onClick={() => {
                triggerHaptic('success', hapticsEnabled);
                alert('Local cloud backup created successfully! All files synced.');
              }}
              className="px-4 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg font-mono text-xs hover:border-black dark:hover:border-white transition cursor-pointer active:scale-95"
            >
              Backup Cloud
            </button>
          </div>

          {/* Upload Restore matches screenshot 4 */}
          <div className="flex justify-between items-start pt-3 border-t border-neutral-100 dark:border-neutral-900">
            <div className="space-y-0.5">
              <h4 className="font-bold text-sm tracking-tight">Restore Data</h4>
              <p className="text-xs text-neutral-400">Recover database from a previous snapshot file</p>
            </div>
            
            <label className="px-4 py-2 border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 rounded-lg font-mono text-xs hover:border-black dark:hover:border-white transition cursor-pointer inline-block active:scale-95">
              <span>Restore Data</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>
          </div>

          {/* Export Grid Area matches screenshot 4 style */}
          <div className="pt-4 border-t border-neutral-100 dark:border-neutral-900 space-y-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">Export As</span>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                onClick={() => {
                  triggerHaptic('success', hapticsEnabled);
                  window.print();
                }}
                className="py-3 border border-neutral-250 dark:border-neutral-800 rounded-lg hover:border-black dark:hover:border-white text-center font-mono text-xs font-bold bg-neutral-50 dark:bg-neutral-950/40 active:scale-95 transition cursor-pointer"
              >
                PDF
              </button>
              <button
                onClick={() => {
                  triggerHaptic('success', hapticsEnabled);
                  onExportCSV();
                }}
                className="py-3 border border-neutral-250 dark:border-neutral-800 rounded-lg hover:border-black dark:hover:border-white text-center font-mono text-xs font-bold bg-neutral-50 dark:bg-neutral-950/40 active:scale-95 transition cursor-pointer"
              >
                CSV
              </button>
              <button
                onClick={onExportJSON}
                className="py-3 border border-neutral-250 dark:border-neutral-800 rounded-lg hover:border-black dark:hover:border-white text-center font-mono text-xs font-bold bg-neutral-50 dark:bg-neutral-950/40 active:scale-95 transition cursor-pointer"
              >
                JSON
              </button>
            </div>
          </div>

          {/* Danger zone to clear local state */}
          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-900 flex justify-between items-center">
            <div className="space-y-0.5">
              <h4 className="font-bold text-xs text-red-500 uppercase font-mono">Factory Reset</h4>
              <p className="text-[10px] text-neutral-400">Obliterate all logs permanently and restore defaults</p>
            </div>
            <button
              onClick={() => {
                triggerHaptic('warning', hapticsEnabled);
                if (confirm('Critical: Are you absolutely sure you want to hard reset the database and delete all timeline logs? This cannot be undone.')) {
                  onResetDatabase();
                  triggerHaptic('click', hapticsEnabled);
                }
              }}
              className="px-3 py-1.5 border border-red-300 dark:border-red-950 hover:bg-red-50/10 text-red-600 dark:text-red-400 rounded-lg font-mono text-[10px] transition cursor-pointer"
            >
              Reset All
            </button>
          </div>

        </div>
      </div>

      {/* 4. SYSTEM INFORMATION SEGMENT matches screenshot 4 */}
      <div className="space-y-3">
        <div className="flex items-center space-x-2 text-neutral-500">
          <span className="text-sm">•</span>
          <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-neutral-500">System</span>
        </div>

        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-sm">
          
          {/* Professional version branding */}
          <div className="flex space-x-4 items-center mb-6">
            <div className="w-12 h-12 rounded-xl bg-black dark:bg-white text-white dark:text-black flex flex-col items-center justify-center font-extrabold tracking-tighter text-lg font-sans shadow">
              .l
            </div>
            <div>
              <h3 className="font-bold text-sm text-neutral-950 dark:text-neutral-50 flex items-center">
                .log Professional
              </h3>
              <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">Version 2026.1.0-alpha</p>
            </div>
          </div>

          {/* Legal document buttons */}
          <div className="space-y-1">
            <a
              href="#privacy"
              onClick={(e) => { e.preventDefault(); triggerHaptic('click', hapticsEnabled); }}
              className="flex justify-between items-center py-2.5 text-xs text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white border-b border-neutral-100 dark:border-neutral-900 transition"
            >
              <span>Privacy Policy</span>
              <ExternalLink size={12} className="text-neutral-450" />
            </a>

            <a
              href="#terms"
              onClick={(e) => { e.preventDefault(); triggerHaptic('click', hapticsEnabled); }}
              className="flex justify-between items-center py-2.5 text-xs text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white border-b border-neutral-100 dark:border-neutral-900 transition"
            >
              <span>Terms of Service</span>
              <ExternalLink size={12} className="text-neutral-450" />
            </a>

            <a
              href="#licenses"
              onClick={(e) => { e.preventDefault(); triggerHaptic('click', hapticsEnabled); }}
              className="flex justify-between items-center py-2.5 text-xs text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white border-b border-neutral-100 dark:border-neutral-900 transition"
            >
              <span>Licenses Agreement</span>
              <ExternalLink size={12} className="text-neutral-450" />
            </a>
          </div>

          {/* Branding Motto Footer matches screenshot 4 */}
          <div className="mt-8 text-center bg-neutral-50 dark:bg-neutral-900/40 py-2.5 rounded-lg border border-neutral-100 dark:border-neutral-850">
            <p className="font-mono text-[9px] text-neutral-450 uppercase tracking-widest">
              Engineered for focus. Built for speed.
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}
