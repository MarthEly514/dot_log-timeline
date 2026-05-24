import React, { useState } from 'react';
import { ActivityCategory, ActivityLog } from '../types';
import { triggerHaptic } from './HapticFeedback';
import { Clock, Tag, X, FileEdit, Plus, Sparkles, Coffee, Briefcase, GraduationCap, User } from 'lucide-react';

interface LogActivityViewProps {
  onSaveLog: (log: Omit<ActivityLog, 'id'>) => void;
  onDuplicatePrevious: () => void;
  selectedDate: string;
  hapticsEnabled: boolean;
}

export default function LogActivityView({
  onSaveLog,
  onDuplicatePrevious,
  selectedDate,
  hapticsEnabled,
}: LogActivityViewProps) {
  // Main form states
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('12:00 PM');
  const [duration, setDuration] = useState(25); // matching screenshot 2 (initial 25m)
  const [category, setCategory] = useState<ActivityCategory>('Work');
  const [description, setDescription] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(['deepwork', 'project-alpha']);

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (tagInput.trim()) {
      const cleanTag = tagInput.trim().toLowerCase().replace(/#/g, '');
      if (!tags.includes(cleanTag)) {
        triggerHaptic('double', hapticsEnabled);
        setTags([...tags, cleanTag]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (indexToRemove: number) => {
    triggerHaptic('click', hapticsEnabled);
    setTags(tags.filter((_, idx) => idx !== indexToRemove));
  };

  const handleQuickAdd = (mins: number) => {
    triggerHaptic('double', hapticsEnabled);
    setDuration((prev) => Math.max(0, prev + mins));
  };

  const handleResetDuration = () => {
    triggerHaptic('warning', hapticsEnabled);
    setDuration(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      triggerHaptic('warning', hapticsEnabled);
      alert('Please specify a title or activity focus name.');
      return;
    }

    triggerHaptic('success', hapticsEnabled);
    onSaveLog({
      title: title.trim(),
      category,
      description: description.trim(),
      startTime,
      duration,
      tags,
      date: selectedDate,
    });

    // Reset Form
    setTitle('');
    setDescription('');
    setDuration(25);
    setTags(['deepwork', 'project-alpha']);
  };

  const handleDuplicate = () => {
    triggerHaptic('success', hapticsEnabled);
    onDuplicatePrevious();
  };

  return (
    <div id="log-activity-form" className="space-y-8 animate-fade-in max-w-lg mx-auto pb-8">
      
      {/* Top Header Labeling matches screenshot 2 */}
      <div>
        <span className="font-mono text-[10px] uppercase font-bold text-neutral-400 tracking-widest block">Entry Creation</span>
        <h1 className="text-3xl font-extrabold tracking-tighter text-black dark:text-white mt-1">log.activity</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title Input field */}
        <div className="space-y-2">
          <label className="block text-xs uppercase font-mono text-neutral-500 font-bold tracking-wider">Activity Name / Focus Area</label>
          <input
            type="text"
            placeholder="e.g. Code database migrations, Workout"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-850 rounded-xl px-4 py-3 text-sm text-neutral-950 dark:text-neutral-50 focus:outline-none focus:border-black dark:focus:border-white focus:ring-1 focus:ring-black dark:focus:ring-white transition"
            required
          />
        </div>

        {/* Start Time block */}
        <div className="space-y-2">
          <label className="block text-xs uppercase font-mono text-neutral-500 font-bold tracking-wider">Start Time</label>
          <div className="relative">
            <input
              type="text"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              placeholder="12:00 PM"
              className="w-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-850 rounded-xl pl-4 pr-10 py-3 text-sm text-neutral-900 dark:text-neutral-100 font-mono tracking-wide focus:outline-none focus:border-black"
            />
            <Clock size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
          </div>
        </div>

        {/* Duration Gauge widget */}
        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-baseline">
            <span className="text-xs uppercase font-mono text-neutral-400 tracking-wider">Current Duration</span>
            <div className="flex items-baseline space-x-1">
              <span className="text-3xl font-extrabold font-mono tracking-tight text-black dark:text-white">{duration}</span>
              <span className="text-sm font-mono text-neutral-400">min</span>
            </div>
          </div>

          {/* Slider trigger */}
          <div className="pt-2">
            <input
              type="range"
              min="0"
              max="240"
              step="5"
              value={duration}
              onChange={(e) => {
                triggerHaptic('double', hapticsEnabled);
                setDuration(parseInt(e.target.value));
              }}
              className="w-full h-1 bg-neutral-200 dark:bg-neutral-850 rounded-lg appearance-none cursor-pointer accent-black dark:accent-white"
            />
          </div>

          {/* Quick additions matches screenshot 2 */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase text-neutral-400 tracking-wider block">Quick Add (Minutes)</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleQuickAdd(10)}
                className="font-mono text-xs border border-neutral-300 dark:border-neutral-800 hover:border-black dark:hover:border-white bg-white dark:bg-black rounded-full px-3 py-1 text-neutral-800 dark:text-neutral-200 cursor-pointer active:scale-95 transition"
              >
                +10
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdd(15)}
                className="font-mono text-xs border border-neutral-300 dark:border-neutral-800 hover:border-black dark:hover:border-white bg-white dark:bg-black rounded-full px-3 py-1 text-neutral-800 dark:text-neutral-200 cursor-pointer active:scale-95 transition"
              >
                +15
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdd(30)}
                className="font-mono text-xs border border-neutral-300 dark:border-neutral-800 hover:border-black dark:hover:border-white bg-white dark:bg-black rounded-full px-3 py-1 text-neutral-800 dark:text-neutral-200 cursor-pointer active:scale-95 transition"
              >
                +30
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdd(60)}
                className="font-mono text-xs border border-neutral-300 dark:border-neutral-800 hover:border-black dark:hover:border-white bg-white dark:bg-black rounded-full px-3 py-1 text-neutral-800 dark:text-neutral-200 cursor-pointer active:scale-95 transition"
              >
                +60
              </button>
              <button
                type="button"
                onClick={handleResetDuration}
                className="font-mono text-xs border border-dashed border-red-300 dark:border-red-950 bg-red-50/20 dark:bg-red-950/10 hover:bg-red-100 text-red-600 dark:text-red-400 rounded-full px-3 py-1 cursor-pointer active:scale-95 transition"
              >
                RESET
              </button>
            </div>
          </div>
        </div>

        {/* Category Choice Grid */}
        <div className="space-y-2">
          <label className="block text-xs uppercase font-mono text-neutral-500 font-bold tracking-wider">Category</label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'Work', label: 'Work', icon: Briefcase },
              { id: 'Study', label: 'Study', icon: GraduationCap },
              { id: 'Break', label: 'Break', icon: Coffee },
              { id: 'Personal', label: 'Personal', icon: User },
            ].map((cat) => {
              const isSelected = category === cat.id;
              const IconComp = cat.icon;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('double', hapticsEnabled);
                    setCategory(cat.id as ActivityCategory);
                  }}
                  className={`flex flex-col items-start justify-between p-4 rounded-xl border-2 text-left cursor-pointer transition-all duration-200 h-24 ${
                    isSelected
                      ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white shadow-md font-semibold'
                      : 'bg-white dark:bg-neutral-950 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-850 hover:border-neutral-400 dark:hover:border-neutral-700'
                  }`}
                >
                  <IconComp size={20} className={isSelected ? 'text-white dark:text-black' : 'text-neutral-400'} />
                  <div>
                    <span className="block text-xs font-mono tracking-widest uppercase text-neutral-400">{cat.id}</span>
                    <span className="block text-sm pt-0.5">{cat.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Description textbox matches screenshot 2 */}
        <div className="space-y-2">
          <label className="block text-xs uppercase font-mono text-neutral-500 font-bold tracking-wider">Description</label>
          <textarea
            placeholder="What are you focusing on?"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-850 rounded-xl p-4 text-sm text-neutral-950 dark:text-neutral-50 focus:outline-none focus:border-black dark:focus:border-white transition placeholder:text-neutral-400"
          />
        </div>

        {/* Tags Block matches screenshot 2 */}
        <div className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-205 dark:border-neutral-850 rounded-xl p-4 space-y-3">
          <span className="text-xs font-mono uppercase text-neutral-500 tracking-wider block">Tag Markers</span>
          
          {/* List of active tags with beautiful X delete buttons */}
          <div className="flex flex-wrap gap-1.5 min-h-[1.5rem]">
            {tags.map((tag, idx) => (
              <span
                key={tag}
                className="inline-flex items-center font-mono text-xs bg-black dark:bg-white text-white dark:text-black rounded-full px-2.5 py-0.5 space-x-1 hover:opacity-90"
              >
                <span>#{tag}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTag(idx)}
                  className="hover:bg-neutral-800 dark:hover:bg-neutral-200 rounded-full p-0.5 w-4.5 h-4.5 flex items-center justify-center cursor-pointer ml-1"
                >
                  <X size={10} className="stroke-white dark:stroke-black" />
                </button>
              </span>
            ))}
          </div>

          {/* Inline Add tag input */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add tag..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              className="flex-1 bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-neutral-900 focus:outline-none placeholder:text-neutral-400"
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-700 rounded-lg p-2 flex items-center justify-center cursor-pointer"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>

        {/* Interactive Submit & Duplication trigger buttons matches screenshot 2 */}
        <div className="space-y-3 pt-4">
          <button
            type="submit"
            className="w-full bg-black dark:bg-white text-white dark:text-black font-bold uppercase rounded-xl py-3.5 flex items-center justify-center space-x-2 shadow-sm hover:opacity-95 active:scale-95 transition duration-155 cursor-pointer text-sm"
          >
            <FileEdit size={14} />
            <span>Save Entry</span>
          </button>

          <button
            type="button"
            onClick={handleDuplicate}
            className="w-full bg-neutral-200 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-850 font-semibold rounded-xl py-3.5 flex items-center justify-center space-x-2 active:scale-95 transition duration-155 cursor-pointer text-sm"
          >
            <Sparkles size={14} className="text-neutral-500" />
            <span>Duplicate Previous Entry</span>
          </button>
        </div>

      </form>

    </div>
  );
}
