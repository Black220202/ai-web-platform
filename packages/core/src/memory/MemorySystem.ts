import { MemoryEntry, MemoryType, MemoryScope, Artifact } from '@ai-web-platform/shared';
import { VectorStore } from './VectorStore';

export class MemorySystem {
  private vectorStore: VectorStore;
  private shortTermMemory: Map<string, MemoryEntry[]> = new Map();
  private projectMemories: Map<string, MemoryEntry[]> = new Map();
  private agentMemories: Map<string, MemoryEntry[]> = new Map();

  constructor(config: { provider: string; indexName: string; dimension: number }) {
    this.vectorStore = new VectorStore(config);
  }

  async initializeAgentMemory(agentId: string): Promise<void> {
    this.agentMemories.set(agentId, []);
  }

  async createProjectMemorySpace(projectId: string): Promise<void> {
    this.projectMemories.set(projectId, []);
    await this.vectorStore.createIndex(`project-${projectId}`, 1536);
  }

  async store(entry: MemoryEntry): Promise<void> {
    const embedding = await this.generateEmbedding(entry.content);
    entry.embedding = embedding;
    entry.timestamp = new Date().toISOString();

    if (entry.scope === MemoryScope.GLOBAL) {
      this.shortTermMemory.set(entry.id, [entry]);
    } else if (entry.scope === MemoryScope.PROJECT || entry.scope === MemoryScope.TASK) {
      const existing = this.projectMemories.get(entry.projectId) || [];
      existing.push(entry);
      if (existing.length > 100) existing.shift();
      this.projectMemories.set(entry.projectId, existing);
    } else if (entry.scope === MemoryScope.AGENT && entry.agentId) {
      const existing = this.agentMemories.get(entry.agentId) || [];
      existing.push(entry);
      if (existing.length > 50) existing.shift();
      this.agentMemories.set(entry.agentId, existing);
    }

    await this.vectorStore.upsert(`project-${entry.projectId}`, [{
      id: entry.id,
      values: embedding,
      metadata: {
        type: entry.type,
        scope: entry.scope,
        agentId: entry.agentId || '',
        projectId: entry.projectId,
        content: entry.content,
        timestamp: entry.timestamp,
      },
    }]);
  }

  async storeContext(
    projectId: string,
    key: string,
    value: unknown,
    scope: string = 'project'
  ): Promise<void> {
    const entry: MemoryEntry = {
      id: `ctx-${Date.now()}`,
      agentId: undefined,
      projectId,
      type: MemoryType.PROJECT_STATE,
      scope: scope as MemoryScope,
      content: JSON.stringify({ key, value }),
      embedding: [],
      metadata: { key },
      timestamp: new Date().toISOString(),
    };
    await this.store(entry);
  }

  async storeArtifact(task: any, artifacts: string[]): Promise<void> {
    for (const artifactId of artifacts) {
      const entry: MemoryEntry = {
        id: `art-${artifactId}`,
        agentId: task.assignedAgentId,
        projectId: task.projectId,
        type: MemoryType.CODE_SNIPPET,
        scope: MemoryScope.TASK,
        content: `Artifact ${artifactId} for task ${task.id}`,
        embedding: [],
        metadata: { taskId: task.id, artifactId },
        timestamp: new Date().toISOString(),
      };
      await this.store(entry);
    }
  }

  async storeError(taskId: string, errors: string[]): Promise<void> {
    const entry: MemoryEntry = {
      id: `err-${taskId}-${Date.now()}`,
      agentId: undefined,
      projectId: '',
      type: MemoryType.ERROR_PATTERN,
      scope: MemoryScope.GLOBAL,
      content: JSON.stringify({ taskId, errors }),
      embedding: [],
      metadata: { taskId, errorCount: errors.length },
      timestamp: new Date().toISOString(),
    };
    await this.store(entry);
  }

  async storeFeedback(projectId: string, feedback: any): Promise<void> {
    const entry: MemoryEntry = {
      id: `fb-${projectId}-${Date.now()}`,
      agentId: undefined,
      projectId,
      type: MemoryType.USER_FEEDBACK,
      scope: MemoryScope.PROJECT,
      content: JSON.stringify(feedback),
      embedding: [],
      metadata: { type: 'iteration_feedback' },
      timestamp: new Date().toISOString(),
    };
    await this.store(entry);
  }

  async getRecentFeedback(projectId: string): Promise<MemoryEntry[]> {
    const memories = this.projectMemories.get(projectId) || [];
    return memories
      .filter((m) => m.type === MemoryType.USER_FEEDBACK)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);
  }

  async search(
    projectId: string,
    query: string,
    limit: number = 10
  ): Promise<MemoryEntry[]> {
    const queryEmbedding = await this.generateEmbedding(query);
    const results = await this.vectorStore.query(
      `project-${projectId}`,
      queryEmbedding,
      limit
    );

    return results.map((r: any) => ({
      id: r.id,
      agentId: r.metadata?.agentId,
      projectId: r.metadata?.projectId,
      type: r.metadata?.type as MemoryType,
      scope: r.metadata?.scope as MemoryScope,
      content: r.metadata?.content || '',
      embedding: [],
      metadata: r.metadata || {},
      timestamp: r.metadata?.timestamp || new Date().toISOString(),
    }));
  }

  async searchGlobal(query: string, limit: number = 5): Promise<MemoryEntry[]> {
    const results: MemoryEntry[] = [];
    for (const [projectId] of this.projectMemories) {
      const projectResults = await this.search(projectId, query, Math.ceil(limit / this.projectMemories.size));
      results.push(...projectResults);
    }
    return results.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ).slice(0, limit);
  }

  async getAgentMemory(agentId: string): Promise<MemoryEntry[]> {
    return this.agentMemories.get(agentId) || [];
  }

  async getProjectContext(projectId: string): Promise<Record<string, unknown>> {
    const memories = this.projectMemories.get(projectId) || [];
    const context: Record<string, unknown> = {};
    for (const memory of memories) {
      if (memory.type === MemoryType.PROJECT_STATE) {
        try {
          const parsed = JSON.parse(memory.content);
          context[parsed.key as string] = parsed.value;
        } catch { /* skip */ }
      }
    }
    return context;
  }

  async consolidateShortTermMemory(): Promise<void> {
    const allEntries = Array.from(this.shortTermMemory.values()).flat();
    for (const entry of allEntries) {
      const targetMap = entry.scope === MemoryScope.GLOBAL ? this.shortTermMemory : this.projectMemories;
      const existing = targetMap.get(entry.projectId) || [];
      if (existing.length >= 1000) {
        existing.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        existing.splice(0, existing.length - 1000);
      }
    }
  }

  private async generateEmbedding(text: string): Promise<number[]> {
    return this.vectorStore.generateEmbedding(text);
  }

  async cleanup(): Promise<void> {
    this.shortTermMemory.clear();
    this.projectMemories.clear();
    this.agentMemories.clear();
    await this.vectorStore.cleanup();
  }
}
