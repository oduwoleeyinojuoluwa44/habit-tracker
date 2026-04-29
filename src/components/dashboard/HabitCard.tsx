'use client';

import React, { useState } from 'react';
import { Habit } from '@/types/habit';
import { getHabitSlug } from '@/lib/slug';
import { calculateCurrentStreak } from '@/lib/streaks';
import { toggleHabitCompletion } from '@/lib/habits';
import { storage } from '@/lib/storage';
import { validateHabitName } from '@/lib/validators';

interface Props {
  habit: Habit;
  onUpdate: () => void;
}

export const HabitCard: React.FC<Props> = ({ habit, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [name, setName] = useState(habit.name);
  const [description, setDescription] = useState(habit.description);
  const [error, setError] = useState<string | null>(null);

  const slug = getHabitSlug(habit.name);
  const streak = calculateCurrentStreak(habit.completions);
  const today = new Date().toISOString().split('T')[0];
  const isCompletedToday = habit.completions.includes(today);

  const handleToggle = () => {
    const updatedHabit = toggleHabitCompletion(habit, today);
    const allHabits = storage.getHabits();
    const index = allHabits.findIndex(h => h.id === habit.id);
    if (index !== -1) {
      allHabits[index] = updatedHabit;
      storage.saveHabits(allHabits);
      onUpdate();
    }
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateHabitName(name);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    const allHabits = storage.getHabits();
    const index = allHabits.findIndex(h => h.id === habit.id);
    if (index !== -1) {
      allHabits[index] = {
        ...habit,
        name: validation.value,
        description: description.trim(),
      };
      storage.saveHabits(allHabits);
      setIsEditing(false);
      onUpdate();
    }
  };

  const handleDelete = () => {
    const allHabits = storage.getHabits();
    const filteredHabits = allHabits.filter(h => h.id !== habit.id);
    storage.saveHabits(filteredHabits);
    onUpdate();
  };

  if (isEditing) {
    return (
      <div className="fixed inset-0 bg-on-surface/40 backdrop-blur-sm z-[100] flex items-end justify-center sm:items-center p-4">
        <form onSubmit={handleEdit} className="bg-white w-full max-w-md rounded-2xl p-8 shadow-2xl flex flex-col gap-6">
          <h2 className="font-lexend text-2xl font-bold text-on-surface">Edit Habit</h2>
          {error && <div className="bg-error-container text-on-error-container p-3 rounded-lg text-sm">{error}</div>}
          
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase ml-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              placeholder="Habit Name"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase ml-1">Description (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field resize-none h-24"
              placeholder="Description"
            />
          </div>

          <div className="flex gap-4">
            <button type="submit" className="btn-primary flex-1">Save Changes</button>
            <button type="button" onClick={() => setIsEditing(false)} className="bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold py-3 px-6 rounded-lg transition-all flex-1">Cancel</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <>
      <div 
        data-testid={`habit-card-${slug}`} 
        className={`card flex items-center justify-between transition-all active:scale-[0.99] ${
          isCompletedToday ? 'bg-[#f0fdf4] border-primary-container/50' : ''
        }`}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={handleToggle}
            data-testid={`habit-complete-${slug}`}
            className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all ${
              isCompletedToday 
                ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20' 
                : 'border-outline-variant text-transparent hover:border-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[24px]">check</span>
          </button>

          <div>
            <h3 className={`font-lexend text-lg font-bold text-on-surface ${isCompletedToday ? 'line-through opacity-50' : ''}`}>
              {habit.name}
            </h3>
            {habit.description && (
              <p className={`text-sm text-on-surface-variant mb-1 ${isCompletedToday ? 'opacity-30' : ''}`}>
                {habit.description}
              </p>
            )}
            <div className="flex items-center gap-3 mt-1">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase ${
                isCompletedToday ? 'bg-primary/10 text-primary' : 'bg-surface-container-high text-on-surface-variant'
              }`}>
                Daily
              </span>
              <span className="flex items-center gap-1 text-sm font-bold text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px] text-tertiary-container" style={{ fontVariationSettings: "'FILL' 1" }}>
                  local_fire_department
                </span>
                <span data-testid={`habit-streak-${slug}`}>{streak}</span> days
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsEditing(true)}
            data-testid={`habit-edit-${slug}`}
            className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">edit</span>
          </button>
          <button
            onClick={() => setIsDeleting(true)}
            data-testid={`habit-delete-${slug}`}
            className="w-10 h-10 rounded-full flex items-center justify-center text-error hover:bg-error-container transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">delete</span>
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {isDeleting && (
        <div className="fixed inset-0 bg-on-surface/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl p-8 shadow-2xl text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-error-container text-error rounded-full flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-[32px]">delete</span>
            </div>
            <h2 className="font-lexend text-xl font-bold text-on-surface mb-2">Delete Habit?</h2>
            <p className="text-on-surface-variant text-sm mb-8">This will permanently remove your habit and all its history. This action cannot be undone.</p>
            <div className="flex gap-4 w-full">
              <button 
                onClick={() => setIsDeleting(false)}
                className="flex-1 py-3 font-semibold text-on-surface bg-surface-container rounded-lg hover:bg-surface-container-high transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleDelete}
                data-testid="confirm-delete-button"
                className="flex-1 py-3 font-semibold text-white bg-error rounded-lg hover:brightness-110 transition-colors shadow-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
