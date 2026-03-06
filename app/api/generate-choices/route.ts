import { NextRequest, NextResponse } from 'next/server';
import anthropic from '@/lib/anthropic';
import { buildGenerateChoicesPrompt } from '@/lib/prompts';
import { SessionConfig, Question } from '@/lib/types';
import { ANTHROPIC_MODEL } from '@/lib/constants';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { question, config }: { question: Question; config: SessionConfig } = body;

    if (!question || !config) {
      return NextResponse.json({ error: 'Missing question or config' }, { status: 400 });
    }

    const { system, user } = buildGenerateChoicesPrompt(question, config);

    const response = await anthropic.messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: 800,
      system,
      messages: [{ role: 'user', content: user }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Invalid response format' }, { status: 500 });
    }

    const parsed = JSON.parse(jsonMatch[0]);

    return NextResponse.json({ choices: parsed.choices });
  } catch (error) {
    console.error('generate-choices error:', error);
    return NextResponse.json({ error: 'Failed to generate choices' }, { status: 500 });
  }
}
