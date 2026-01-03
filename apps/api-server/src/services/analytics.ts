/**
 * Advanced Analytics Service
 * Leverages PostgreSQL features for powerful educational insights
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface StudentProgress {
  userId: string;
  userName: string;
  totalSessions: number;
  totalInteractions: number;
  averageSessionTime: number; // in minutes
  totalCost: number;
  topicsStudied: string[];
  successRate: number; // percentage of correct interactions
  learningVelocity: number;
  lastSessionDate: Date | null;
  streakDays: number;
}

export interface CostAnalytics {
  totalCost: number;
  avgCostPerSession: number;
  avgCostPerInteraction: number;
  costByModel: { model: string; cost: number }[];
  costTrend: { date: string; cost: number }[];
}

export interface TopicAnalytics {
  topic: string;
  sessionCount: number;
  avgSuccessRate: number;
  avgTimeSpent: number;
  totalStudents: number;
}

/**
 * Get comprehensive student progress analytics
 * Uses PostgreSQL aggregations, joins, and JSON operations
 */
export async function getStudentProgress(userId: string): Promise<StudentProgress> {
  // Use raw SQL for complex analytics (PostgreSQL-specific features)
  const result = await prisma.$queryRaw<Array<{
    userId: string;
    userName: string;
    totalSessions: bigint;
    totalInteractions: bigint;
    totalTimeSeconds: bigint;
    totalCost: number;
    correctInteractions: bigint;
    lastSessionDate: Date | null;
  }>>`
    SELECT
      u.id as "userId",
      u.name as "userName",
      COUNT(DISTINCT s.id) as "totalSessions",
      COUNT(i.id) as "totalInteractions",
      COALESCE(SUM(s."totalTime"), 0) as "totalTimeSeconds",
      COALESCE(SUM(i.cost), 0) as "totalCost",
      COUNT(CASE WHEN i."isCorrect" = true THEN 1 END) as "correctInteractions",
      MAX(s."startedAt") as "lastSessionDate"
    FROM "User" u
    LEFT JOIN "Session" s ON u.id = s."userId"
    LEFT JOIN "Interaction" i ON s.id = i."sessionId"
    WHERE u.id = ${userId}
    GROUP BY u.id, u.name
  `;

  if (result.length === 0) {
    throw new Error('User not found');
  }

  const data = result[0];

  // Get unique topics studied
  const topics = await prisma.session.findMany({
    where: { userId },
    select: { topic: true },
    distinct: ['topic'],
  });

  // Get student model for learning velocity
  const studentModel = await prisma.studentModel.findUnique({
    where: { userId },
  });

  // Calculate streak (consecutive days with sessions)
  const streak = await calculateStreak(userId);

  return {
    userId: data.userId,
    userName: data.userName,
    totalSessions: Number(data.totalSessions),
    totalInteractions: Number(data.totalInteractions),
    averageSessionTime: Number(data.totalTimeSeconds) / 60 / Number(data.totalSessions || 1),
    totalCost: data.totalCost,
    topicsStudied: topics.map(t => t.topic),
    successRate: Number(data.totalInteractions) > 0
      ? (Number(data.correctInteractions) / Number(data.totalInteractions)) * 100
      : 0,
    learningVelocity: studentModel?.learningVelocity || 0,
    lastSessionDate: data.lastSessionDate,
    streakDays: streak,
  };
}

/**
 * Calculate learning streak using PostgreSQL window functions
 * Counts consecutive days with at least one session
 */
async function calculateStreak(userId: string): Promise<number> {
  const result = await prisma.$queryRaw<Array<{ streak: bigint }>>`
    WITH session_dates AS (
      SELECT DISTINCT DATE("startedAt") as session_date
      FROM "Session"
      WHERE "userId" = ${userId}
      ORDER BY session_date DESC
    ),
    date_gaps AS (
      SELECT
        session_date,
        LAG(session_date) OVER (ORDER BY session_date DESC) as prev_date,
        session_date - LAG(session_date) OVER (ORDER BY session_date DESC) as day_diff
      FROM session_dates
    )
    SELECT COUNT(*) as streak
    FROM date_gaps
    WHERE day_diff = -1 OR day_diff IS NULL
      AND session_date >= (
        SELECT MIN(session_date)
        FROM date_gaps
        WHERE day_diff != -1 AND day_diff IS NOT NULL
      )
  `;

  return result.length > 0 ? Number(result[0].streak) : 0;
}

/**
 * Get cost analytics with time-series data
 * Uses PostgreSQL date functions and grouping
 */
export async function getCostAnalytics(
  startDate?: Date,
  endDate?: Date
): Promise<CostAnalytics> {
  const dateFilter = startDate && endDate
    ? { timestamp: { gte: startDate, lte: endDate } }
    : {};

  // Total cost
  const totalResult = await prisma.costLog.aggregate({
    where: dateFilter,
    _sum: { totalCost: true },
  });

  // Cost by model
  const costByModel = await prisma.costLog.groupBy({
    by: ['model'],
    where: dateFilter,
    _sum: { totalCost: true },
    orderBy: { _sum: { totalCost: 'desc' } },
  });

  // Cost trend over time (PostgreSQL date_trunc)
  const costTrend = await prisma.$queryRaw<Array<{
    date: Date;
    cost: number;
  }>>`
    SELECT
      DATE_TRUNC('day', timestamp) as date,
      SUM("totalCost") as cost
    FROM "CostLog"
    ${startDate && endDate ? prisma.$queryRawUnsafe(`WHERE timestamp >= '${startDate.toISOString()}' AND timestamp <= '${endDate.toISOString()}'`) : prisma.$queryRawUnsafe('')}
    GROUP BY DATE_TRUNC('day', timestamp)
    ORDER BY date DESC
    LIMIT 30
  `;

  // Average costs
  const sessionCount = await prisma.session.count();
  const interactionCount = await prisma.interaction.count();

  return {
    totalCost: totalResult._sum.totalCost || 0,
    avgCostPerSession: sessionCount > 0 ? (totalResult._sum.totalCost || 0) / sessionCount : 0,
    avgCostPerInteraction: interactionCount > 0 ? (totalResult._sum.totalCost || 0) / interactionCount : 0,
    costByModel: costByModel.map(m => ({
      model: m.model,
      cost: m._sum.totalCost || 0,
    })),
    costTrend: costTrend.map(t => ({
      date: t.date.toISOString().split('T')[0],
      cost: t.cost,
    })),
  };
}

/**
 * Get topic analytics
 * Shows which topics are most studied and success rates
 */
export async function getTopicAnalytics(): Promise<TopicAnalytics[]> {
  const result = await prisma.$queryRaw<Array<{
    topic: string;
    sessionCount: bigint;
    totalInteractions: bigint;
    correctInteractions: bigint;
    totalTime: bigint;
    uniqueStudents: bigint;
  }>>`
    SELECT
      s.topic,
      COUNT(DISTINCT s.id) as "sessionCount",
      COUNT(i.id) as "totalInteractions",
      COUNT(CASE WHEN i."isCorrect" = true THEN 1 END) as "correctInteractions",
      SUM(s."totalTime") as "totalTime",
      COUNT(DISTINCT s."userId") as "uniqueStudents"
    FROM "Session" s
    LEFT JOIN "Interaction" i ON s.id = i."sessionId"
    GROUP BY s.topic
    ORDER BY "sessionCount" DESC
  `;

  return result.map(r => ({
    topic: r.topic,
    sessionCount: Number(r.sessionCount),
    avgSuccessRate: Number(r.totalInteractions) > 0
      ? (Number(r.correctInteractions) / Number(r.totalInteractions)) * 100
      : 0,
    avgTimeSpent: Number(r.totalTime) / Number(r.sessionCount || 1) / 60, // minutes
    totalStudents: Number(r.uniqueStudents),
  }));
}

/**
 * Get leaderboard using PostgreSQL ranking
 * Shows top students by various metrics
 */
export async function getLeaderboard(
  metric: 'sessions' | 'time' | 'success_rate' = 'sessions',
  limit = 10
): Promise<Array<{
  rank: number;
  userId: string;
  userName: string;
  value: number;
}>> {
  let orderBy: string;
  let valueCalc: string;

  switch (metric) {
    case 'sessions':
      orderBy = 'session_count DESC';
      valueCalc = 'COUNT(DISTINCT s.id)';
      break;
    case 'time':
      orderBy = 'total_time DESC';
      valueCalc = 'SUM(s."totalTime")';
      break;
    case 'success_rate':
      orderBy = 'success_rate DESC';
      valueCalc = `
        CASE
          WHEN COUNT(i.id) > 0
          THEN (COUNT(CASE WHEN i."isCorrect" = true THEN 1 END)::float / COUNT(i.id)::float) * 100
          ELSE 0
        END
      `;
      break;
  }

  const result = await prisma.$queryRaw<Array<{
    userId: string;
    userName: string;
    value: number;
  }>>`
    SELECT
      u.id as "userId",
      u.name as "userName",
      ${prisma.$queryRawUnsafe(valueCalc)} as value
    FROM "User" u
    LEFT JOIN "Session" s ON u.id = s."userId"
    LEFT JOIN "Interaction" i ON s.id = i."sessionId"
    GROUP BY u.id, u.name
    HAVING COUNT(DISTINCT s.id) > 0
    ORDER BY ${prisma.$queryRawUnsafe(orderBy)}
    LIMIT ${limit}
  `;

  return result.map((r, idx) => ({
    rank: idx + 1,
    userId: r.userId,
    userName: r.userName,
    value: Number(r.value),
  }));
}

/**
 * Advanced: Analyze error patterns using JSON operations
 * PostgreSQL can query inside JSON columns
 */
export async function analyzeErrorPatterns(userId: string): Promise<{
  commonMistakes: Array<{ pattern: string; frequency: number }>;
  skillGaps: Array<{ skill: string; mastery: number }>;
}> {
  const studentModel = await prisma.studentModel.findUnique({
    where: { userId },
  });

  if (!studentModel) {
    return { commonMistakes: [], skillGaps: [] };
  }

  // PostgreSQL can query JSON columns directly
  // Example: SELECT errorPatterns->'algebra'->>'distributive_property'
  const errorPatterns = studentModel.errorPatterns as any;
  const knowledgeState = studentModel.knowledgeState as any;

  // Transform JSON data into analytics
  const commonMistakes = Object.entries(errorPatterns || {})
    .flatMap(([category, errors]: [string, any]) =>
      Object.entries(errors || {}).map(([pattern, freq]) => ({
        pattern: `${category}: ${pattern}`,
        frequency: freq as number,
      }))
    )
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, 5);

  const skillGaps = Object.entries(knowledgeState || {})
    .flatMap(([category, skills]: [string, any]) =>
      Object.entries(skills || {}).map(([skill, mastery]) => ({
        skill: `${category}: ${skill}`,
        mastery: mastery as number,
      }))
    )
    .filter(s => s.mastery < 0.6) // Skills below 60% mastery
    .sort((a, b) => a.mastery - b.mastery)
    .slice(0, 5);

  return { commonMistakes, skillGaps };
}

/**
 * Get real-time dashboard data
 * Optimized query for dashboard display
 */
export async function getDashboardData(userId: string) {
  const [progress, errorAnalysis, recentSessions] = await Promise.all([
    getStudentProgress(userId),
    analyzeErrorPatterns(userId),
    // Get recent sessions with interaction counts
    prisma.session.findMany({
      where: { userId },
      take: 5,
      orderBy: { startedAt: 'desc' },
      include: {
        _count: {
          select: { interactions: true },
        },
      },
    }),
  ]);

  return {
    progress,
    errorAnalysis,
    recentSessions: recentSessions.map(s => ({
      id: s.id,
      topic: s.topic,
      startedAt: s.startedAt,
      totalTime: s.totalTime,
      interactionCount: s._count.interactions,
      status: s.status,
    })),
  };
}

export default {
  getStudentProgress,
  getCostAnalytics,
  getTopicAnalytics,
  getLeaderboard,
  analyzeErrorPatterns,
  getDashboardData,
};
