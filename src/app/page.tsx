'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { storage } from '@/lib/storage';
import { SplashScreen } from '@/components/shared/SplashScreen';

export default function Home() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const sessionAtMount = storage.getSession();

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
        hypothesisId: 'H1',
        location: 'src/app/page.tsx:useEffect:start',
        message: 'Home mounted; session at mount',
        data: { hasSession: !!sessionAtMount, userId: sessionAtMount?.userId ?? null },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion
    
    const timeout = setTimeout(() => {
      const sessionAtFire = storage.getSession();
      const target = sessionAtFire ? '/dashboard' : '/login';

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
          hypothesisId: 'H1',
          location: 'src/app/page.tsx:useEffect:timerFired',
          message: 'Home timer fired; redirect target',
          data: {
            hasSession: !!sessionAtFire,
            userId: sessionAtFire?.userId ?? null,
            target,
          },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
      // #endregion

      if (sessionAtFire) {
        router.replace('/dashboard');
      } else {
        router.replace('/login');
      }
    }, 1000);

    return () => clearTimeout(timeout);
  }, [router]);

  if (!mounted) return null;

  return <SplashScreen />;
}
