import { NextRequest } from 'next/server';
import anthropic from '@/lib/anthropic';
import { buildEvaluateAnswerPrompt } from '@/lib/prompts';
import { SessionConfig, Question, Answer } from '@/lib/types';
import { ANTHROPIC_MODEL } from '@/lib/constants';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      question,
      answer,
      config,
    }: { question: Question; answer: Answer; config: SessionConfig } = body;

    if (!question || !answer || !config) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
    }

    const { system, user } = buildEvaluateAnswerPrompt(question, answer, config);

    const stream = anthropic.messages.stream({
      model: ANTHROPIC_MODEL,
      max_tokens: 1200,
      system,
      messages: [{ role: 'user', content: user }],
    });

    // Convert Anthropic stream to a standard ReadableStream
    const readableStream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          for await (const event of stream) {
            if (
              event.type === 'content_block_delta' &&
              event.delta.type === 'text_delta'
            ) {
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }
        } catch (err) {
          controller.error(err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (error) {
    console.error('evaluate-answer error:', error);
    return new Response(JSON.stringify({ error: 'Failed to evaluate answer' }), { status: 500 });
  }
}
