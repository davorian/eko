/**
 * Tutoring Orchestrator
 * Main orchestrator that coordinates all components
 */

import { ConversationAnalyzer } from './conversation-analyzer';
import { SemanticGraphBuilder } from './semantic-graph-builder';
import { ComponentGenerator } from './component-generator';
import { PedagogyEngine } from './pedagogy-engine';
import { ResponseComposer } from './response-composer';
import { ConversationContext, OrchestratorResponse, Problem } from './types';
import Anthropic from '@anthropic-ai/sdk';

export class TutoringOrchestrator {
  private analyzer: ConversationAnalyzer;
  private graphBuilder: SemanticGraphBuilder;
  private componentGenerator: ComponentGenerator;
  private pedagogyEngine: PedagogyEngine;
  private responseComposer: ResponseComposer;
  private anthropic: Anthropic;

  constructor(anthropicApiKey: string) {
    this.analyzer = new ConversationAnalyzer();
    this.graphBuilder = new SemanticGraphBuilder();
    this.componentGenerator = new ComponentGenerator();
    this.pedagogyEngine = new PedagogyEngine();
    this.responseComposer = new ResponseComposer();
    this.anthropic = new Anthropic({ apiKey: anthropicApiKey });
  }

  /**
   * Process a student interaction and generate response
   */
  async processInteraction(
    context: ConversationContext,
    problem?: Problem
  ): Promise<OrchestratorResponse & { usage?: any }> {
    // Step 1: Analyze student message
    const analysis = this.analyzer.analyze(context.studentMessage);

    // Step 2: Build semantic graph
    const semanticGraph = this.graphBuilder.buildGraph(
      analysis,
      context.sessionState,
      problem
    );

    // Step 3: Generate component graph
    const componentGraph = this.componentGenerator.generate(semanticGraph);

    // Step 4: Determine teaching strategy
    const strategy = this.pedagogyEngine.determineStrategy(
      analysis,
      context.sessionState,
      problem,
      semanticGraph
    );

    // Step 5: Get Claude's response with pedagogical context
    const claudeResponse = await this.getClaudeResponse(
      context,
      strategy,
      problem,
      semanticGraph.concepts
    );

    // Step 6: Compose final response
    const orchestratorResponse = this.responseComposer.compose(
      strategy,
      componentGraph,
      claudeResponse.text,
      {
        currentStep: context.sessionState.currentStep,
        totalSteps: context.sessionState.totalSteps,
        hintsUsed: strategy.hintLevel,
        isCorrect: this.validateAnswer(context.studentMessage, problem, context.sessionState.currentStep),
        sessionId: context.sessionState.sessionId,
      }
    );

    return {
      ...orchestratorResponse,
      usage: claudeResponse.usage,
    };
  }

  /**
   * Get response from Claude with pedagogical prompting
   */
  private async getClaudeResponse(
    context: ConversationContext,
    strategy: any,
    problem?: Problem,
    concepts: any[] = []
  ): Promise<{ text: string; usage: any }> {
    // Build enhanced system prompt
    const systemPrompt = this.buildSystemPrompt(strategy, problem, concepts);

    // Build conversation history
    const messages = context.conversationHistory.map(msg => ({
      role: msg.role,
      content: msg.content,
    }));

    // Add current message
    messages.push({
      role: 'user',
      content: context.studentMessage,
    });

    // Call Claude
    const response = await this.anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      system: systemPrompt,
      messages: messages as any,
    });

    const text = response.content[0].type === 'text'
      ? response.content[0].text
      : '';

    return {
      text,
      usage: response.usage,
    };
  }

  /**
   * Build enhanced system prompt with pedagogical rules
   */
  private buildSystemPrompt(
    strategy: any,
    problem?: Problem,
    concepts: any[] = []
  ): string {
    let prompt = `You are an expert math tutor following strict pedagogical principles:

1. NEVER give complete solutions. Guide students to discover answers.
2. Keep responses BRIEF (max 3 sentences) to manage cognitive load.
3. Ask guiding questions before explaining.
4. When students struggle, encourage them: "This is exactly how learning works!"
5. Break complex problems into small steps.
6. Only move to next step when current step is mastered.

`;

    // Add problem context
    if (problem) {
      prompt += `Current problem: ${problem.description}
Difficulty: ${problem.difficulty}
Topic: ${problem.topic}

`;
    }

    // Add concept context
    if (concepts.length > 0) {
      prompt += `Key concepts: ${concepts.join(', ')}

`;
    }

    // Add strategy-specific guidance
    prompt += `Teaching approach: ${strategy.approach}
Next action: ${strategy.nextAction}
Cognitive load: ${strategy.cognitiveLoad}

`;

    // Add growth mindset reminder
    if (strategy.encouragementNeeded) {
      prompt += `The student is struggling. Provide encouragement and remind them that struggle is part of learning.

`;
    }

    prompt += `Your task: ${strategy.guidance}`;

    return prompt;
  }

  /**
   * Validate student answer (simple heuristic)
   */
  private validateAnswer(
    studentMessage: string,
    problem?: Problem,
    currentStep: number = 0
  ): boolean | null {
    if (!problem || !problem.steps[currentStep]) {
      return null;
    }

    const expectedAnswer = problem.steps[currentStep].expectedAnswer;
    if (!expectedAnswer) {
      return null;
    }

    // Simple exact match (can be enhanced with fuzzy matching)
    const normalized = studentMessage.toLowerCase().trim();
    const expected = expectedAnswer.toLowerCase().trim();

    return normalized.includes(expected);
  }
}

// Export singleton for easy use
export function createOrchestrator(anthropicApiKey: string): TutoringOrchestrator {
  return new TutoringOrchestrator(anthropicApiKey);
}
