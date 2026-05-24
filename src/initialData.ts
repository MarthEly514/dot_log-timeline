import { ActivityLog, AppSettings } from './types';

export const INITIAL_LOGS: ActivityLog[] = [
  {
    id: '1',
    title: 'Work',
    category: 'Work',
    description: 'Deep work session: Sprint planning and architecture review.',
    startTime: '10:00 AM',
    duration: 60,
    tags: ['sprint', 'architecture', 'planning'],
    date: '2026-05-22',
    isFocused: true,
  },
  {
    id: '2',
    title: 'Break',
    category: 'Break',
    description: 'Midday screen break & walk.',
    startTime: '11:00 AM',
    duration: 30,
    tags: ['rest', 'stretch'],
    date: '2026-05-22',
    isFocused: false,
  },
  {
    id: '3',
    title: 'UI Design Refactor',
    category: 'Work',
    description: 'Polishing minimalist typography guidelines and haptic trigger setups.',
    startTime: '09:00 AM',
    duration: 150, // 2:30:00
    tags: ['project-log', 'design'],
    date: '2026-05-23',
    isFocused: true,
  },
  {
    id: '4',
    title: 'Coffee & Reading',
    category: 'Break',
    description: 'Reading architectural review paper with manual drip coffee.',
    startTime: '11:30 AM',
    duration: 45, // 00:45:00
    tags: ['personal', 'coffee'],
    date: '2026-05-23',
    isFocused: false,
  },
  {
    id: '5',
    title: 'Frontend Architecture',
    category: 'Work',
    description: 'Setting up main state machine and rendering performance loops.',
    startTime: '12:15 PM',
    duration: 210, // 3:30:00
    tags: ['client-project', 'architecture'],
    date: '2026-05-23',
    isFocused: true,
  }
];

export const DEFAULT_SETTINGS: AppSettings = {
  darkMode: false,
  dailyReminders: true,
  reminderTime: '20:00',
  hapticFeedback: true,
  dailyStepGoal: 8, // 8hrs of focused tracker
  volumeLevel: 50,
};
