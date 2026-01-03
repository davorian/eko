/**
 * Pedagogy Engine
 * Determines teaching strategies based on Harvard research principles
 */

import { StudentIntent, AnalyzedMessage } from './conversation-analyzer';
import { SessionState, Problem } from './types';
import { SemanticGraph, MathConcept } from './semantic-graph-builder';

export interface TeachingStrategy {
  approach: TeachingApproach;
  guidance: string;
  nextAction: NextAction;
  hintLevel: number;
  encouragementNeeded: boolean;
  shouldRevealAnswer: boolean;
  cognitiveLoad: 'low' | 'medium' | 'high';
}

export enum TeachingApproach {
  SOCRATIC_QUESTIONING = 'socratic_questioning',
  GUIDED_DISCOVERY = 'guided_discovery',
  DIRECT_INSTRUCTION = 'direct_instruction',
  ENCOURAGEMENT = 'encouragement',
  SCAFFOLDING = 'scaffolding',
  WORKED_EXAMPLE = 'worked_example',
}

export enum NextAction {
  ASK_GUIDING_QUESTION = 'ask_guiding_question',
  PROVIDE_HINT = 'provide_hint',
  VALIDATE_ANSWER = 'validate_answer',
  ENCOURAGE_RETRY = 'encourage_retry',
  MOVE_TO_NEXT_STEP = 'move_to_next_step',
  EXPLAIN_CONCEPT = 'explain_concept',
  SHOW_WORKED_EXAMPLE = 'show_worked_example',
}

export interface PedagogicalRules {
  maxHintsPerStep: number;
  maxAttemptsPerStep: number;
  encouragementFrequency: number;
  responseMaxSentences: number;
  allowSkipStep: boolean;
  growthMindsetEnabled: boolean;
}

const DEFAULT_RULES: PedagogicalRules = {
  maxHintsPerStep: 3,
  maxAttemptsPerStep: 5,
  encouragementFrequency: 2, // Encourage every 2 attempts
  responseMaxSentences: 3,
  allowSkipStep: false,
  growthMindsetEnabled: true,
};

export class PedagogyEngine {
  private rules: PedagogicalRules;

  constructor(rules: Partial<PedagogicalRules> = {}) {
    this.rules = { ...DEFAULT_RULES, ...rules };
  }

  /**
   * Determine teaching strategy based on context
   */
  determineStrategy(
    analysis: AnalyzedMessage,
    sessionState: SessionState,
    problem?: Problem,
    semanticGraph?: SemanticGraph
  ): TeachingStrategy {
    const currentStep = sessionState.currentStep;
    const attempts = sessionState.attemptsPerStep[currentStep] || 0;
    const hintsUsed = sessionState.hintsUsed.filter(h => h === currentStep).length;

    // Check if student is frustrated
    const isFrustrated = analysis.sentiment === 'frustrated';
    const needsEncouragement =
      isFrustrated ||
      attempts > 0 && attempts % this.rules.encouragementFrequency === 0;

    // Determine approach based on intent and context
    let approach: TeachingApproach;
    let nextAction: NextAction;
    let guidance: string;
    let hintLevel: number = hintsUsed;

    switch (analysis.intent) {
      case StudentIntent.NEEDS_HELP:
        if (hintsUsed === 0) {
          approach = TeachingApproach.SOCRATIC_QUESTIONING;
          nextAction = NextAction.ASK_GUIDING_QUESTION;
          guidance = this.generateSocraticQuestion(problem, currentStep);
        } else if (hintsUsed < this.rules.maxHintsPerStep) {
          approach = TeachingApproach.GUIDED_DISCOVERY;
          nextAction = NextAction.PROVIDE_HINT;
          guidance = this.selectHint(problem, currentStep, hintsUsed);
          hintLevel = hintsUsed + 1;
        } else {
          approach = TeachingApproach.WORKED_EXAMPLE;
          nextAction = NextAction.SHOW_WORKED_EXAMPLE;
          guidance = this.generateWorkedExample(problem, currentStep);
        }
        break;

      case StudentIntent.REQUESTING_HINT:
        if (hintsUsed < this.rules.maxHintsPerStep) {
          approach = TeachingApproach.SCAFFOLDING;
          nextAction = NextAction.PROVIDE_HINT;
          guidance = this.selectHint(problem, currentStep, hintsUsed);
          hintLevel = hintsUsed + 1;
        } else {
          approach = TeachingApproach.ENCOURAGEMENT;
          nextAction = NextAction.ENCOURAGE_RETRY;
          guidance = "You've used all available hints. Try working through what you know!";
        }
        break;

      case StudentIntent.ANSWER_ATTEMPT:
        approach = TeachingApproach.GUIDED_DISCOVERY;
        nextAction = NextAction.VALIDATE_ANSWER;
        guidance = this.prepareValidationGuidance(analysis, problem, currentStep);
        break;

      case StudentIntent.CONFUSED:
        approach = TeachingApproach.DIRECT_INSTRUCTION;
        nextAction = NextAction.EXPLAIN_CONCEPT;
        guidance = this.generateConceptExplanation(semanticGraph);
        break;

      case StudentIntent.READY_TO_PROCEED:
        approach = TeachingApproach.GUIDED_DISCOVERY;
        nextAction = NextAction.MOVE_TO_NEXT_STEP;
        guidance = "Great! Let's move forward.";
        break;

      default:
        approach = TeachingApproach.SOCRATIC_QUESTIONING;
        nextAction = NextAction.ASK_GUIDING_QUESTION;
        guidance = this.generateSocraticQuestion(problem, currentStep);
    }

    // Determine cognitive load
    const cognitiveLoad = this.assessCognitiveLoad(attempts, hintsUsed, isFrustrated);

    return {
      approach,
      guidance,
      nextAction,
      hintLevel,
      encouragementNeeded: needsEncouragement,
      shouldRevealAnswer: attempts >= this.rules.maxAttemptsPerStep,
      cognitiveLoad,
    };
  }

  /**
   * Generate a Socratic question
   */
  private generateSocraticQuestion(problem?: Problem, step: number = 0): string {
    if (!problem || !problem.steps[step]) {
      return "What do you notice about this problem? What's the first thing you might try?";
    }

    const currentStep = problem.steps[step];
    const hints = currentStep.hints;

    if (hints.length > 0) {
      // Convert first hint into a question
      return hints[0];
    }

    return `Let's think about ${currentStep.instruction.toLowerCase()}. What do you think we should do first?`;
  }

  /**
   * Select appropriate hint
   */
  private selectHint(problem?: Problem, step: number = 0, hintIndex: number = 0): string {
    if (!problem || !problem.steps[step]) {
      return "Think about what operations you can apply to both sides of the equation.";
    }

    const hints = problem.steps[step].hints;

    if (hintIndex < hints.length) {
      return hints[hintIndex];
    }

    return "You're very close! Review what you've learned so far.";
  }

  /**
   * Generate worked example
   */
  private generateWorkedExample(problem?: Problem, step: number = 0): string {
    if (!problem || !problem.steps[step]) {
      return "Let me show you a similar example to help you understand the concept.";
    }

    return `Let me walk you through this step. ${problem.steps[step].instruction}`;
  }

  /**
   * Prepare guidance for answer validation
   */
  private prepareValidationGuidance(
    analysis: AnalyzedMessage,
    problem?: Problem,
    step: number = 0
  ): string {
    // This is a placeholder - actual validation happens in Claude
    return "Let me check your answer...";
  }

  /**
   * Generate concept explanation
   */
  private generateConceptExplanation(semanticGraph?: SemanticGraph): string {
    if (!semanticGraph || semanticGraph.concepts.length === 0) {
      return "Let me explain this concept in a different way.";
    }

    const primaryConcept = semanticGraph.concepts[0];
    const explanations: Record<MathConcept, string> = {
      [MathConcept.LINEAR_EQUATION]:
        "A linear equation is like a balance scale - whatever you do to one side, you must do to the other to keep it balanced.",
      [MathConcept.INVERSE_OPERATIONS]:
        "Inverse operations undo each other. Addition and subtraction are inverses, as are multiplication and division.",
      [MathConcept.BALANCE_PRINCIPLE]:
        "The balance principle means both sides of an equation must always equal each other. Think of it like a seesaw!",
      [MathConcept.ARITHMETIC]:
        "Arithmetic is about working with numbers using basic operations like addition, subtraction, multiplication, and division.",
      [MathConcept.ALGEBRA]:
        "Algebra uses letters (variables) to represent unknown numbers. We solve for these unknowns step by step.",
      [MathConcept.FRACTIONS]:
        "Fractions represent parts of a whole. The top number (numerator) tells how many parts, the bottom (denominator) tells the total parts.",
      [MathConcept.EXPONENTS]:
        "An exponent tells you how many times to multiply a number by itself. For example, 2³ means 2 × 2 × 2.",
      [MathConcept.GEOMETRY]:
        "Geometry is about shapes, sizes, and the properties of space.",
      [MathConcept.QUADRATIC_EQUATION]:
        "A quadratic equation has a variable squared (x²). These equations can have two solutions.",
    };

    return explanations[primaryConcept] || "Let me help you understand this better.";
  }

  /**
   * Assess cognitive load
   */
  private assessCognitiveLoad(
    attempts: number,
    hintsUsed: number,
    isFrustrated: boolean
  ): 'low' | 'medium' | 'high' {
    if (isFrustrated || attempts > 3) {
      return 'high';
    }

    if (hintsUsed > 1 || attempts > 1) {
      return 'medium';
    }

    return 'low';
  }

  /**
   * Generate growth mindset message
   */
  generateGrowthMindsetMessage(context: 'struggle' | 'success' | 'mistake'): string {
    const messages = {
      struggle: [
        "This is exactly how learning works! Your brain is growing right now.",
        "Struggle means you're at the edge of your understanding - that's where learning happens!",
        "Making mistakes is how we learn. Keep going!",
      ],
      success: [
        "Excellent work! You figured that out through your own thinking.",
        "You did it! That persistence paid off.",
        "Great job working through that!",
      ],
      mistake: [
        "Good try! Mistakes help us learn what doesn't work.",
        "Not quite, but you're thinking in the right direction!",
        "Let's use this as a learning opportunity.",
      ],
    };

    const contextMessages = messages[context];
    return contextMessages[Math.floor(Math.random() * contextMessages.length)];
  }
}
