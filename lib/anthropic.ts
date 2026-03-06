import Anthropic from '@anthropic-ai/sdk';

// Singleton — only instantiated server-side (API routes)
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export default anthropic;
