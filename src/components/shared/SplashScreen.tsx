import React from 'react';

export const SplashScreen: React.FC = () => {
  return (
    <main 
      data-testid="splash-screen"
      className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-surface to-surface-container-highest z-50 overflow-hidden"
    >
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary-container/20 rounded-full blur-[100px] pointer-events-none"></div>
      
      <div className="relative z-10 flex flex-col items-center">
        <div className="w-24 h-24 rounded-3xl bg-white shadow-xl flex items-center justify-center mb-6 border border-surface-container-high">
          <span className="material-symbols-outlined text-[48px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
            check_circle
          </span>
        </div>
        
        <h1 className="font-lexend text-3xl font-bold text-on-surface mb-1 tracking-tight">
          HabitPulse
        </h1>
        <p className="text-on-surface-variant text-center max-w-[280px]">
          Focus on your daily routines.
        </p>
      </div>

      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center">
        <div className="w-48 h-1 bg-surface-variant rounded-full overflow-hidden mb-4">
          <div className="h-full bg-primary rounded-full w-1/3 animate-subtle-pulse mx-auto"></div>
        </div>
        <span className="text-[10px] font-bold tracking-widest text-on-surface-variant opacity-70 uppercase">
          Loading...
        </span>
      </div>
    </main>
  );
};
