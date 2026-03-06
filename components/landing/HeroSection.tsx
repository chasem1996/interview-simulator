import { Badge } from '@/components/ui/badge';

export function HeroSection() {
  return (
    <div className="text-center space-y-4 pb-8">
      <div className="flex justify-center gap-2 flex-wrap">
        <Badge variant="secondary">Powered by Claude</Badge>
        <Badge variant="outline">Personalized to your background</Badge>
      </div>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Interview Simulator
      </h1>
      <p className="text-lg text-muted-foreground max-w-xl mx-auto">
        Practice behavioral, case, and situational interviews with real-time AI feedback
        calibrated to your Kellogg MBA recruiting goals.
      </p>
    </div>
  );
}
