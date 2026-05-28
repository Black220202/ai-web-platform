import { Router, Request, Response } from 'express';
import { AgentOrchestrator } from '@ai-web-platform/core';

export function analyticsRoutes(orchestrator: AgentOrchestrator): Router {
  const router = Router();

  router.get('/metrics', async (_req: Request, res: Response) => {
    try {
      const metrics = await orchestrator.getMetrics();
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  router.get('/dashboard', async (_req: Request, res: Response) => {
    try {
      const metrics = await orchestrator.getMetrics();
      res.json({
        activeProjects: 0,
        totalAgents: Object.keys(metrics.agentUtilization).length,
        activeAgents: Object.values(metrics.agentUtilization).filter((v) => v > 0).length,
        tasksCompleted: metrics.completedTasks,
        tasksPending: metrics.activeTasks,
        averageQualityScore: 0,
        errorRate: metrics.errorRate,
        systemUptime: process.uptime(),
        iterationEfficiency: metrics.iterationEfficiency,
        totalCost: metrics.totalCost,
        tokensUsed: metrics.tokensUsed,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}
