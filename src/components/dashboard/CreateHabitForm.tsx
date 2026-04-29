'use client';

import React, { useState } from 'react';
import { storage } from '@/lib/storage';
import { v4 as uuidv4 } from 'uuid';
import { validateHabitName } from '@/lib/validators';
import { Habit } from '@/types/habit';

interface Props {
  onHabitCreated: () => void;
}

export const CreateHabitForm: React.FC<Props> = ({ onHabitCreated }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateHabitName(name);
    
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    const session = storage.getSession();
    if (!session) return;

    const newHabit: Habit = {
      id: uuidv4(),
      userId: session.userId,
      name: validation.value,
      description: description.trim(),
      frequency: 'daily',
      createdAt: new Date().toISOString(),
      completions: [],
    };

    const allHabits = storage.getHabits();
    allHabits.push(newHabit);
    storage.saveHabits(allHabits);

    setName('');
    setDescription('');
    setError(null);
    setIsOpen(false);
    onHabitCreated();
  };

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-24 right-6 md:bottom-12 md:right-[calc(50%-320px+24px)] z-40">
        <button
          onClick={() => setIsOpen(true)}
          data-testid="create-habit-button"
          className="w-14 h-14 bg-primary text-white rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/30 hover:brightness-110 active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined text-[28px]">add</span>
        </button>
      </div>

      {/* Create Habit Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-on-surface/40 backdrop-blur-sm z-[100] flex items-end justify-center sm:items-center p-4">
          <div 
            data-testid="habit-form"
            className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-2xl p-8 shadow-2xl flex flex-col gap-6 relative"
          >
            <div className="w-12 h-1 bg-surface-variant rounded-full mx-auto -mt-4 mb-4 sm:hidden"></div>
            
            <div className="flex justify-between items-center">
              <h2 className="font-lexend text-2xl font-bold text-on-surface">New Habit</h2>
              <button 
                onClick={() => setIsOpen(false)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              {error && <div className="bg-error-container text-on-error-container p-3 rounded-lg text-sm">{error}</div>}
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase ml-1">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  data-testid="habit-name-input"
                  className="input-field"
                  placeholder="e.g. Drink Water"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase ml-1">Description (Optional)</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  data-testid="habit-description-input"
                  className="input-field resize-none h-24"
                  placeholder="Why are you building this habit?"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase ml-1">Frequency</label>
                <select
                  data-testid="habit-frequency-select"
                  defaultValue="daily"
                  className="input-field bg-surface-container appearance-none opacity-50"
                  disabled
                >
                  <option value="daily">Every day</option>
                </select>
              </div>

              <button
                type="submit"
                data-testid="habit-save-button"
                className="btn-primary mt-2"
              >
                Save Habit
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
