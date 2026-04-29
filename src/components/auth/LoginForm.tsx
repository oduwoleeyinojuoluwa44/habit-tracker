'use client';

import React, { useState } from 'react';
import { storage } from '@/lib/storage';
import { useRouter } from 'next/navigation';

export const LoginForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const users = storage.getUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
      storage.setSession({ userId: user.id, email: user.email });
      router.push('/dashboard');
    } else {
      setError('Invalid email or password');
    }
  };

  return (
    <div className="w-full max-w-md bg-surface-container-lowest rounded-2xl p-8 shadow-xl border border-surface-variant">
      <div className="mb-8 text-center">
        <h1 className="font-lexend text-2xl font-bold text-on-surface mb-2">Welcome Back</h1>
        <p className="text-on-surface-variant">Sign in to continue tracking your progress.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-error-container text-on-error-container p-3 rounded-lg text-sm font-medium border border-error/20 text-center">
            {error}
          </div>
        )}
        
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase ml-1" htmlFor="email">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            data-testid="auth-login-email"
            placeholder="your@email.com"
            className="input-field"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between items-center px-1">
            <label className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase" htmlFor="password">
              Password
            </label>
            <a href="#" className="text-xs font-semibold text-primary hover:underline">Forgot?</a>
          </div>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            data-testid="auth-login-password"
            placeholder="••••••••"
            className="input-field"
            required
          />
        </div>

        <button
          type="submit"
          data-testid="auth-login-submit"
          className="btn-primary mt-4"
        >
          Sign In
          <span className="material-symbols-outlined text-[20px]">login</span>
        </button>
      </form>
    </div>
  );
};
