import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { createOrchestrator, ConversationContext, SessionState } from '@eko/orchestrator';

const router = Router();
const prisma = new PrismaClient();

// Initialize orchestrator
const orchestrator = createOrchestrator(
  process.env.ANTHROPIC_API_KEY || ''
);

// Claude Sonnet 4 pricing (per 1M tokens)
const PRICING = {
  INPUT_COST_PER_1M: 3.0,
  OUTPUT_COST_PER_1M: 15.0,
};

// ============================================
// POST /api/sessions/:sessionId/interactions - Create new interaction with orchestrator
// ============================================
router.post('/:sessionId/interactions', async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'message is required',
      });
    }

    // Get session with interactions
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        interactions: {
          orderBy: { timestamp: 'asc' },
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

    // Try to load problem from database (if we have one associated)
    let problem;
    try {
      // For now, create a simple problem from the session topic
      // In production, you'd load this from the Problem table
      problem = await createProblemFromTopic(session.topic, session.difficulty);
    } catch (error) {
      // If no problem, orchestrator will still work without it
      problem = undefined;
    }

    // Build conversation context
    const context: ConversationContext = {
      sessionState: {
        sessionId: session.id,
        userId: session.userId,
        problemId: problem?.id,
        currentStep: 0, // Track this in Redis or session metadata
        totalSteps: problem?.steps?.length || 1,
        hintsUsed: [],
        attemptsPerStep: {},
        startedAt: session.startedAt,
        lastInteractionAt: new Date(),
        completed: false,
      },
      problem,
      studentMessage: message,
      conversationHistory: session.interactions.map(i => ({
        role: i.userMessage ? 'user' as const : 'assistant' as const,
        content: i.userMessage || i.aiResponse,
        timestamp: i.timestamp,
      })),
    };

    // Process through orchestrator
    const orchestratorResponse = await orchestrator.processInteraction(context, problem);

    // Calculate cost
    const usage = orchestratorResponse.usage;
    const inputCost = (usage.input_tokens / 1_000_000) * PRICING.INPUT_COST_PER_1M;
    const outputCost = (usage.output_tokens / 1_000_000) * PRICING.OUTPUT_COST_PER_1M;
    const totalCost = inputCost + outputCost;

    // Save interaction to database
    const interaction = await prisma.interaction.create({
      data: {
        sessionId,
        userMessage: message,
        aiResponse: orchestratorResponse.aiResponse,
        messageType: orchestratorResponse.interactionType,
        isCorrect: orchestratorResponse.isCorrect,
        hintLevel: orchestratorResponse.hintsUsed,
        inputTokens: usage.input_tokens,
        outputTokens: usage.output_tokens,
        cost: totalCost,
      },
    });

    // Log cost
    await prisma.costLog.create({
      data: {
        model: 'claude-sonnet-4-20250514',
        inputTokens: usage.input_tokens,
        outputTokens: usage.output_tokens,
        totalCost,
        userId: session.userId,
        sessionId,
        operation: 'tutoring_interaction_orchestrated',
      },
    });

    // Return enhanced response with component graph
    res.status(201).json({
      success: true,
      data: {
        id: interaction.id,
        userMessage: interaction.userMessage,
        aiResponse: interaction.aiResponse,
        timestamp: interaction.timestamp,
      },
      // Component graph for frontend rendering
      componentGraph: orchestratorResponse.componentGraph,
      // Metadata
      metadata: {
        ...orchestratorResponse.metadata,
        currentStep: orchestratorResponse.currentStep,
        hintsUsed: orchestratorResponse.hintsUsed,
        isCorrect: orchestratorResponse.isCorrect,
        shouldMoveToNextStep: orchestratorResponse.shouldMoveToNextStep,
        tokens: {
          input: usage.input_tokens,
          output: usage.output_tokens,
          total: usage.input_tokens + usage.output_tokens,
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

/**
 * Create a simple problem from topic (temporary - replace with DB lookup)
 */
async function createProblemFromTopic(topic: string, difficulty: string) {
  // Try to find problem in database
  const dbProblem = await prisma.problem.findFirst({
    where: {
      topic: {
        contains: topic,
        mode: 'insensitive',
      },
      difficulty,
    },
  });

  if (dbProblem) {
    return {
      id: dbProblem.id,
      title: dbProblem.title,
      description: dbProblem.description,
      difficulty: dbProblem.difficulty,
      topic: dbProblem.topic,
      steps: (dbProblem.solution as any).steps.map((step: any, index: number) => ({
        stepNumber: index,
        instruction: step,
        hints: dbProblem.hints as string[],
      })),
      finalAnswer: (dbProblem.problemData as any).answer,
    };
  }

  // Fallback: create simple problem
  return {
    id: 'temp-problem',
    title: topic,
    description: topic,
    difficulty,
    topic,
    steps: [
      {
        stepNumber: 0,
        instruction: 'Solve the problem',
        hints: ['Think about what the problem is asking'],
      },
    ],
    finalAnswer: '',
  };
}

export default router;
