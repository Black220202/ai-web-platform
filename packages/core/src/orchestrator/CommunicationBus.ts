import { EventEmitter } from 'events';
import { AgentMessage, MessageType } from '@ai-web-platform/shared';

export class CommunicationBus extends EventEmitter {
  private messages: AgentMessage[] = [];
  private subscriptions: Map<string, Set<string>> = new Map();
  private maxHistorySize: number = 10000;

  constructor() {
    super();
  }

  send(message: AgentMessage): void {
    message.timestamp = new Date().toISOString();
    message.id = message.id || `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    this.messages.push(message);
    if (this.messages.length > this.maxHistorySize) {
      this.messages.shift();
    }

    for (const recipientId of message.to) {
      this.emit(`message:${recipientId}`, message);
      const agentSubs = this.subscriptions.get(recipientId);
      if (agentSubs) {
        agentSubs.add(message.id);
      }
    }

    this.emit('message:sent', message);
  }

  broadcast(message: Omit<AgentMessage, 'id' | 'timestamp' | 'read'>): void {
    const fullMessage: AgentMessage = {
      ...message,
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      read: false,
    };

    this.messages.push(fullMessage);
    this.emit('broadcast', fullMessage);
    this.emit(`project:${message.projectId}`, fullMessage);
  }

  subscribe(agentId: string, callback: (message: AgentMessage) => void): void {
    if (!this.subscriptions.has(agentId)) {
      this.subscriptions.set(agentId, new Set());
    }
    this.on(`message:${agentId}`, callback);
  }

  unsubscribe(agentId: string): void {
    this.removeAllListeners(`message:${agentId}`);
    this.subscriptions.delete(agentId);
  }

  getConversationHistory(projectId: string, limit: number = 50): AgentMessage[] {
    return this.messages
      .filter((m) => m.projectId === projectId)
      .slice(-limit);
  }

  getAgentConversation(agentId: string, limit: number = 20): AgentMessage[] {
    return this.messages
      .filter((m) => m.from === agentId || m.to.includes(agentId))
      .slice(-limit);
  }

  getMessagesByType(type: MessageType, limit: number = 50): AgentMessage[] {
    return this.messages
      .filter((m) => m.type === type)
      .slice(-limit);
  }

  getUnreadMessages(agentId: string): AgentMessage[] {
    return this.messages.filter(
      (m) => m.to.includes(agentId) && !m.read
    );
  }

  markAsRead(messageId: string): void {
    const message = this.messages.find((m) => m.id === messageId);
    if (message) {
      message.read = true;
    }
  }

  requestResponse(
    from: string,
    to: string[],
    content: string,
    projectId: string,
    taskId?: string
  ): Promise<AgentMessage> {
    return new Promise((resolve) => {
      const handler = (response: AgentMessage) => {
        if (response.from === to[0] && response.projectId === projectId) {
          this.removeListener(`message:${from}`, handler);
          resolve(response);
        }
      };

      const timeout = setTimeout(() => {
        this.removeListener(`message:${from}`, handler);
        resolve({
          id: `timeout-${Date.now()}`,
          from: 'system',
          to: [from],
          type: MessageType.SYSTEM_NOTIFICATION,
          content: 'Response timeout',
          metadata: { timeout: true },
          projectId,
          timestamp: new Date().toISOString(),
          read: false,
        });
      }, 30000);

      this.on(`message:${from}`, (msg: AgentMessage) => {
        clearTimeout(timeout);
        handler(msg);
      });

      this.send({
        id: `req-${Date.now()}`,
        from,
        to,
        type: MessageType.TASK_ASSIGNMENT,
        content,
        metadata: {},
        projectId,
        taskId,
        timestamp: new Date().toISOString(),
        read: false,
      });
    });
  }

  getStatistics(): {
    totalMessages: number;
    messagesByType: Record<string, number>;
    activeSubscriptions: number;
  } {
    const messagesByType: Record<string, number> = {};
    for (const msg of this.messages) {
      messagesByType[msg.type] = (messagesByType[msg.type] || 0) + 1;
    }

    return {
      totalMessages: this.messages.length,
      messagesByType,
      activeSubscriptions: this.subscriptions.size,
    };
  }

  clear(): void {
    this.messages = [];
    this.subscriptions.clear();
    this.removeAllListeners();
  }
}
