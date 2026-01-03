import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import Anthropic from '@anthropic-ai/sdk';

const router = Router();
const prisma = new PrismaClient();

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Claude Sonnet 4 pricing (per 1M tokens)
const PRICING = {
  INPUT_COST_PER_1M: 3.0,
  OUTPUT_COST_PER_1M: 15.0,
};

// ============================================
// POST /api/sessions/:sessionId/interactions - Create new interaction (ask question)
// ============================================
router.post('/:sessionId/interactions', async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { message, messageType = 'question' } = req.body;

    if (!message) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'message is required',
      });
    }

    // Get session
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        interactions: {
          orderBy: { timestamp: 'desc' },
          take: 10, // Last 10 interactions for context
        },
      },
    });

    if (!session) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Session ${sessionId} not found`,
      });
    }

    if (session.status !== 'ACTIVE') {
      return res.status(400).json({
        error: 'Invalid State',
        message: 'Session is not active',
      });
    }

    // Build conversation history for Claude
    const conversationHistory = session.interactions
      .reverse()
      .flatMap((interaction) => [
        { role: 'user' as const, content: interaction.userMessage },
        { role: 'assistant' as const, content: interaction.aiResponse },
      ]);

    // System prompt with pedagogical rules
    const systemPrompt = `You are a Socratic math tutor following strict pedagogical principles:

1. NEVER give complete solutions. Guide students to discover answers.
2. Keep responses BRIEF (max 3 sentences) to manage cognitive load.
3. Ask guiding questions before explaining.
4. When students struggle, encourage them: "This is exactly how learning works!"
5. Break complex problems into small steps.
6. Only move to next step when current step is mastered.

Current problem topic: ${session.topic}
Difficulty level: ${session.difficulty}

Your task: Help the student understand, don't just give answers.`;

    // Call Claude API
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      system: systemPrompt,
      messages: [
        ...conversationHistory,
        { role: 'user', content: message },
      ],
    });

    // Extract response text
    const aiResponse = response.content[0].type === 'text'
      ? response.content[0].text
      : 'Unable to generate response';

    // Calculate cost
    const inputCost = (response.usage.input_tokens / 1_000_000) * PRICING.INPUT_COST_PER_1M;
    const outputCost = (response.usage.output_tokens / 1_000_000) * PRICING.OUTPUT_COST_PER_1M;
    const totalCost = inputCost + outputCost;

    // Save interaction to database
    const interaction = await prisma.interaction.create({
      data: {
        sessionId,
        userMessage: message,
        aiResponse,
        messageType,
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
        cost: totalCost,
      },
    });

    // Log cost
    await prisma.costLog.create({
      data: {
        model: 'claude-sonnet-4-20250514',
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
        totalCost,
        userId: session.userId,
        sessionId,
        operation: 'tutoring_interaction',
      },
    });

    res.status(201).json({
      success: true,
      data: {
        id: interaction.id,
        userMessage: interaction.userMessage,
        aiResponse: interaction.aiResponse,
        timestamp: interaction.timestamp,
      },
      metadata: {
        tokens: {
          input: response.usage.input_tokens,
          output: response.usage.output_tokens,
          total: response.usage.input_tokens + response.usage.output_tokens,
        },
        cost: totalCost,
      },
    });
  } catch (error: any) {
    // Handle Anthropic API errors
    if (error.status === 401) {
      return res.status(500).json({
        error: 'API Configuration Error',
        message: 'Invalid Anthropic API key',
      });
    }

    if (error.status === 429) {
      return res.status(429).json({
        error: 'Rate Limit',
        message: 'API rate limit exceeded. Please try again later.',
      });
    }

    next(error);
  }
});

// ============================================
// GET /api/sessions/:sessionId/interactions - List interactions for a session
// ============================================
router.get('/:sessionId/interactions', async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { limit = '50', offset = '0' } = req.query;

    const interactions = await prisma.interaction.findMany({
      where: { sessionId },
      orderBy: { timestamp: 'asc' },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    });

    const total = await prisma.interaction.count({
      where: { sessionId },
    });

    // Calculate total cost
    const totalCost = interactions.reduce((sum, i) => sum + i.cost, 0);

    res.json({
      success: true,
      data: interactions,
      pagination: {
        total,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      },
      stats: {
        totalCost,
        totalInteractions: total,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
