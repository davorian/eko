// Core domain types for the Eko Math Tutor

/**
 * Supported LLM providers
 */
export enum LLMProvider {
  ANTHROPIC = 'anthropic',
  OPENAI = 'openai',
  OLLAMA = 'ollama',
}

/**
 * LLM model configuration
 */
export interface LLMModel {
  provider: LLMProvider;
  modelId: string;
  name: string;
  maxTokens: number;
  costPer1kTokens: {
    input: number;
    output: number;
  };
}

/**
 * Student difficulty level
 */
export enum DifficultyLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
}

/**
 * Mathematical topic areas
 */
export enum MathTopic {
  ALGEBRA = 'algebra',
  GEOMETRY = 'geometry',
  CALCULUS = 'calculus',
  STATISTICS = 'statistics',
  TRIGONOMETRY = 'trigonometry',
  LINEAR_ALGEBRA = 'linear_algebra',
}

/**
 * Student profile
 */
export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  gradeLevel: number;
  difficultyLevel: DifficultyLevel;
  strengths: MathTopic[];
  weaknesses: MathTopic[];
  learningStyle: 'visual' | 'auditory' | 'kinesthetic' | 'mixed';
}

/**
 * Tutoring session message
 */
export interface TutoringMessage {
  id: string;
  sessionId: string;
  role: 'student' | 'tutor' | 'system';
  content: string;
  timestamp: Date;
  metadata?: {
    tokens?: number;
    cost?: number;
    confidence?: number;
  };
}

/**
 * Tutoring session
 */
export interface TutoringSession {
  id: string;
  studentId: string;
  topic: MathTopic;
  startedAt: Date;
  endedAt?: Date;
  messages: TutoringMessage[];
  totalCost: number;
  status: 'active' | 'completed' | 'paused';
}

/**
 * Pedagogical strategy
 */
export enum PedagogicalStrategy {
  SOCRATIC = 'socratic',
  GUIDED_PRACTICE = 'guided_practice',
  WORKED_EXAMPLE = 'worked_example',
  CONCEPTUAL_EXPLANATION = 'conceptual_explanation',
}

/**
 * LLM request parameters
 */
export interface LLMRequest {
  model: string;
  messages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }>;
  maxTokens?: number;
  temperature?: number;
  topP?: number;
}

/**
 * LLM response
 */
export interface LLMResponse {
  content: string;
  model: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
  cost: number;
  finishReason: 'stop' | 'length' | 'error';
}
