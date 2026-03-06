'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ChevronRight, RotateCcw } from 'lucide-react';

interface FeedbackPanelProps {
  streamedText: string;
  isStreaming: boolean;
  isDone: boolean;
  isLastQuestion: boolean;
  onNext: () => void;
  onReset: () => void;
}

// Very lightweight markdown renderer — handles ## headers, **bold**, - bullets
function renderMarkdown(text: string) {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    if (line.startsWith('## ')) {
      return (
        <h3 key={i} className="text-base font-semibold mt-4 mb-1 text-foreground">
          {line.slice(3)}
        </h3>
      );
    }
    if (line.startsWith('- ')) {
      return (
        <li key={i} className="ml-4 text-sm text-muted-foreground leading-relaxed list-disc">
          {renderInline(line.slice(2))}
        </li>
      );
    }
    if (line.trim() === '') return <br key={i} />;
    return (
      <p key={i} className="text-sm text-muted-foreground leading-relaxed">
        {renderInline(line)}
      </p>
    );
  });
}

function renderInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      part
    )
  );
}

export function FeedbackPanel({
  streamedText,
  isStreaming,
  isDone,
  isLastQuestion,
  onNext,
  onReset,
}: FeedbackPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="border-green-500/30 bg-green-500/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500" />
            AI Feedback
            {isStreaming && <span className="text-xs font-normal text-muted-foreground animate-pulse">— evaluating...</span>}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!streamedText && isStreaming && (
            <div className="flex justify-center py-6">
              <LoadingSpinner label="Analyzing your answer..." />
            </div>
          )}
          {streamedText && (
            <div className="prose-sm space-y-0.5">
              {renderMarkdown(streamedText)}
              {isStreaming && (
                <span className="inline-block w-0.5 h-4 bg-primary animate-pulse ml-0.5 align-middle" />
              )}
            </div>
          )}
          {isDone && (
            <div className="flex gap-3 mt-6 pt-4 border-t">
              <Button
                variant="outline"
                size="sm"
                onClick={onReset}
                className="gap-2"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restart
              </Button>
              <Button
                onClick={onNext}
                size="sm"
                className="flex-1 gap-2 font-semibold"
              >
                {isLastQuestion ? 'See Results' : 'Next Question'}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
