import { Router, Request, Response } from 'express';
import { AgentOrchestrator } from '@ai-web-platform/core';
import { AgentFactory } from '@ai-web-platform/core';
import { AgentRole } from '@ai-web-platform/shared';

export function agentRoutes(orchestrator: AgentOrchestrator): Router {
  const router = Router();

  router.post('/register', async (req: Request, res: Response) => {
    try {
      const { name, role, capabilities, modelProvider, maxConcurrentTasks } = req.body;

      const agent = await orchestrator.registerAgent({
        agentId: `${role}-${Date.now()}`,
        name: name || `${role} Agent`,
        role,
        capabilities: capabilities || [],
        status: 'idle',
        modelProvider: modelProvider || 'openai',
        maxConcurrentTasks: maxConcurrentTasks || 2,
      });

      res.status(201).json({ id: agent.id, name: agent.name, role: agent.role });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  router.post('/factory', async (req: Request, res: Response) => {
    try {
      const { role, llmConfig } = req.body;
      const factory = AgentFactory.getInstance();
      const agent = await factory.createAgent(role as AgentRole, { llmConfig });
      res.status(201).json({ id: agent.id, name: agent.name, role: agent.role });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  router.post('/team', async (req: Request, res: Response) => {
    try {
      const { roles, llmConfig } = req.body;
      const factory = AgentFactory.getInstance();
      const agents = await factory.createAgentTeam(roles as AgentRole[], llmConfig);
      const registrations = await Promise.all(
        agents.map((agent) =>
          orchestrator.registerAgent({
            agentId: agent.id,
            name: agent.name,
            role: agent.role,
            capabilities: agent.capabilities,
            status: 'idle',
            modelProvider: 'openai',
            maxConcurrentTasks: 2,
          })
        )
      );
      res.status(201).json(registrations);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      await orchestrator.unregisterAgent(req.params.id);
      res.json({ message: 'Agent unregistered' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  router.get('/', async (_req: Request, res: Response) => {
    try {
      const metrics = await orchestrator.getMetrics();
      res.json({
        agentUtilization: metrics.agentUtilization,
        totalTasks: metrics.totalTasksProcessed,
        errorRate: metrics.errorRate,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}
