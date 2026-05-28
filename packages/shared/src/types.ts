export enum AgentRole {
  PROJECT_MANAGER = 'project_manager',
  UI_UX_DESIGNER = 'ui_ux_designer',
  FRONTEND_DEVELOPER = 'frontend_developer',
  BACKEND_DEVELOPER = 'backend_developer',
  FULLSTACK_DEVELOPER = 'fullstack_developer',
  TESTER = 'tester',
  CRITIC_REVIEWER = 'critic_reviewer',
  DEVOPS_ENGINEER = 'devops_engineer',
  SEO_SPECIALIST = 'seo_specialist',
}

export enum AgentStatus {
  IDLE = 'idle',
  THINKING = 'thinking',
  WORKING = 'working',
  WAITING = 'waiting',
  REVIEWING = 'reviewing',
  ERROR = 'error',
  COMPLETED = 'completed',
}

export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  BLOCKED = 'blocked',
  FAILED = 'failed',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum TaskPriority {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export enum ProjectStatus {
  PLANNING = 'planning',
  DESIGNING = 'designing',
  DEVELOPING = 'developing',
  TESTING = 'testing',
  REVIEWING = 'reviewing',
  DEPLOYING = 'deploying',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export enum MessageType {
  TASK_ASSIGNMENT = 'task_assignment',
  TASK_UPDATE = 'task_update',
  TASK_COMPLETION = 'task_completion',
  REVIEW_REQUEST = 'review_request',
  REVIEW_FEEDBACK = 'review_feedback',
  DESIGN_PROPOSAL = 'design_proposal',
  CODE_SUBMISSION = 'code_submission',
  ERROR_REPORT = 'error_report',
  CONFLICT_DETECTED = 'conflict_detected',
  CONFLICT_RESOLVED = 'conflict_resolved',
  DEPLOYMENT_STATUS = 'deployment_status',
  AGENT_STATUS_CHANGE = 'agent_status_change',
  SYSTEM_NOTIFICATION = 'system_notification',
  HUMAN_INTERVENTION = 'human_intervention',
  MEMORY_UPDATE = 'memory_update',
  ITERATION_COMPLETE = 'iteration_complete',
  QUALITY_CHECK = 'quality_check',
}

export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  status: AgentStatus;
  capabilities: string[];
  currentTaskId?: string;
  memoryScope: MemoryScope;
  performance: AgentPerformance;
  createdAt: string;
  updatedAt: string;
}

export interface AgentPerformance {
  tasksCompleted: number;
  tasksFailed: number;
  averageCompletionTime: number;
  qualityScore: number;
  iterationEfficiency: number;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedAgentId?: string;
  dependencies: string[];
  parentTaskId?: string;
  subtasks: string[];
  acceptanceCriteria: string[];
  estimatedHours: number;
  actualHours: number;
  iteration: number;
  qualityScore?: number;
  feedback?: string[];
  artifacts: Artifact[];
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  userRequirements: string;
  status: ProjectStatus;
  techStack: string[];
  designSystem?: DesignSystem;
  tasks: string[];
  agents: string[];
  currentIteration: number;
  maxIterations: number;
  qualityThreshold: number;
  currentQualityScore: number;
  deploymentUrl?: string;
  repositoryUrl?: string;
  vectorMemoryId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DesignSystem {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  headingFont: string;
  borderRadius: string;
  spacingScale: string;
  designStyle: DesignStyle;
  glassEffect: boolean;
  animations: boolean;
  darkMode: boolean;
}

export enum DesignStyle {
  GLASSMORPHISM = 'glassmorphism',
  BRUTALISM = 'brutalism',
  MINIMALISM = 'minimalism',
  MODERN_SAAS = 'modern_saas',
  FUTURISTIC = 'futuristic',
  NEUMORPHISM = 'neumorphism',
  CORPORATE = 'corporate',
  CUSTOM = 'custom',
}

export interface Artifact {
  id: string;
  taskId: string;
  type: ArtifactType;
  name: string;
  path: string;
  content: string;
  metadata: Record<string, unknown>;
  version: number;
  createdAt: string;
}

export enum ArtifactType {
  WIREFRAME = 'wireframe',
  DESIGN_MOCKUP = 'design_mockup',
  COMPONENT = 'component',
  PAGE = 'page',
  API_ENDPOINT = 'api_endpoint',
  SCHEMA = 'schema',
  CONFIG = 'config',
  TEST = 'test',
  DOCUMENTATION = 'documentation',
  SCREENSHOT = 'screenshot',
  DEPLOYMENT = 'deployment',
}

export interface MemoryEntry {
  id: string;
  agentId: string;
  projectId: string;
  type: MemoryType;
  scope: MemoryScope;
  content: string;
  embedding: number[];
  metadata: Record<string, unknown>;
  timestamp: string;
  ttl?: number;
}

export enum MemoryType {
  TASK_CONTEXT = 'task_context',
  CODE_SNIPPET = 'code_snippet',
  DESIGN_DECISION = 'design_decision',
  ARCHITECTURE_DECISION = 'architecture_decision',
  ERROR_PATTERN = 'error_pattern',
  USER_FEEDBACK = 'user_feedback',
  AGENT_COMMUNICATION = 'agent_communication',
  LEARNING = 'learning',
  PROJECT_STATE = 'project_state',
}

export enum MemoryScope {
  GLOBAL = 'global',
  PROJECT = 'project',
  AGENT = 'agent',
  TASK = 'task',
  SESSION = 'session',
}

export interface AgentMessage {
  id: string;
  from: string;
  to: string[];
  type: MessageType;
  content: string;
  metadata: Record<string, unknown>;
  projectId: string;
  taskId?: string;
  timestamp: string;
  read: boolean;
}

export interface IterationCycle {
  id: string;
  projectId: string;
  iterationNumber: number;
  tasks: string[];
  startTime: string;
  endTime?: string;
  qualityScore: number;
  improvements: string[];
  feedback: string[];
  status: 'active' | 'completed' | 'failed';
}

export interface QualityMetrics {
  overallScore: number;
  designScore: number;
  functionalityScore: number;
  performanceScore: number;
  accessibilityScore: number;
  seoScore: number;
  codeQualityScore: number;
  responsivenessScore: number;
  details: Record<string, number>;
}

export interface DeploymentConfig {
  platform: 'vercel' | 'netlify' | 'docker' | 'kubernetes' | 'custom';
  url?: string;
  branch: string;
  environment: 'development' | 'staging' | 'production';
  buildCommand: string;
  outputDirectory: string;
  environmentVariables: Record<string, string>;
  autoDeploy: boolean;
}

export interface AgentPrompt {
  role: AgentRole;
  systemPrompt: string;
  taskPrompt: string;
  context: string[];
  constraints: string[];
  outputFormat: string;
}

export interface WorkflowStep {
  id: string;
  name: string;
  agentRole: AgentRole;
  input: string[];
  output: string[];
  validationRules?: string[];
  retryCount: number;
  maxRetries: number;
  timeout: number;
}

export interface AutonomousWorkflow {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  triggers: string[];
  conditions: Record<string, unknown>;
  fallbackStrategy: 'retry' | 'skip' | 'human_intervention' | 'alternative';
}

export interface DashboardMetrics {
  activeProjects: number;
  totalAgents: number;
  activeAgents: number;
  tasksCompleted: number;
  tasksPending: number;
  averageQualityScore: number;
  deploymentCount: number;
  iterationEfficiency: number;
  agentUtilization: number;
  errorRate: number;
  systemUptime: number;
  memoryUsage: number;
}
