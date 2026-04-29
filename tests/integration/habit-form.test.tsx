import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CreateHabitForm } from '@/components/dashboard/CreateHabitForm';
import { HabitCard } from '@/components/dashboard/HabitCard';
import { storage } from '@/lib/storage';
import { Habit } from '@/types/habit';

// Mock useRouter
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

const mockOnUpdate = vi.fn();

describe('habit form', () => {
  beforeEach(() => {
    storage.clear();
    mockOnUpdate.mockClear();
    storage.setSession({ userId: 'user1', email: 'test@example.com' });
  });

  it('shows a validation error when habit name is empty', async () => {
    render(<CreateHabitForm onHabitCreated={mockOnUpdate} />);
    
    fireEvent.click(screen.getByTestId('create-habit-button'));
    fireEvent.click(screen.getByTestId('habit-save-button'));

    expect(await screen.findByText('Habit name is required')).toBeInTheDocument();
  });

  it('creates a new habit and renders it in the list', async () => {
    render(<CreateHabitForm onHabitCreated={mockOnUpdate} />);
    
    fireEvent.click(screen.getByTestId('create-habit-button'));
    fireEvent.change(screen.getByTestId('habit-name-input'), { target: { value: 'New Habit' } });
    fireEvent.click(screen.getByTestId('habit-save-button'));

    expect(mockOnUpdate).toHaveBeenCalled();
    const habits = storage.getHabits();
    expect(habits).toHaveLength(1);
    expect(habits[0].name).toBe('New Habit');
  });

  it('edits an existing habit and preserves immutable fields', async () => {
    const habit: Habit = {
      id: '1',
      userId: 'user1',
      name: 'Old Name',
      description: 'Old Desc',
      frequency: 'daily',
      createdAt: '2024-01-01',
      completions: ['2024-01-01'],
    };
    storage.saveHabits([habit]);

    render(<HabitCard habit={habit} onUpdate={mockOnUpdate} />);
    
    fireEvent.click(screen.getByTestId('habit-edit-old-name'));
    fireEvent.change(screen.getByPlaceholderText('Habit Name'), { target: { value: 'New Name' } });
    fireEvent.click(screen.getByText('Save Changes'));

    expect(mockOnUpdate).toHaveBeenCalled();
    const habits = storage.getHabits();
    expect(habits[0].name).toBe('New Name');
    expect(habits[0].id).toBe('1');
    expect(habits[0].userId).toBe('user1');
    expect(habits[0].createdAt).toBe('2024-01-01');
    expect(habits[0].completions).toEqual(['2024-01-01']);
  });

  it('deletes a habit only after explicit confirmation', async () => {
    const habit: Habit = {
      id: '1',
      userId: 'user1',
      name: 'Delete Me',
      description: '',
      frequency: 'daily',
      createdAt: '',
      completions: [],
    };
    storage.saveHabits([habit]);

    render(<HabitCard habit={habit} onUpdate={mockOnUpdate} />);
    
    fireEvent.click(screen.getByTestId('habit-delete-delete-me'));
    expect(screen.queryByTestId('confirm-delete-button')).toBeInTheDocument();
    
    fireEvent.click(screen.getByTestId('confirm-delete-button'));
    expect(mockOnUpdate).toHaveBeenCalled();
    expect(storage.getHabits()).toHaveLength(0);
  });

  it('toggles completion and updates the streak display', async () => {
    const habit: Habit = {
      id: '1',
      userId: 'user1',
      name: 'Streak Habit',
      description: '',
      frequency: 'daily',
      createdAt: '',
      completions: [],
    };
    storage.saveHabits([habit]);

    const { rerender } = render(<HabitCard habit={habit} onUpdate={mockOnUpdate} />);
    
    const toggleBtn = screen.getByTestId('habit-complete-streak-habit');
    fireEvent.click(toggleBtn);

    expect(mockOnUpdate).toHaveBeenCalled();
    
    // Re-render with updated data from storage
    const updatedHabit = storage.getHabits()[0];
    rerender(<HabitCard habit={updatedHabit} onUpdate={mockOnUpdate} />);
    
    const streakElement = screen.getByTestId('habit-streak-streak-habit');
    expect(streakElement.textContent).toBe('1');
  });
});
