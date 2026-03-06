'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Separator } from '@/components/ui/separator';
import { InterviewSession } from '@/lib/types';
import { RotateCcw, Trophy } from 'lucide-react';

interface ResultsSummaryProps {
  session: InterviewSession;
  onReset: () => void;
}

function extractScore(feedbackText: string): number | null {
  const match = feedbackText.match(/Score:\s*(\d+(?:\.\d+)?)\s*\/\s*10/i);
  return match ? parseFloat(match[1]) : null;
}

function getScoreColor(score: number) {
  if (score >= 8) return 'text-green-600 dark:text-green-400';
  if (score >= 6) return 'text-yellow-600 dark:text-yellow-400';
  return 'text-red-600 dark:text-red-400';
}

function getScoreBadge(score: number) {
  if (score >= 8) return 'Excellent';
  if (score >= 6) return 'Good';
  if (score >= 4) return 'Developing';
  return 'Needs Work';
}

// Same minimal markdown renderer
function renderMarkdown(text: string) {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    if (line.startsWith('## ')) {
      return (
        <h3 key={i} className="text-sm font-semibold mt-3 mb-0.5 text-foreground">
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
    if (line.trim() === '') return null;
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

export function ResultsSummary({ session, onReset }: ResultsSummaryProps) {
  const scores = session.feedbacks
    .map(f => extractScore(f.streamedText))
    .filter((s): s is number => s !== null);

  const avgScore = scores.length > 0
    ? scores.reduce((a, b) => a + b, 0) / scores.length
    : 0;

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Overall Score */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <CardContent className="pt-8 pb-8 text-center space-y-3">
            <Trophy className="h-10 w-10 mx-auto text-primary opacity-80" />
            <h2 className="text-2xl font-bold">Session Complete</h2>
            <div className={`text-6xl font-black ${getScoreColor(avgScore)}`}>
              {avgScore.toFixed(1)}
              <span className="text-2xl font-normal text-muted-foreground">/10</span>
            </div>
            <Badge variant="secondary" className="text-sm px-4 py-1">
              {getScoreBadge(avgScore)}
            </Badge>
            <p className="text-sm text-muted-foreground">
              Across {session.feedbacks.length} question{session.feedbacks.length !== 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Per-Question Breakdown */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">Question Breakdown</h3>
        <Accordion type="multiple" className="space-y-3">
          {session.questions.map((q, i) => {
            const feedback = session.feedbacks[i];
            const answer = session.answers[i];
            const score = feedback ? extractScore(feedback.streamedText) : null;

            return (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <AccordionItem value={q.id} className="border rounded-xl px-4 bg-card">
                  <AccordionTrigger className="hover:no-underline py-4">
                    <div className="flex items-center gap-3 text-left w-full pr-4">
                      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-bold">
                        {i + 1}
                      </span>
                      <span className="text-sm font-medium flex-1 line-clamp-2">{q.text}</span>
                      {score !== null && (
                        <Badge
                          variant="outline"
                          className={`flex-shrink-0 font-bold ${getScoreColor(score)}`}
                        >
                          {score}/10
                        </Badge>
                      )}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-4 pb-4">
                    {answer && (
                      <div className="rounded-lg bg-muted/50 p-3">
                        <p className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wide">Your Answer</p>
                        <p className="text-sm leading-relaxed">{answer.text}</p>
                      </div>
                    )}
                    {feedback && (
                      <>
                        <Separator />
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">AI Feedback</p>
                          {renderMarkdown(feedback.streamedText)}
                        </div>
                      </>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </motion.div>
            );
          })}
        </Accordion>
      </div>

      <Button onClick={onReset} size="lg" className="w-full gap-2 font-semibold">
        <RotateCcw className="h-4 w-4" />
        Start New Session
      </Button>
    </div>
  );
}
