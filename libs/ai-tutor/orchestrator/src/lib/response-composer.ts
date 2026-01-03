/**
 * Response Composer
 * Combines text guidance with component graph for frontend rendering
 */

import { TeachingStrategy } from './pedagogy-engine';
import { ComponentGraph } from './component-generator';
import { OrchestratorResponse, InteractionType } from './types';

export class ResponseComposer {
  /**
   * Compose final response with text and components
   */
  compose(
    strategy: TeachingStrategy,
    componentGraph: ComponentGraph,
    claudeResponse: string,
    metadata: {
      currentStep: number;
      totalSteps: number;
      hintsUsed: number;
      isCorrect: boolean | null;
      sessionId: string;
    }
  ): OrchestratorResponse {
    // Combine pedagogical guidance with Claude's response
    const finalText = this.combineTextResponses(
      strategy.guidance,
      claudeResponse,
      strategy.encouragementNeeded
    );

    // Determine interaction type
    const interactionType = this.mapToInteractionType(strategy.nextAction);

    // Calculate progress
    const progress = (metadata.currentStep / metadata.totalSteps) * 100;

    // Determine if should move to next step
    const shouldMoveToNextStep =
      metadata.isCorrect === true ||
      (strategy.shouldRevealAnswer && metadata.currentStep < metadata.totalSteps - 1);

    return {
      // Text response
      aiResponse: finalText,
      interactionType,

      // Component specification
      componentGraph: componentGraph.nodes.length > 0 ? componentGraph : undefined,

      // Step tracking
      currentStep: metadata.currentStep,
      hintsUsed: metadata.hintsUsed,
      isCorrect: metadata.isCorrect,
      shouldMoveToNextStep,

      // Metadata
      metadata: {
        problemProgress: progress,
        confidence: this.calculateConfidence(strategy, metadata),
        nextAction: strategy.nextAction,
        cognitiveLoad: strategy.cognitiveLoad,
        teachingApproach: strategy.approach,
      },
    };
  }

  /**
   * Combine pedagogical guidance with Claude response
   */
  private combineTextResponses(
    guidanceText: string,
    claudeText: string,
    needsEncouragement: boolean
  ): string {
    const parts: string[] = [];

    // Add encouragement if needed
    if (needsEncouragement) {
      parts.push(this.getEncouragementMessage());
    }

    // Add guidance or Claude response (prefer Claude's contextual response)
    if (claudeText && claudeText.length > 0) {
      parts.push(claudeText);
    } else {
      parts.push(guidanceText);
    }

    return parts.join('\n\n');
  }

  /**
   * Map teaching action to interaction type
   */
  private mapToInteractionType(nextAction: string): InteractionType {
    const mapping: Record<string, InteractionType> = {
      ask_guiding_question: InteractionType.QUESTION,
      provide_hint: InteractionType.HINT_REQUEST,
      validate_answer: InteractionType.ANSWER_ATTEMPT,
      encourage_retry: InteractionType.ENCOURAGEMENT,
      move_to_next_step: InteractionType.QUESTION,
      explain_concept: InteractionType.EXPLANATION,
      show_worked_example: InteractionType.EXPLANATION,
    };

    return mapping[nextAction] || InteractionType.QUESTION;
  }

  /**
   * Calculate confidence score
   */
  private calculateConfidence(
    strategy: TeachingStrategy,
    metadata: { hintsUsed: number; isCorrect: boolean | null }
  ): number {
    let confidence = 0.5; // base

    // Increase if correct
    if (metadata.isCorrect === true) {
      confidence += 0.4;
    }

    // Decrease based on hints used
    confidence -= metadata.hintsUsed * 0.1;

    // Adjust based on cognitive load
    if (strategy.cognitiveLoad === 'low') {
      confidence += 0.1;
    } else if (strategy.cognitiveLoad === 'high') {
      confidence -= 0.1;
    }

    return Math.max(0, Math.min(1, confidence));
  }

  /**
   * Get encouragement message
   */
  private getEncouragementMessage(): string {
    const messages = [
      "You're doing great! Keep thinking through this.",
      "I can see you're working hard on this. That's exactly how learning happens!",
      "This is challenging, but you're making progress!",
      "Don't give up - you're closer than you think!",
    ];

    return messages[Math.floor(Math.random() * messages.length)];
  }
}
