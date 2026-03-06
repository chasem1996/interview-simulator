import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface ProgressBarProps {
  current: number;
  total: number;
  questionType: string;
  difficulty: string;
}

export function ProgressBar({ current, total, questionType, difficulty }: ProgressBarProps) {
  const pct = ((current) / total) * 100;

  return (
    <div className="space-y-2 w-full">
      <div className="flex items-center justify-between text-sm">
        <div className="flex gap-2">
          <Badge variant="secondary" className="capitalize">{questionType}</Badge>
          <Badge variant="outline" className="capitalize">{difficulty}</Badge>
        </div>
        <span className="text-muted-foreground font-medium">
          {current} / {total}
        </span>
      </div>
      <Progress value={pct} className="h-1.5" />
    </div>
  );
}
