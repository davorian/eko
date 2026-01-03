import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// ============================================
// POST /api/sessions - Create new tutoring session
// ============================================
router.post('/', async (req, res, next) => {
  try {
    const { userId, topic, difficulty = 'beginner' } = req.body;

    // Validation
    if (!userId || !topic) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'userId and topic are required',
      });
    }

    // Create session
    const session = await prisma.session.create({
      data: {
        userId,
        topic,
        difficulty,
        status: 'ACTIVE',
      },
    });

    res.status(201).json({
      success: true,
      data: session,
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/sessions - List all sessions for a user
// ============================================
router.get('/', async (req, res, next) => {
  try {
    const { userId, status, limit = '20', offset = '0' } = req.query;

    if (!userId) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'userId query parameter is required',
      });
    }

    const where: any = { userId: userId as string };
    if (status) {
      where.status = status;
    }

    const sessions = await prisma.session.findMany({
      where,
      include: {
        _count: {
          select: { interactions: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    });

    const total = await prisma.session.count({ where });

    res.json({
      success: true,
      data: sessions,
      pagination: {
        total,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/sessions/:id - Get single session
// ============================================
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const session = await prisma.session.findUnique({
      where: { id },
      include: {
        interactions: {
          orderBy: { timestamp: 'asc' },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!session) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Session with id ${id} not found`,
      });
    }

    res.json({
      success: true,
      data: session,
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// POST /api/sessions/:id/end - End a session
// ============================================
router.post('/:id/end', async (req, res, next) => {
  try {
    const { id } = req.params;

    const session = await prisma.session.findUnique({
      where: { id },
      include: {
        interactions: true,
      },
    });

    if (!session) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Session with id ${id} not found`,
      });
    }

    if (session.status !== 'ACTIVE') {
      return res.status(400).json({
        error: 'Invalid State',
        message: 'Session is already ended',
      });
    }

    // Calculate total time
    const totalTime = Math.floor((Date.now() - session.startedAt.getTime()) / 1000);

    const updatedSession = await prisma.session.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        endedAt: new Date(),
        totalTime,
      },
    });

    res.json({
      success: true,
      data: updatedSession,
      stats: {
        totalInteractions: session.interactions.length,
        totalTime,
        totalCost: session.interactions.reduce((sum, i) => sum + i.cost, 0),
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// DELETE /api/sessions/:id - Delete a session
// ============================================
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.session.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Session deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
