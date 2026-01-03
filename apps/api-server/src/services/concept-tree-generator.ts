/**
 * AI-Powered Concept Tree Generator
 *
 * Generates concept trees from natural language descriptions using Claude.
 * Converts problem descriptions into structured hyper flow graphs.
 */

import Anthropic from '@anthropic-ai/sdk';
import type {
  ConceptTree,
  ConceptNode,
  ConceptEdge,
  ConceptNodeType,
  EdgeType,
} from '../../../../libs/shared/src/types/conceptual-tree';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

/**
 * JSON Schema for concept tree structure (used in Tool Use)
 */
const CONCEPT_TREE_SCHEMA = {
  name: 'create_concept_tree',
  description: 'Create a structured concept tree with nodes and edges representing mathematical reasoning flow',
  input_schema: {
    type: 'object' as const,
    properties: {
      title: {
        type: 'string' as const,
        description: 'Title of the concept tree'
      },
      rootId: {
        type: 'string' as const,
        description: 'ID of the root node'
      },
      nodes: {
        type: 'array' as const,
        items: {
          type: 'object' as const,
          properties: {
            id: { type: 'string' as const },
            type: {
              type: 'string' as const,
              enum: ['problem', 'concept', 'step', 'insight', 'branch', 'result', 'error', 'correction'] as const
            },
            content: {
              type: 'string' as const,
              description: 'LaTeX or plain text content (use $ for inline math, $$ for display math) or json with react descriptors for enum composites'
            },
            label: { type: 'string' as const },
            description: { type: 'string' as const },
            importance: {
              type: 'number' as const,
              minimum: 0,
              maximum: 1
            },
            duration: {
              type: 'number' as const,
              description: 'Animation duration in milliseconds'
            },
            tags: {
              type: 'array' as const,
              items: { type: 'string' as const }
            }
          },
          required: ['id', 'type', 'content', 'label'] as const
        }
      },
      edges: {
        type: 'array' as const,
        items: {
          type: 'object' as const,
          properties: {
            id: { type: 'string' as const },
            type: {
              type: 'string' as const,
              enum: ['sequence', 'alternative', 'derivation', 'contradiction', 'refinement', 'application'] as const
            },
            sourceId: { type: 'string' as const },
            targetId: { type: 'string' as const },
            label: { type: 'string' as const }
          },
          required: ['id', 'type', 'sourceId', 'targetId'] as const
        }
      }
    },
    required: ['title', 'rootId', 'nodes', 'edges'] as const
  }
};

/**
 * Request format for tree generation
 */
export interface TreeGenerationRequest {
  description: string;         // Natural language description
  topic: string;               // e.g., "algebra", "calculus", "geometry"
  difficulty?: number;         // 0-1
  maxNodes?: number;           // Limit tree complexity
  style?: 'detailed' | 'concise' | 'exploratory';
}

/**
 * Generate a concept tree from natural language description
 */
export async function generateConceptTree(
  request: TreeGenerationRequest
): Promise<ConceptTree> {
  const prompt = buildPrompt(request);

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4000,
    tools: [CONCEPT_TREE_SCHEMA],
    tool_choice: { type: 'tool', name: 'create_concept_tree' },
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  // Extract tool use from response
  const toolUse = response.content.find(block => block.type === 'tool_use');
  if (!toolUse || toolUse.type !== 'tool_use') {
    throw new Error('Expected tool_use response from Claude');
  }

  const treeData = toolUse.input;

  // Validate and construct tree
  return constructTree(treeData, request);
}

/**
 * Build prompt for Claude
 */
function buildPrompt(request: TreeGenerationRequest): string {
  return `You are an expert math educator. Create a conceptual flow graph (hyper flow graph) for the following problem/topic using the create_concept_tree tool.

**Description**: ${request.description}
**Topic**: ${request.topic}
**Difficulty**: ${request.difficulty || 0.5}
**Style**: ${request.style || 'detailed'}

A conceptual flow graph represents the logical and temporal flow of mathematical reasoning. Each node represents a concept, insight, step, or decision point. Edges represent relationships between nodes.

**Node Types**:
- problem: The initial problem statement
- concept: A mathematical concept or definition needed
- step: A solution step or transformation
- insight: A key realization or "aha" moment
- branch: A decision point or alternative approach
- result: An intermediate or final result
- error: A common mistake or misconception
- correction: Correction of an error

**Edge Types**:
- sequence: Next logical step
- alternative: Alternative approach
- derivation: Derived from
- contradiction: Contradicts
- refinement: Refines/improves
- application: Applies concept to problem

**Instructions**:
1. Start with the problem node as the root
2. Break down the solution into logical steps
3. Include key insights and concepts needed
4. Show alternative approaches where relevant (use branch nodes)
5. Include common errors and corrections to help students learn from mistakes
6. Each node should be atomic (one concept/step)
7. Limit to ${request.maxNodes || 20} nodes
8. Use LaTeX for math content ($ for inline, $$ for display math)
9. Set importance (0-1) based on conceptual significance
10. Set duration (in ms) - important nodes get 2000-3000ms, simple steps get 1000-1500ms

**Example for "Solve x^2 - 5x + 6 = 0"**:
- Start with problem node: "Solve $x^2 - 5x + 6 = 0$"
- Add concept node: "Quadratic equation standard form: $ax^2 + bx + c = 0$"
- Add branch node: "Choose solution method" (showing factoring, quadratic formula, completing square)
- Add step node: "Factor: $(x - 2)(x - 3) = 0$"
- Add result node: "$x = 2$ or $x = 3$"
- Connect with appropriate edges (sequence, derivation, etc.)

Now use the create_concept_tree tool to generate the tree.`;
}

/**
 * DEPRECATED - No longer needed since we use Tool Use for structured output
 * Removed to clean up codebase
 */

/**
 * Construct ConceptTree from parsed data
 */
function constructTree(data: any, request: TreeGenerationRequest): ConceptTree {
  const nodes = new Map<string, ConceptNode>();
  const edges = new Map<string, ConceptEdge>();

  // Process nodes
  for (const nodeData of data.nodes) {
    const node: ConceptNode = {
      id: nodeData.id,
      type: nodeData.type as ConceptNodeType,
      state: 'pending',
      content: nodeData.content,
      label: nodeData.label,
      description: nodeData.description,
      importance: nodeData.importance || 0.5,
      duration: nodeData.duration || 1500,
      tags: nodeData.tags || [],
      parentIds: [],
      childIds: [],
    };
    nodes.set(node.id, node);
  }

  // Process edges and update node relationships
  for (const edgeData of data.edges) {
    const edge: ConceptEdge = {
      id: edgeData.id,
      type: edgeData.type as EdgeType,
      sourceId: edgeData.sourceId,
      targetId: edgeData.targetId,
      state: 'pending',
      label: edgeData.label,
    };
    edges.set(edge.id, edge);

    // Update node relationships
    const source = nodes.get(edge.sourceId);
    const target = nodes.get(edge.targetId);

    if (source && target) {
      source.childIds.push(edge.targetId);
      target.parentIds.push(edge.sourceId);
    }
  }

  return {
    id: `tree-${Date.now()}`,
    rootId: data.rootId,
    nodes,
    edges,
    title: data.title,
    description: request.description,
    topic: request.topic,
    difficulty: request.difficulty,
    layout: {
      type: 'tree',
      direction: 'TB',
      nodeSpacing: 100,
      levelSpacing: 150,
    },
  };
}

/**
 * Generate tree from conversation transcript
 */
export async function generateTreeFromConversation(
  messages: Array<{ role: string; content: string }>,
  topic: string
): Promise<ConceptTree> {
  const transcript = messages
    .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
    .join('\n\n');

  return generateConceptTree({
    description: `Generate a concept tree from this tutoring conversation:\n\n${transcript}`,
    topic,
    style: 'detailed',
    maxNodes: 30,
  });
}

/**
 * Extend existing tree with new branches
 */
export async function extendConceptTree(
  existingTree: ConceptTree,
  extensionRequest: string
): Promise<ConceptTree> {
  const treeJson = JSON.stringify({
    title: existingTree.title,
    rootId: existingTree.rootId,
    nodes: Array.from(existingTree.nodes.values()),
    edges: Array.from(existingTree.edges.values()),
  });

  const prompt = `Given this existing concept tree:

${treeJson}

Extend it with: ${extensionRequest}

Use the create_concept_tree tool to return the complete updated tree (not just new nodes). Include all existing nodes plus the new ones.`;

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4000,
    tools: [CONCEPT_TREE_SCHEMA],
    tool_choice: { type: 'tool', name: 'create_concept_tree' },
    messages: [{ role: 'user', content: prompt }],
  });

  // Extract tool use from response
  const toolUse = response.content.find(block => block.type === 'tool_use');
  if (!toolUse || toolUse.type !== 'tool_use') {
    throw new Error('Expected tool_use response from Claude');
  }

  const treeData = toolUse.input;
  return constructTree(treeData, {
    description: extensionRequest,
    topic: existingTree.topic || 'math',
  });
}

export default {
  generateConceptTree,
  generateTreeFromConversation,
  extendConceptTree,
};
