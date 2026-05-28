export const PLATFORM_NAME = 'Aigenix Studio';
export const PLATFORM_VERSION = '1.0.0';
export const PLATFORM_DESCRIPTION = 'Autonomous Multi-Agent AI Web Development Platform';

export const DEFAULT_MAX_ITERATIONS = 10;
export const DEFAULT_QUALITY_THRESHOLD = 85;
export const DEFAULT_TASK_TIMEOUT = 300000;
export const MAX_CONCURRENT_AGENTS = 10;
export const MEMORY_EMBEDDING_DIMENSION = 1536;

export const AGENT_CAPABILITIES: Record<string, string[]> = {
  project_manager: [
    'requirement_analysis',
    'task_decomposition',
    'project_planning',
    'resource_allocation',
    'progress_tracking',
    'dependency_management',
    'conflict_resolution',
  ],
  ui_ux_designer: [
    'wireframing',
    'responsive_design',
    'prototyping',
    'design_system_creation',
    'accessibility_design',
    'interaction_design',
    'visual_hierarchy',
    'branding',
  ],
  frontend_developer: [
    'react_development',
    'nextjs_development',
    'tailwind_css',
    'typescript',
    'framer_motion',
    'responsive_implementation',
    'component_architecture',
    'state_management',
    'api_integration',
  ],
  backend_developer: [
    'api_development',
    'database_design',
    'authentication',
    'websocket_implementation',
    'server_optimization',
    'security_implementation',
    'microservices',
  ],
  fullstack_developer: [
    'full_stack_development',
    'end_to_end_implementation',
    'devops',
    'ci_cd_pipelines',
    'cloud_deployment',
  ],
  tester: [
    'e2e_testing',
    'unit_testing',
    'visual_regression',
    'performance_testing',
    'accessibility_testing',
    'cross_browser_testing',
    'lighthouse_audits',
    'console_error_detection',
  ],
  critic_reviewer: [
    'code_review',
    'design_review',
    'ux_evaluation',
    'quality_assessment',
    'accessibility_audit',
    'performance_review',
    'seo_analysis',
    'improvement_suggestion',
  ],
  devops_engineer: [
    'docker_containerization',
    'kubernetes_orchestration',
    'ci_cd_setup',
    'monitoring_setup',
    'scaling_configuration',
    'security_hardening',
  ],
  seo_specialist: [
    'seo_audit',
    'meta_tag_optimization',
    'structured_data',
    'performance_optimization',
    'content_strategy',
    'analytics_setup',
  ],
};

export const DEPLOYMENT_PLATFORMS = ['vercel', 'netlify', 'docker', 'kubernetes', 'aws', 'gcp', 'azure'];

export const ERROR_CODES = {
  AGENT_BUSY: 'AGENT_BUSY',
  AGENT_NOT_FOUND: 'AGENT_NOT_FOUND',
  TASK_FAILED: 'TASK_FAILED',
  TASK_TIMEOUT: 'TASK_TIMEOUT',
  DEPENDENCY_FAILURE: 'DEPENDENCY_FAILURE',
  MERGE_CONFLICT: 'MERGE_CONFLICT',
  QUALITY_THRESHOLD_NOT_MET: 'QUALITY_THRESHOLD_NOT_MET',
  HUMAN_INTERVENTION_REQUIRED: 'HUMAN_INTERVENTION_REQUIRED',
  MEMORY_CORRUPTION: 'MEMORY_CORRUPTION',
  VECTOR_DB_ERROR: 'VECTOR_DB_ERROR',
  API_RATE_LIMIT: 'API_RATE_LIMIT',
  CONTEXT_WINDOW_EXCEEDED: 'CONTEXT_WINDOW_EXCEEDED',
  DEPLOYMENT_FAILED: 'DEPLOYMENT_FAILED',
};
