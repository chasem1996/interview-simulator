import { HeroSection } from '@/components/landing/HeroSection';
import { SetupForm } from '@/components/landing/SetupForm';
import { ThemeToggle } from '@/components/shared/ThemeToggle';

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 right-0 p-4 z-50">
        <ThemeToggle />
      </header>

      {/* Content */}
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <div className="space-y-10">
          <HeroSection />
          <SetupForm />
        </div>
      </div>
    </main>
  );
}
