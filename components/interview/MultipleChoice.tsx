'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Choice } from '@/lib/types';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { cn } from '@/lib/utils';

interface MultipleChoiceProps {
  choices: Choice[];
  onSubmit: (choice: Choice) => void;
  disabled?: boolean;
  isLoading?: boolean;
}

export function MultipleChoice({ choices, onSubmit, disabled, isLoading }: MultipleChoiceProps) {
  const [selected, setSelected] = useState<'A' | 'B' | 'C' | 'D' | null>(null);

  if (isLoading) {
    return (
      <div className="flex justify-center py-10">
        <LoadingSpinner label="Generating answer options..." />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.15 }}
      className="space-y-3"
    >
      <label className="text-sm font-medium text-muted-foreground">Choose the best answer</label>
      <div className="space-y-2">
        {choices.map((choice, i) => (
          <motion.button
            key={choice.label}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
            onClick={() => !disabled && setSelected(choice.label)}
            disabled={disabled}
            className={cn(
              'w-full text-left rounded-xl border-2 p-4 transition-all duration-200',
              selected === choice.label
                ? 'border-primary bg-primary/10 shadow-sm'
                : 'border-border bg-card hover:border-primary/50 hover:bg-accent/50',
              disabled && 'cursor-not-allowed opacity-60'
            )}
          >
            <div className="flex items-start gap-3">
              <span className={cn(
                'flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors',
                selected === choice.label
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              )}>
                {choice.label}
              </span>
              <p className="text-sm leading-relaxed pt-0.5">{choice.text}</p>
            </div>
          </motion.button>
        ))}
      </div>
      <Button
        onClick={() => {
          const c = choices.find(ch => ch.label === selected);
          if (c) onSubmit(c);
        }}
        disabled={disabled || !selected}
        className="w-full font-semibold mt-2"
        size="lg"
      >
        Submit Answer
      </Button>
    </motion.div>
  );
}
