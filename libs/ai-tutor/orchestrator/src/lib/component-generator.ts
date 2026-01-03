/**
 * Component Generator
 * Maps semantic graph to React component specifications
 */

import { SemanticGraph, SemanticNode, SemanticEdge, NodeType, MathConcept, RelationType } from './semantic-graph-builder';

export interface ComponentNode {
  id: string;
  component: string; // Component name (e.g., 'AlgebraEquation', 'BalanceScale')
  props: Record<string, any>;
  state: Record<string, any>;
  position?: { x: number; y: number; layer: number };
}

export interface ComponentEdge {
  from: string;
  to: string;
  type: string;
  bidirectional?: boolean;
}

export interface ComponentGraph {
  nodes: ComponentNode[];
  edges: ComponentEdge[];
  layout: LayoutConfig;
  initialStates: Record<string, any>;
  interactions: Record<string, InteractionConfig>;
}

export interface LayoutConfig {
  type: 'hierarchical' | 'force' | 'grid' | 'circular';
  direction?: 'top-down' | 'left-right' | 'bottom-up';
  spacing?: number;
  centerNode?: string;
}

export interface InteractionConfig {
  events: EventHandler[];
  callbacks: CallbackDefinition[];
}

export interface EventHandler {
  type: 'click' | 'drag' | 'hover' | 'input';
  target: string;
  action: string;
  params?: Record<string, any>;
}

export interface CallbackDefinition {
  name: string;
  triggers: string[];
  effect: string;
}

export class ComponentGenerator {
  private componentMap: Map<string, ComponentNode> = new Map();
  private layer: number = 0;

  /**
   * Generate component graph from semantic graph
   */
  generate(semanticGraph: SemanticGraph): ComponentGraph {
    this.componentMap.clear();
    this.layer = 0;

    const nodes: ComponentNode[] = [];
    const edges: ComponentEdge[] = [];

    // Map semantic nodes to component nodes
    semanticGraph.nodes.forEach(semanticNode => {
      const componentNode = this.mapSemanticNodeToComponent(semanticNode, semanticGraph);
      if (componentNode) {
        nodes.push(componentNode);
        this.componentMap.set(semanticNode.id, componentNode);
      }
    });

    // Add visualization components based on concepts
    const visualizations = this.generateVisualizations(semanticGraph);
    nodes.push(...visualizations);

    // Map edges
    semanticGraph.edges.forEach(semanticEdge => {
      const fromComponent = this.componentMap.get(semanticEdge.from);
      const toComponent = this.componentMap.get(semanticEdge.to);

      if (fromComponent && toComponent) {
        edges.push({
          from: fromComponent.id,
          to: toComponent.id,
          type: this.mapRelationshipToEdgeType(semanticEdge.relationship),
          bidirectional: semanticEdge.relationship === RelationType.VISUALIZES,
        });
      }
    });

    // Generate layout
    const layout = this.generateLayout(nodes, edges, semanticGraph);

    // Extract initial states
    const initialStates = this.extractInitialStates(nodes);

    // Generate interactions
    const interactions = this.generateInteractions(nodes, semanticGraph);

    return {
      nodes,
      edges,
      layout,
      initialStates,
      interactions,
    };
  }

  /**
   * Map semantic node to component specification
   */
  private mapSemanticNodeToComponent(
    node: SemanticNode,
    graph: SemanticGraph
  ): ComponentNode | null {
    switch (node.type) {
      case NodeType.EQUATION:
        return this.createEquationComponent(node);

      case NodeType.STEP:
        return this.createStepComponent(node);

      case NodeType.HINT:
        return this.createHintComponent(node, graph);

      case NodeType.EXPRESSION:
        return this.createExpressionComponent(node);

      default:
        return null;
    }
  }

  /**
   * Create equation component
   */
  private createEquationComponent(node: SemanticNode): ComponentNode {
    const equation = this.parseEquation(node.value);

    return {
      id: node.id,
      component: 'AlgebraEquation',
      props: {
        leftSide: equation.left,
        rightSide: equation.right,
        highlighted: null,
      },
      state: {
        interactive: true,
        currentFocus: null,
      },
      position: { x: 0, y: 0, layer: this.layer++ },
    };
  }

  /**
   * Create step component
   */
  private createStepComponent(node: SemanticNode): ComponentNode {
    const step = node.value;

    return {
      id: node.id,
      component: 'AlgebraStep',
      props: {
        stepNumber: step.stepNumber,
        instruction: step.instruction,
        before: step.before || '',
        after: step.after || '',
        operation: step.operation || '',
      },
      state: {
        completed: node.metadata.completed || false,
        active: node.metadata.isCurrentStep || false,
        revealed: false,
      },
      position: { x: 0, y: this.layer * 150, layer: this.layer++ },
    };
  }

  /**
   * Create hint component
   */
  private createHintComponent(node: SemanticNode, graph: SemanticGraph): ComponentNode {
    // Find all hints for the current step
    const stepHints = graph.nodes
      .filter(n => n.type === NodeType.HINT && n.metadata.stepNumber === node.metadata.stepNumber)
      .map(n => n.value);

    return {
      id: `hints_step_${node.metadata.stepNumber}`,
      component: 'HintPanel',
      props: {
        hints: stepHints,
        maxHints: stepHints.length,
      },
      state: {
        currentHint: 0,
        revealed: stepHints.map((_, i) => node.metadata.hintLevel >= i),
      },
      position: { x: 300, y: node.metadata.stepNumber * 150, layer: this.layer },
    };
  }

  /**
   * Create expression component
   */
  private createExpressionComponent(node: SemanticNode): ComponentNode {
    return {
      id: node.id,
      component: 'MathExpression',
      props: {
        expression: node.value,
        editable: false,
      },
      state: {
        value: node.value,
      },
      position: { x: 0, y: this.layer * 100, layer: this.layer++ },
    };
  }

  /**
   * Generate visualization components based on concepts
   */
  private generateVisualizations(graph: SemanticGraph): ComponentNode[] {
    const visualizations: ComponentNode[] = [];

    // If linear equation, add balance scale
    if (graph.concepts.includes(MathConcept.LINEAR_EQUATION)) {
      const rootNode = graph.nodes.find(n => n.id === graph.rootNode);
      if (rootNode && rootNode.type === NodeType.EQUATION) {
        const equation = this.parseEquation(rootNode.value);

        visualizations.push({
          id: 'balance_visualization',
          component: 'BalanceScale',
          props: {
            leftSide: equation.left.join(' '),
            rightSide: equation.right.join(' '),
            balanced: true,
          },
          state: {
            animated: true,
            showWeights: true,
          },
          position: { x: -200, y: 150, layer: 1 },
        });
      }
    }

    // If fractions, add fraction visualizer
    if (graph.concepts.includes(MathConcept.FRACTIONS)) {
      visualizations.push({
        id: 'fraction_visualization',
        component: 'FractionVisualizer',
        props: {
          showPieChart: true,
          interactive: true,
        },
        state: {
          mode: 'pie',
        },
        position: { x: -200, y: 150, layer: 1 },
      });
    }

    return visualizations;
  }

  /**
   * Generate layout configuration
   */
  private generateLayout(
    nodes: ComponentNode[],
    edges: ComponentEdge[],
    semanticGraph: SemanticGraph
  ): LayoutConfig {
    // Use hierarchical layout for step-by-step problems
    if (semanticGraph.nodes.some(n => n.type === NodeType.STEP)) {
      return {
        type: 'hierarchical',
        direction: 'top-down',
        spacing: 150,
        centerNode: semanticGraph.rootNode,
      };
    }

    // Use force layout for general graphs
    return {
      type: 'force',
      spacing: 100,
    };
  }

  /**
   * Extract initial states from component nodes
   */
  private extractInitialStates(nodes: ComponentNode[]): Record<string, any> {
    const states: Record<string, any> = {};

    nodes.forEach(node => {
      states[node.id] = node.state;
    });

    return states;
  }

  /**
   * Generate interaction configurations
   */
  private generateInteractions(
    nodes: ComponentNode[],
    semanticGraph: SemanticGraph
  ): Record<string, InteractionConfig> {
    const interactions: Record<string, InteractionConfig> = {};

    nodes.forEach(node => {
      const config = this.getInteractionConfig(node.component);
      if (config) {
        interactions[node.id] = config;
      }
    });

    return interactions;
  }

  /**
   * Get interaction configuration for component type
   */
  private getInteractionConfig(componentType: string): InteractionConfig | null {
    const configs: Record<string, InteractionConfig> = {
      AlgebraEquation: {
        events: [
          { type: 'click', target: 'term', action: 'highlightTerm' },
          { type: 'hover', target: 'term', action: 'showTooltip' },
        ],
        callbacks: [
          { name: 'onTermClick', triggers: ['highlightTerm'], effect: 'updateState' },
        ],
      },
      HintPanel: {
        events: [
          { type: 'click', target: 'nextHintButton', action: 'revealNextHint' },
        ],
        callbacks: [
          { name: 'onRevealHint', triggers: ['revealNextHint'], effect: 'updateHintState' },
        ],
      },
      BalanceScale: {
        events: [
          { type: 'drag', target: 'item', action: 'moveItem' },
        ],
        callbacks: [
          { name: 'onItemMoved', triggers: ['moveItem'], effect: 'checkBalance' },
        ],
      },
    };

    return configs[componentType] || null;
  }

  /**
   * Parse equation string into left and right sides
   */
  private parseEquation(equationStr: string): { left: string[]; right: string[] } {
    const parts = equationStr.split('=');

    if (parts.length !== 2) {
      return { left: [equationStr], right: [] };
    }

    return {
      left: this.tokenizeExpression(parts[0].trim()),
      right: this.tokenizeExpression(parts[1].trim()),
    };
  }

  /**
   * Tokenize mathematical expression
   */
  private tokenizeExpression(expr: string): string[] {
    // Simple tokenization: split by spaces and operators
    return expr
      .replace(/([+\-*/=])/g, ' $1 ')
      .split(/\s+/)
      .filter(t => t.length > 0);
  }

  /**
   * Map relationship type to edge type
   */
  private mapRelationshipToEdgeType(relationship: RelationType): string {
    const mapping: Record<RelationType, string> = {
      [RelationType.SOLVES_TO]: 'solves',
      [RelationType.SIMPLIFIES_TO]: 'simplifies',
      [RelationType.VISUALIZES]: 'visualizes',
      [RelationType.EXPLAINS]: 'explains',
      [RelationType.PROVIDES_HINT]: 'hints',
      [RelationType.DEPENDS_ON]: 'depends',
      [RelationType.LEADS_TO]: 'next',
      [RelationType.PART_OF]: 'contains',
    };

    return mapping[relationship] || 'relates';
  }
}
