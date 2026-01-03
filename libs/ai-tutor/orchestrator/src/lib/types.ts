/**
 * Orchestrator Types
 * Defines the core data structures for the tutoring orchestrator
 */

export interface ProblemStep {
  stepNumber: number;
  instruction: string;
  expectedAnswer?: string;
  hints: string[];
  validationRules?: ValidationRule[];
}

export interface ValidationRule {
  type: 'exact' | 'numeric' | 'algebraic' | 'keyword';
  value: string | number;
  tolerance?: number; // for numeric comparisons
}

export interface Problem {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  topic: string;
  steps: ProblemStep[];
  finalAnswer: string;
}

export interface SessionState {
  sessionId: string;
  userId: string;
  problemId?: string;
  currentStep: number;
  totalSteps: number;
  hintsUsed: number[];
  attemptsPerStep: Record<number, number>;
  startedAt: Date;
  lastInteractionAt: Date;
  completed: boolean;
}

export interface ConversationContext {
  sessionState: SessionState;
  problem?: Problem;
  studentMessage: string;
  conversationHistory: ConversationMessage[];
}

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export enum InteractionType {
  QUESTION = 'question',
  HINT_REQUEST = 'hint_request',
  ANSWER_ATTEMPT = 'answer_attempt',
  CLARIFICATION = 'clarification',
  ENCOURAGEMENT = 'encouragement',
  EXPLANATION = 'explanation',
}

export interface OrchestratorResponse {
  aiResponse: string;
  interactionType: InteractionType;
  currentStep: number;
  hintsUsed: number;
  isCorrect: boolean | null;
  shouldMoveToNextStep: boolean;
  metadata: {
    problemProgress: number; // 0-100%
    confidence: number; // 0-1
    nextAction: string;
  };
}

export interface PedagogicalRules {
  maxHintsPerStep: number;
  maxAttemptsPerStep: number;
  encouragementFrequency: number;
  responseMaxLength: number;
  allowSkipStep: boolean;
}
