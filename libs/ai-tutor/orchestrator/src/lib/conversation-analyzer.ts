/**
 * Conversation Analyzer
 * Analyzes student messages to determine intent and extract mathematical entities
 */

export enum StudentIntent {
  NEEDS_HELP = 'needs_help',
  ANSWER_ATTEMPT = 'answer_attempt',
  ASKING_QUESTION = 'asking_question',
  REQUESTING_HINT = 'requesting_hint',
  CONFUSED = 'confused',
  READY_TO_PROCEED = 'ready_to_proceed',
  WANTS_EXPLANATION = 'wants_explanation',
}

export interface AnalyzedMessage {
  intent: StudentIntent;
  confidence: number;
  entities: MathEntity[];
  keywords: string[];
  sentiment: 'positive' | 'neutral' | 'negative' | 'frustrated';
}

export interface MathEntity {
  type: 'number' | 'variable' | 'expression' | 'equation' | 'operation';
  value: string;
  position: [number, number]; // start, end indices
}

export class ConversationAnalyzer {
  /**
   * Analyze a student message to determine intent
   */
  analyze(message: string): AnalyzedMessage {
    const lowercased = message.toLowerCase();

    return {
      intent: this.detectIntent(lowercased),
      confidence: this.calculateConfidence(lowercased),
      entities: this.extractMathEntities(message),
      keywords: this.extractKeywords(lowercased),
      sentiment: this.detectSentiment(lowercased),
    };
  }

  /**
   * Detect student's primary intent
   */
  private detectIntent(message: string): StudentIntent {
    // Help requests
    const helpPatterns = [
      /help/i,
      /don't know/i,
      /don't understand/i,
      /stuck/i,
      /how do i/i,
      /what do i do/i,
      /can you (help|show)/i,
    ];

    if (helpPatterns.some(pattern => pattern.test(message))) {
      return StudentIntent.NEEDS_HELP;
    }

    // Hint requests
    const hintPatterns = [
      /hint/i,
      /clue/i,
      /give me a/i,
      /can i get/i,
    ];

    if (hintPatterns.some(pattern => pattern.test(message))) {
      return StudentIntent.REQUESTING_HINT;
    }

    // Questions
    const questionPatterns = [
      /\?$/,
      /^(what|why|how|when|where|which)/i,
      /is (this|it|that)/i,
      /does (this|it|that)/i,
    ];

    if (questionPatterns.some(pattern => pattern.test(message))) {
      return StudentIntent.ASKING_QUESTION;
    }

    // Confusion
    const confusionPatterns = [
      /confused/i,
      /don't get it/i,
      /makes no sense/i,
      /lost/i,
      /unclear/i,
    ];

    if (confusionPatterns.some(pattern => pattern.test(message))) {
      return StudentIntent.CONFUSED;
    }

    // Ready to proceed
    const readyPatterns = [
      /^(ok|okay|got it|understand|ready|next)/i,
      /i see/i,
      /makes sense/i,
      /i think i (got|understand)/i,
    ];

    if (readyPatterns.some(pattern => pattern.test(message))) {
      return StudentIntent.READY_TO_PROCEED;
    }

    // Answer attempt (contains numbers, variables, or equations)
    if (this.containsMathContent(message)) {
      return StudentIntent.ANSWER_ATTEMPT;
    }

    // Wants explanation
    const explanationPatterns = [
      /explain/i,
      /why is/i,
      /how does/i,
      /show me/i,
    ];

    if (explanationPatterns.some(pattern => pattern.test(message))) {
      return StudentIntent.WANTS_EXPLANATION;
    }

    // Default
    return StudentIntent.ASKING_QUESTION;
  }

  /**
   * Calculate confidence score for intent detection
   */
  private calculateConfidence(message: string): number {
    // Simple heuristic: longer messages with clear patterns = higher confidence
    const hasStrongPattern = /^(help|hint|what|why|how|ok|got it)/i.test(message);
    const messageLength = message.split(' ').length;

    let confidence = 0.5; // base

    if (hasStrongPattern) confidence += 0.3;
    if (messageLength > 3) confidence += 0.1;
    if (messageLength > 8) confidence += 0.1;

    return Math.min(confidence, 1.0);
  }

  /**
   * Extract mathematical entities from message
   */
  private extractMathEntities(message: string): MathEntity[] {
    const entities: MathEntity[] = [];

    // Extract numbers (including decimals and negatives)
    const numberRegex = /-?\d+(\.\d+)?/g;
    let match;
    while ((match = numberRegex.exec(message)) !== null) {
      entities.push({
        type: 'number',
        value: match[0],
        position: [match.index, match.index + match[0].length],
      });
    }

    // Extract variables (single letters, possibly with coefficients)
    const variableRegex = /\b([a-z])\b/gi;
    while ((match = variableRegex.exec(message)) !== null) {
      // Avoid matching common words
      if (!['a', 'i'].includes(match[1].toLowerCase())) {
        entities.push({
          type: 'variable',
          value: match[1],
          position: [match.index, match.index + match[1].length],
        });
      }
    }

    // Extract operations
    const operationRegex = /[\+\-\*\/=]/g;
    while ((match = operationRegex.exec(message)) !== null) {
      entities.push({
        type: 'operation',
        value: match[0],
        position: [match.index, match.index + 1],
      });
    }

    // Extract equations (simple pattern)
    const equationRegex = /[\w\s\+\-\*\/]+\s*=\s*[\w\s\+\-\*\/]+/g;
    while ((match = equationRegex.exec(message)) !== null) {
      entities.push({
        type: 'equation',
        value: match[0].trim(),
        position: [match.index, match.index + match[0].length],
      });
    }

    return entities;
  }

  /**
   * Extract important keywords
   */
  private extractKeywords(message: string): string[] {
    const mathKeywords = [
      'add', 'subtract', 'multiply', 'divide', 'solve', 'simplify',
      'factor', 'expand', 'equation', 'variable', 'coefficient',
      'constant', 'term', 'expression', 'equal', 'balance',
    ];

    const words = message.split(/\s+/);
    return words.filter(word =>
      mathKeywords.includes(word.toLowerCase())
    );
  }

  /**
   * Detect student sentiment
   */
  private detectSentiment(message: string): 'positive' | 'neutral' | 'negative' | 'frustrated' {
    const frustrationPatterns = [
      /can't/i,
      /impossible/i,
      /too hard/i,
      /give up/i,
      /frustrated/i,
      /annoying/i,
    ];

    if (frustrationPatterns.some(p => p.test(message))) {
      return 'frustrated';
    }

    const positivePatterns = [
      /thanks/i,
      /got it/i,
      /understand/i,
      /makes sense/i,
      /cool/i,
      /awesome/i,
    ];

    if (positivePatterns.some(p => p.test(message))) {
      return 'positive';
    }

    const negativePatterns = [
      /don't (get|understand)/i,
      /confused/i,
      /lost/i,
      /wrong/i,
    ];

    if (negativePatterns.some(p => p.test(message))) {
      return 'negative';
    }

    return 'neutral';
  }

  /**
   * Check if message contains mathematical content
   */
  private containsMathContent(message: string): boolean {
    // Has numbers or common math symbols
    return /[\d\+\-\*\/=x]/.test(message);
  }
}
