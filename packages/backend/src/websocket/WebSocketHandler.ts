import { Server as SocketIOServer, Socket } from 'socket.io';
import { AgentOrchestrator } from '@ai-web-platform/core';
import { MessageType, AgentMessage } from '@ai-web-platform/shared';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  agentId?: string;
}

export class WebSocketHandler {
  private io: SocketIOServer;
  private orchestrator: AgentOrchestrator;
  private connectedClients: Map<string, AuthenticatedSocket> = new Map();

  constructor(io: SocketIOServer, orchestrator: AgentOrchestrator) {
    this.io = io;
    this.orchestrator = orchestrator;
    this.initialize();
  }

  private initialize(): void {
    this.io.on('connection', (socket: AuthenticatedSocket) => {
      console.log(`Client connected: ${socket.id}`);

      this.connectedClients.set(socket.id, socket);

      socket.on('authenticate', (data: { userId?: string; agentId?: string }) => {
        socket.userId = data.userId;
        socket.agentId = data.agentId;
        socket.join(`user:${data.userId}`);
        if (data.agentId) {
          socket.join(`agent:${data.agentId}`);
        }
        socket.emit('authenticated', { success: true });
      });

      socket.on('subscribe:project', (projectId: string) => {
        socket.join(`project:${projectId}`);
        socket.emit('subscribed', { projectId });
      });

      socket.on('unsubscribe:project', (projectId: string) => {
        socket.leave(`project:${projectId}`);
      });

      socket.on('agent:message', (message: Partial<AgentMessage>) => {
        this.handleAgentMessage(socket, message);
      });

      socket.on('project:start', async (data: { name: string; requirements: string; techStack: string[] }) => {
        try {
          const project = await this.orchestrator.createProject({
            name: data.name,
            description: '',
            userRequirements: data.requirements,
            techStack: data.techStack || ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
            userId: socket.userId || 'anonymous',
          });

          this.orchestrator.startProject(project.id).catch(console.error);

          socket.emit('project:created', project);
          this.broadcastToProject(project.id, 'project:status', {
            projectId: project.id,
            status: project.status,
          });
        } catch (error: any) {
          socket.emit('error', { message: error.message });
        }
      });

      socket.on('project:pause', async (projectId: string) => {
        await this.orchestrator.pauseProject(projectId);
        this.broadcastToProject(projectId, 'project:status', {
          projectId,
          status: 'paused',
        });
      });

      socket.on('project:resume', async (projectId: string) => {
        await this.orchestrator.resumeProject(projectId);
        this.broadcastToProject(projectId, 'project:status', {
          projectId,
          status: 'resumed',
        });
      });

      socket.on('human:intervention', (data: { projectId: string; instructions: string }) => {
        this.orchestrator.handleHumanIntervention(data.projectId, data.instructions);
        this.broadcastToProject(data.projectId, 'human:intervention', {
          projectId: data.projectId,
          instructions: data.instructions,
        });
      });

      socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
        this.connectedClients.delete(socket.id);
      });
    });

    this.orchestrator.on('task:assigned', (data) => {
      this.broadcastToProject(data.task.projectId, 'task:assigned', {
        task: data.task,
        agent: { id: data.agent.id, name: data.agent.name },
      });
    });

    this.orchestrator.on('task:completed', (data) => {
      this.broadcastToProject(data.task.projectId, 'task:completed', {
        taskId: data.task.id,
        agentId: data.agent.id,
        duration: data.duration,
      });
    });

    this.orchestrator.on('task:failed', (data) => {
      this.broadcastToProject(data.task.projectId, 'task:failed', {
        taskId: data.task.id,
        errors: data.errors,
      });
    });

    this.orchestrator.on('project:completed', (project) => {
      this.broadcastToProject(project.id, 'project:completed', {
        projectId: project.id,
        qualityScore: project.currentQualityScore,
      });
    });

    this.orchestrator.on('agent:registered', (agent) => {
      this.io.emit('agent:status', {
        agentId: agent.id,
        name: agent.name,
        role: agent.role,
        status: 'registered',
      });
    });

    this.orchestrator.on('iteration:start', (data) => {
      this.broadcastToProject(data.projectId, 'iteration:start', data);
    });

    this.orchestrator.on('iteration:complete', (data) => {
      this.broadcastToProject(data.projectId, 'iteration:complete', data);
    });

    this.orchestrator.on('project:needs_human_review', (project) => {
      this.broadcastToProject(project.id, 'project:needs_review', {
        projectId: project.id,
        qualityScore: project.currentQualityScore,
        message: 'Project needs human review',
      });
    });
  }

  private async handleAgentMessage(socket: AuthenticatedSocket, message: Partial<AgentMessage>): Promise<void> {
    const fullMessage: AgentMessage = {
      id: `msg-${Date.now()}`,
      from: socket.agentId || socket.id,
      to: message.to || [],
      type: message.type || MessageType.SYSTEM_NOTIFICATION,
      content: message.content || '',
      metadata: message.metadata || {},
      projectId: message.projectId || '',
      taskId: message.taskId,
      timestamp: new Date().toISOString(),
      read: false,
    };

    this.io.to(`project:${fullMessage.projectId}`).emit('agent:message', fullMessage);

    for (const recipientId of fullMessage.to) {
      this.io.to(`agent:${recipientId}`).emit('agent:message', fullMessage);
    }
  }

  private broadcastToProject(projectId: string, event: string, data: any): void {
    this.io.to(`project:${projectId}`).emit(event, data);
  }

  getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }

  getClientsInProject(projectId: string): number {
    const room = this.io.sockets.adapter.rooms.get(`project:${projectId}`);
    return room ? room.size : 0;
  }
}
