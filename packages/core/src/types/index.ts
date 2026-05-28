export interface OrchestratorConfig {
  maxConcurrentAgents: number;
  taskTimeout: number;
  maxRetries: number;
  qualityThreshold: number;
  maxIterations: number;
  enableAutoRecovery: boolean;
  enableParallelExecution: boolean;
  enableHumanOverride: boolean;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  vectorStoreConfig: {
    provider: 'pinecone' | 'pgvector' | 'memory';
    indexName: string;
    dimension: number;
  };
  redisConfig: {
    host: string;
    port: number;
    password?: string;
  };
  llmConfig: {
    provider: 'openai' | 'anthropic' | 'azure' | 'ollama';
    apiKey: string;
    model: string;
    maxTokens: number;
    temperature: number;
    costLimit: number;
  };
}

export interface OrchestratorMetrics {
  totalTasksProcessed: number;
  activeTasks: number;
  completedTasks: number;
  failedTasks: number;
  averageProcessingTime: number;
  agentUtilization: Record<string, number>;
  errorRate: number;
  memoryUsage: number;
  tokensUsed: number;
  totalCost: number;
  iterationEfficiency: number;
}

export interface AgentRegistration {
  agentId: string;
  name: string;
  role: string;
  capabilities: string[];
  status: string;
  modelProvider: string;
  maxConcurrentTasks: number;
}

export interface TaskAssignment {
  taskId: string;
  agentId: string;
  projectId: string;
  priority: number;
  context: Record<string, unknown>;
  deadline?: string;
}

export interface ExecutionResult {
  taskId: string;
  agentId: string;
  status: 'success' | 'failure' | 'partial';
  output: Record<string, unknown>;
  artifacts: string[];
  metrics: {
    duration: number;
    tokensUsed: number;
    cost: number;
    qualityScore?: number;
  };
  errors?: string[];
  suggestions?: string[];
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  description: string;
  triggers: string[];
  steps: WorkflowStepDef[];
  fallbackStrategy: 'retry' | 'skip' | 'halt' | 'alternative' | 'human';
  conditions: Record<string, unknown>;
  timeout: number;
}

export interface WorkflowStepDef {
  id: string;
  name: string;
  agentRole: string;
  taskTemplate: string;
  inputMapping: Record<string, string>;
  outputMapping: Record<string, string>;
  validationRules: string[];
  retryCount: number;
  maxRetries: number;
  timeout: number;
  dependencies: string[];
}
