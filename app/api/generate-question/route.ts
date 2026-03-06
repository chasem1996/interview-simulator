import { NextRequest, NextResponse } from 'next/server';
import anthropic from '@/lib/anthropic';
import { buildGenerateQuestionPrompt } from '@/lib/prompts';
import { SessionConfig, Question } from '@/lib/types';
import { ANTHROPIC_MODEL } from '@/lib/constants';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { config, previousQuestions = [] }: { config: SessionConfig; previousQuestions: string[] } = body;

    if (!config) {
      return NextResponse.json({ error: 'Missing config' }, { status: 400 });
    }

    const { system, user } = buildGenerateQuestionPrompt(config, previousQuestions);

    const response = await anthropic.messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: 400,
      system,
      messages: [{ role: 'user', content: user }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';

    // Extract JSON from the response (handle markdown code blocks)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Invalid response format' }, { status: 500 });
    }

    const parsed = JSON.parse(jsonMatch[0]);

    const question: Question = {
      id: crypto.randomUUID(),
      text: parsed.question,
      type: config.questionType,
      difficulty: config.difficulty,
    };

    return NextResponse.json({ question });
  } catch (error) {
    console.error('generate-question error:', error);
    return NextResponse.json({ error: 'Failed to generate question' }, { status: 500 });
  }
}
