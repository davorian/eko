/**
 * Analytics API Routes
 * Exposes PostgreSQL-powered analytics endpoints
 */

import express from 'express';
import analyticsService from '../services/analytics';

const router = express.Router();

/**
 * GET /api/analytics/student/:userId/progress
 * Get comprehensive student progress analytics
 */
router.get('/student/:userId/progress', async (req, res) => {
  try {
    const { userId } = req.params;
    const progress = await analyticsService.getStudentProgress(userId);

    res.json({
      success: true,
      data: progress,
    });
  } catch (error: any) {
    console.error('Error fetching student progress:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

/**
 * GET /api/analytics/student/:userId/dashboard
 * Get real-time dashboard data for a student
 */
router.get('/student/:userId/dashboard', async (req, res) => {
  try {
    const { userId } = req.params;
    const dashboard = await analyticsService.getDashboardData(userId);

    res.json({
      success: true,
      data: dashboard,
    });
  } catch (error: any) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

/**
 * GET /api/analytics/student/:userId/errors
 * Analyze error patterns and skill gaps
 */
router.get('/student/:userId/errors', async (req, res) => {
  try {
    const { userId } = req.params;
    const analysis = await analyticsService.analyzeErrorPatterns(userId);

    res.json({
      success: true,
      data: analysis,
    });
  } catch (error: any) {
    console.error('Error analyzing error patterns:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

/**
 * GET /api/analytics/costs
 * Get cost analytics with optional date range
 * Query params: startDate, endDate (ISO format)
 */
router.get('/costs', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate as string) : undefined;
    const end = endDate ? new Date(endDate as string) : undefined;

    const costs = await analyticsService.getCostAnalytics(start, end);

    res.json({
      success: true,
      data: costs,
    });
  } catch (error: any) {
    console.error('Error fetching cost analytics:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

/**
 * GET /api/analytics/topics
 * Get topic analytics (which topics are most studied)
 */
router.get('/topics', async (req, res) => {
  try {
    const topics = await analyticsService.getTopicAnalytics();

    res.json({
      success: true,
      data: topics,
    });
  } catch (error: any) {
    console.error('Error fetching topic analytics:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

/**
 * GET /api/analytics/leaderboard
 * Get leaderboard of top students
 * Query params: metric (sessions|time|success_rate), limit (default 10)
 */
router.get('/leaderboard', async (req, res) => {
  try {
    const metric = (req.query.metric as 'sessions' | 'time' | 'success_rate') || 'sessions';
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

    const leaderboard = await analyticsService.getLeaderboard(metric, limit);

    res.json({
      success: true,
      data: leaderboard,
    });
  } catch (error: any) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

export default router;
