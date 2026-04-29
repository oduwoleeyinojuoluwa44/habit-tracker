'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { storage } from '@/lib/storage';
import { Habit } from '@/types/habit';
import { HabitCard } from '@/components/dashboard/HabitCard';
import { CreateHabitForm } from '@/components/dashboard/CreateHabitForm';
import { Session } from '@/types/auth';

export default function DashboardPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const activeSession = storage.getSession();

    const allHabits = storage.getHabits();
    const filteredHabits = activeSession
      ? allHabits.filter((h) => h.userId === activeSession.userId)
      : [];

    // #region agent log
    fetch('http://127.0.0.1:7762/ingest/2cead114-fa7c-4453-a1ae-82949dd38aec', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Debug-Session-Id': '16603d',
      },
      body: JSON.stringify({
        sessionId: '16603d',
        runId: 'pre',
        hypothesisId: 'H2',
        location: 'src/app/dashboard/page.tsx:useEffect/sessionLoad',
        message: 'Dashboard loaded; session and habit counts',
        data: {
          hasSession: !!activeSession,
          userId: activeSession?.userId ?? null,
          allHabitsCount: allHabits.length,
          filteredHabitsCount: filteredHabits.length,
        },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion

    if (!activeSession) {
      router.replace('/login');
      return;
    }

    setSession(activeSession);
    setHabits(filteredHabits);
    setLoading(false);
  }, [router, pathname]);

  const refreshHabits = () => {
    const active = storage.getSession();
    if (active) {
      const allHabits = storage.getHabits();
      setHabits(allHabits.filter(h => h.userId === active.userId));
    } else {
      setHabits([]);
    }
  };

  const handleLogout = () => {
    const beforeSession = storage.getSession();
    storage.setSession(null);
    const afterSession = storage.getSession();

    // #region agent log
    fetch('http://127.0.0.1:7762/ingest/2cead114-fa7c-4453-a1ae-82949dd38aec', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Debug-Session-Id': '16603d',
      },
      body: JSON.stringify({
        sessionId: '16603d',
        runId: 'pre',
        hypothesisId: 'H3',
        location: 'src/app/dashboard/page.tsx:handleLogout',
        message: 'Logout clicked; session mutation and target',
        data: {
          beforeHasSession: !!beforeSession,
          beforeUserId: beforeSession?.userId ?? null,
          afterHasSession: !!afterSession,
          target: '/login',
        },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion

    try {
      router.replace('/login');
      setTimeout(() => {
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }, 250);
    } catch (err) {
      if (typeof window !== 'undefined') window.location.href = '/login';
    }
  };

  if (loading || !session) return null;

  return (
    <div data-testid="dashboard-page" className="min-h-screen bg-surface flex flex-col font-sans antialiased">
      {/* TopAppBar */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-surface-variant z-40 flex items-center justify-between px-6">
        <div className="font-lexend text-xl font-bold tracking-tight text-on-surface">HabitPulse</div>
        <div className="flex items-center gap-4">
          <button className="w-10 h-10 rounded-full flex items-center justify-center text-primary hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <button 
            onClick={handleLogout}
            data-testid="auth-logout-button"
            className="w-10 h-10 rounded-full flex items-center justify-center text-primary hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined">logout</span>
          </button>
          <div className="w-8 h-8 rounded-full bg-surface-container-high overflow-hidden border border-outline-variant">
            <img 
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Lucky" 
              alt="Avatar" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow pt-24 pb-32 px-6 max-w-2xl mx-auto w-full">
        <div className="mb-8">
          <h1 className="font-lexend text-3xl font-bold text-on-surface mb-1">Today's Focus</h1>
          <p className="text-on-surface-variant font-medium">Stay consistent, you're doing great.</p>
        </div>

        {/* Date Scroller (Static for UI) */}
        <div className="flex overflow-x-auto gap-3 pb-4 mb-8 no-scrollbar snap-x">
          {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((day, i) => (
            <div 
              key={day} 
              className={`snap-start flex flex-col items-center min-w-[64px] p-3 rounded-2xl border transition-all ${
                i === 1 
                  ? 'bg-primary-container text-on-primary-container border-primary-container shadow-lg shadow-primary-container/20' 
                  : 'bg-surface-container-lowest text-on-surface-variant border-surface-variant'
              }`}
            >
              <span className="text-[10px] font-bold tracking-widest">{day}</span>
              <span className="font-lexend text-xl font-bold mt-1">{12 + i}</span>
            </div>
          ))}
        </div>

        {/* Habit List */}
        {habits.length === 0 ? (
          <div data-testid="empty-state" className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-24 h-24 bg-surface-container rounded-full flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-[48px] text-outline-variant">assignment</span>
            </div>
            <h2 className="font-lexend text-xl font-bold text-on-surface mb-2">No habits yet</h2>
            <p className="text-on-surface-variant max-w-[250px]">Start building your routine by adding your first habit.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {habits.map(habit => (
              <HabitCard 
                key={habit.id} 
                habit={habit} 
                onUpdate={refreshHabits} 
              />
            ))}
          </div>
        )}
      </main>

      {/* Floating Action Button (Handled by Form) */}
      <CreateHabitForm onHabitCreated={refreshHabits} />
      
      {/* Bottom Navigation (Mobile Only) */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-white border-t border-surface-variant z-40 flex justify-around items-center px-6 md:hidden">
        <button className="flex flex-col items-center gap-1 text-primary">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
          <span className="text-[10px] font-bold tracking-widest uppercase">Today</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-on-surface-variant opacity-40">
          <span className="material-symbols-outlined">insights</span>
          <span className="text-[10px] font-bold tracking-widest uppercase">Trends</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-on-surface-variant opacity-40">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[10px] font-bold tracking-widest uppercase">Profile</span>
        </button>
      </nav>
    </div>
  );
}
