export type ActivityCategory = 'Work' | 'Study' | 'Break' | 'Personal' | 'Other';

export interface ActivityCategoryConfig {
  name: ActivityCategory;
  icon: string; // Lucide icon name or description
  label: string;
}

export interface ActivityLog {
  id: string;
  title: string;
  category: ActivityCategory;
  description: string;
  startTime: string; // ISO string or time string e.g. "12:00 PM"
  duration: number; // in minutes
  tags: string[];
  date: string; // YYYY-MM-DD
  isFocused?: boolean; // FOCUSED vs REST, etc.
}

export interface ActiveSession {
  id: string;
  title: string;
  category: ActivityCategory;
  description: string;
  startTime: string; // ISO string
  elapsedSeconds: number;
  tags: string[];
}

export interface AppSettings {
  darkMode: boolean;
  dailyReminders: boolean;
  reminderTime: string; // e.g. "20:00"
  hapticFeedback: boolean; // sound/vibration click feedback
  dailyStepGoal: number; // custom addition
  volumeLevel: number; // audio feedback level
}
