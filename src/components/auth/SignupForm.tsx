'use client';

import React, { useState } from 'react';
import { storage } from '@/lib/storage';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';

export const SignupForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const users = storage.getUsers();
    const exists = users.find(u => u.email === email);

    if (exists) {
      setError('User already exists');
      return;
    }

    const newUser = {
      id: uuidv4(),
      email,
      password,
      createdAt: new Date().toISOString(),
    };

    storage.saveUser(newUser);
    storage.setSession({ userId: newUser.id, email: newUser.email });
    try {
      router.push('/dashboard');
      setTimeout(() => {
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/dashboard')) {
          window.location.href = '/dashboard';
        }
      }, 250);
    } catch (err) {
      if (typeof window !== 'undefined') window.location.href = '/dashboard';
    }
  };

  return (
    <div className="w-full max-w-md bg-surface-container-lowest rounded-2xl p-8 shadow-xl border border-surface-variant flex flex-col items-center">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="w-16 h-16 bg-primary-container rounded-full flex items-center justify-center mb-4 shadow-sm">
          <span className="material-symbols-outlined text-3xl text-on-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>
            pulse_alert
          </span>
        </div>
        <h1 className="font-lexend text-2xl font-bold text-on-surface tracking-tight">HabitPulse</h1>
        <p className="text-on-surface-variant mt-1 text-sm">Start building better habits today.</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full space-y-6">
        {error && (
          <div className="bg-error-container text-on-error-container p-3 rounded-lg text-sm font-medium border border-error/20 text-center">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase ml-1" htmlFor="email">
            Email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-outline text-xl">mail</span>
            </div>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              data-testid="auth-signup-email"
              placeholder="you@example.com"
              className="input-field pl-11"
              required
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase ml-1" htmlFor="password">
            Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-outline text-xl">lock</span>
            </div>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              data-testid="auth-signup-password"
              placeholder="••••••••"
              className="input-field pl-11"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          data-testid="auth-signup-submit"
          className="btn-primary mt-4"
        >
          Create Account
        </button>
      </form>
    </div>
  );
};
