'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Send } from 'lucide-react';

interface AnswerInputProps {
  onSubmit: (text: string) => void;
  disabled?: boolean;
}

export function AnswerInput({ onSubmit, disabled }: AnswerInputProps) {
  const [value, setValue] = useState('');

  const handleSubmit = () => {
    if (!value.trim()) return;
    onSubmit(value.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.15 }}
      className="space-y-3"
    >
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-muted-foreground">Your Answer</label>
        <span className="text-xs text-muted-foreground">⌘↵ to submit</span>
      </div>
      <Textarea
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Structure your answer using the STAR method: describe the Situation, your Task, the Actions you took, and the Results you achieved..."
        rows={7}
        disabled={disabled}
        className="resize-none text-sm leading-relaxed"
        autoFocus
      />
      <Button
        onClick={handleSubmit}
        disabled={disabled || !value.trim()}
        className="w-full font-semibold"
        size="lg"
      >
        <Send className="mr-2 h-4 w-4" />
        Submit Answer
      </Button>
    </motion.div>
  );
}
