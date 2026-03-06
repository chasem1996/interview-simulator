'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { InterviewSession } from '@/lib/types';
import { ResultsSummary } from '@/components/results/ResultsSummary';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

export default function ResultsPage() {
  const router = useRouter();
  const [session, setSession] = useState<InterviewSession | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('completedSession');
    if (!stored) {
      router.replace('/');
      return;
    }
    try {
      const parsed = JSON.parse(stored);
      setSession(parsed);
    } catch {
      router.replace('/');
    }
  }, [router]);

  const handleReset = () => {
    sessionStorage.removeItem('completedSession');
    sessionStorage.removeItem('interviewConfig');
    router.push('/');
  };

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="fixed top-0 right-0 p-4 z-50">
        <ThemeToggle />
      </header>

      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <ResultsSummary session={session} onReset={handleReset} />
      </div>
    </main>
  );
}
