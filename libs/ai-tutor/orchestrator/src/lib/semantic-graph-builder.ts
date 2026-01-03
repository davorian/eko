/**
 * Semantic Graph Builder
 * Builds a directed graph of mathematical entities and their relationships
 */

import { MathEntity, AnalyzedMessage } from './conversation-analyzer';
import { SessionState, Problem, ProblemStep } from './types';

export interface SemanticNode {
  id: string;
  type: NodeType;
  value: any;
  concept?: MathConcept;
  metadata: Record<string, any>;
}

export enum NodeType {
  EQUATION = 'equation',
  EXPRESSION = 'expression',
  NUMBER = 'number',
  VARIABLE = 'variable',
  OPERATION = 'operation',
  STEP = 'step',
  HINT = 'hint',
  VISUALIZATION = 'visualization',
  EXPLANATION = 'explanation',
}

export enum MathConcept {
  LINEAR_EQUATION = 'linear_equation',
  QUADRATIC_EQUATION = 'quadratic_equation',
  ARITHMETIC = 'arithmetic',
  ALGEBRA = 'algebra',
  GEOMETRY = 'geometry',
  FRACTIONS = 'fractions',
  EXPONENTS = 'exponents',
  INVERSE_OPERATIONS = 'inverse_operations',
  BALANCE_PRINCIPLE = 'balance_principle',
}

export interface SemanticEdge {
  from: string;
  to: string;
  relationship: RelationType;
  metadata?: Record<string, any>;
}

export enum RelationType {
  SOLVES_TO = 'solves_to',
  SIMPLIFIES_TO = 'simplifies_to',
  VISUALIZES = 'visualizes',
  EXPLAINS = 'explains',
  PROVIDES_HINT = 'provides_hint',
  DEPENDS_ON = 'depends_on',
  LEADS_TO = 'leads_to',
  PART_OF = 'part_of',
}

export interface SemanticGraph {
  nodes: SemanticNode[];
  edges: SemanticEdge[];
  rootNode: string;
  concepts: MathConcept[];
}

export class SemanticGraphBuilder {
  /**
   * Build semantic graph from analyzed message and session context
   */
  buildGraph(
    analysis: AnalyzedMessage,
    sessionState: SessionState,
    problem?: Problem
  ): SemanticGraph {
    const nodes: SemanticNode[] = [];
    const edges: SemanticEdge[] = [];
    let rootNode: string;

    // If we have a problem, use it as the foundation
    if (problem) {
      const problemGraph = this.buildProblemGraph(problem, sessionState);
      nodes.push(...problemGraph.nodes);
      edges.push(...problemGraph.edges);
      rootNode = problemGraph.rootNode;
    } else {
      // Build graph from entities in message
      const entityGraph = this.buildEntityGraph(analysis.entities);
      nodes.push(...entityGraph.nodes);
      edges.push(...entityGraph.edges);
      rootNode = entityGraph.rootNode || 'root';
    }

    // Extract concepts
    const concepts = this.extractConcepts(nodes, problem);

    return {
      nodes,
      edges,
      rootNode,
      concepts,
    };
  }

  /**
   * Build graph from a structured problem
   */
  private buildProblemGraph(
    problem: Problem,
    sessionState: SessionState
  ): { nodes: SemanticNode[]; edges: SemanticEdge[]; rootNode: string } {
    const nodes: SemanticNode[] = [];
    const edges: SemanticEdge[] = [];

    // Root node: the main problem
    const rootId = `problem_${problem.id}`;
    nodes.push({
      id: rootId,
      type: NodeType.EQUATION,
      value: problem.description,
      concept: this.detectConcept(problem.topic, problem.description),
      metadata: {
        difficulty: problem.difficulty,
        topic: problem.topic,
      },
    });

    // Add step nodes
    problem.steps.forEach((step, index) => {
      const stepId = `step_${index}`;
      nodes.push({
        id: stepId,
        type: NodeType.STEP,
        value: step,
        metadata: {
          stepNumber: index,
          isCurrentStep: index === sessionState.currentStep,
          completed: index < sessionState.currentStep,
        },
      });

      // Link steps sequentially
      if (index === 0) {
        edges.push({
          from: rootId,
          to: stepId,
          relationship: RelationType.SOLVES_TO,
        });
      } else {
        edges.push({
          from: `step_${index - 1}`,
          to: stepId,
          relationship: RelationType.LEADS_TO,
        });
      }

      // Add hints for this step
      step.hints.forEach((hint, hintIndex) => {
        const hintId = `hint_${index}_${hintIndex}`;
        nodes.push({
          id: hintId,
          type: NodeType.HINT,
          value: hint,
          metadata: {
            stepNumber: index,
            hintLevel: hintIndex,
            revealed: sessionState.hintsUsed.includes(hintIndex),
          },
        });

        edges.push({
          from: stepId,
          to: hintId,
          relationship: RelationType.PROVIDES_HINT,
          metadata: { hintLevel: hintIndex },
        });
      });
    });

    return { nodes, edges, rootNode: rootId };
  }

  /**
   * Build graph from extracted entities
   */
  private buildEntityGraph(
    entities: MathEntity[]
  ): { nodes: SemanticNode[]; edges: SemanticEdge[]; rootNode: string | null } {
    const nodes: SemanticNode[] = [];
    const edges: SemanticEdge[] = [];
    let rootNode: string | null = null;

    entities.forEach((entity, index) => {
      const nodeId = `entity_${index}`;

      nodes.push({
        id: nodeId,
        type: this.mapEntityToNodeType(entity.type),
        value: entity.value,
        metadata: {
          position: entity.position,
          originalType: entity.type,
        },
      });

      // If it's an equation, make it the root
      if (entity.type === 'equation' && !rootNode) {
        rootNode = nodeId;
      }
    });

    // Build relationships between entities
    // Simple heuristic: operations connect adjacent numbers/variables
    for (let i = 0; i < nodes.length - 1; i++) {
      const current = nodes[i];
      const next = nodes[i + 1];

      if (current.type === NodeType.OPERATION) {
        // Operation connects previous and next entities
        if (i > 0) {
          edges.push({
            from: nodes[i - 1].id,
            to: current.id,
            relationship: RelationType.PART_OF,
          });
        }
        edges.push({
          from: current.id,
          to: next.id,
          relationship: RelationType.PART_OF,
        });
      }
    }

    return { nodes, edges, rootNode };
  }

  /**
   * Detect mathematical concept from problem
   */
  private detectConcept(topic: string, description: string): MathConcept {
    const topicLower = topic.toLowerCase();
    const descLower = description.toLowerCase();

    if (topicLower.includes('linear') || /\d*x\s*[+\-]\s*\d+\s*=/.test(descLower)) {
      return MathConcept.LINEAR_EQUATION;
    }

    if (topicLower.includes('quadratic') || /x\^?2|x²/.test(descLower)) {
      return MathConcept.QUADRATIC_EQUATION;
    }

    if (topicLower.includes('fraction') || /\d+\/\d+/.test(descLower)) {
      return MathConcept.FRACTIONS;
    }

    if (topicLower.includes('exponent') || /\^|\d+²|\d+³/.test(descLower)) {
      return MathConcept.EXPONENTS;
    }

    if (topicLower.includes('algebra')) {
      return MathConcept.ALGEBRA;
    }

    if (topicLower.includes('geometry')) {
      return MathConcept.GEOMETRY;
    }

    return MathConcept.ARITHMETIC;
  }

  /**
   * Map entity type to node type
   */
  private mapEntityToNodeType(entityType: string): NodeType {
    const mapping: Record<string, NodeType> = {
      number: NodeType.NUMBER,
      variable: NodeType.VARIABLE,
      expression: NodeType.EXPRESSION,
      equation: NodeType.EQUATION,
      operation: NodeType.OPERATION,
    };

    return mapping[entityType] || NodeType.EXPRESSION;
  }

  /**
   * Extract concepts from nodes
   */
  private extractConcepts(nodes: SemanticNode[], problem?: Problem): MathConcept[] {
    const concepts = new Set<MathConcept>();

    // Add concepts from nodes
    nodes.forEach(node => {
      if (node.concept) {
        concepts.add(node.concept);
      }
    });

    // Add concept from problem if available
    if (problem) {
      const problemConcept = this.detectConcept(problem.topic, problem.description);
      concepts.add(problemConcept);
    }

    // Infer additional concepts based on node patterns
    const hasEquation = nodes.some(n => n.type === NodeType.EQUATION);
    const hasVariable = nodes.some(n => n.type === NodeType.VARIABLE);

    if (hasEquation && hasVariable) {
      concepts.add(MathConcept.BALANCE_PRINCIPLE);
      concepts.add(MathConcept.INVERSE_OPERATIONS);
    }

    return Array.from(concepts);
  }
}
