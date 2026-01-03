/**
 * Conceptual Tree Graph Types
 *
 * Represents a temporal/logical flow of mathematical concepts, solutions,
 * and reasoning steps as an animated tree graph.
 */

/**
 * Node Type - Different types of conceptual nodes
 */
export type ConceptNodeType =
  | 'problem'           // Initial problem statement
  | 'concept'           // Mathematical concept or definition
  | 'step'              // Solution step
  | 'branch'            // Alternative approach/fork
  | 'insight'           // Key insight or realization
  | 'result'            // Intermediate or final result
  | 'error'             // Error or misconception
  | 'correction';       // Correction of an error

/**
 * Node State - Lifecycle state of a node
 */
export type NodeState =
  | 'pending'           // Node exists but not yet revealed
  | 'entering'          // Node is animating in
  | 'active'            // Node is fully visible and current
  | 'visited'           // Node has been passed
  | 'highlighted'       // Node is being emphasized
  | 'dimmed';           // Node is de-emphasized

/**
 * Edge Type - Relationship between nodes
 */
export type EdgeType =
  | 'sequence'          // Temporal/logical next step
  | 'alternative'       // Alternative approach
  | 'derivation'        // Derived from
  | 'contradiction'     // Contradicts
  | 'refinement'        // Refines/improves
  | 'application';      // Applies concept to

/**
 * Concept Node - A single point in the conceptual tree
 */
export interface ConceptNode {
  id: string;
  type: ConceptNodeType;
  state: NodeState;

  // Content
  content: string;           // LaTeX or plain text content
  label?: string;            // Short label
  description?: string;      // Longer explanation

  // Metadata
  timestamp?: number;        // When this node was created (logical time)
  duration?: number;         // How long to display during animation
  importance?: number;       // 0-1, affects visual weight

  // Relationships
  parentIds: string[];       // Parent node IDs
  childIds: string[];        // Child node IDs

  // Visual properties (can be computed or explicit)
  x?: number;                // X position
  y?: number;                // Y position
  color?: string;            // Node color
  size?: number;             // Node size

  // Metadata for student model
  difficulty?: number;       // 0-1
  prerequisiteIds?: string[]; // Required concepts
  tags?: string[];           // Categories (algebra, geometry, etc.)
}

/**
 * Concept Edge - Connection between nodes
 */
export interface ConceptEdge {
  id: string;
  type: EdgeType;
  sourceId: string;
  targetId: string;

  // Visual properties
  state: NodeState;
  strokeWidth?: number;
  dashArray?: string;
  color?: string;

  // Animation
  progress?: number;         // 0-1, for stroke-dasharray animation

  // Metadata
  label?: string;
  weight?: number;           // Strength of connection
}

/**
 * Concept Tree - Complete graph structure
 */
export interface ConceptTree {
  id: string;
  rootId: string;            // Root node ID
  nodes: Map<string, ConceptNode>;
  edges: Map<string, ConceptEdge>;

  // Metadata
  title?: string;
  description?: string;
  topic?: string;
  difficulty?: number;

  // Layout configuration
  layout?: TreeLayoutConfig;
}

/**
 * Layout Configuration
 */
export interface TreeLayoutConfig {
  type: 'tree' | 'radial' | 'force' | 'dag';
  direction?: 'TB' | 'BT' | 'LR' | 'RL'; // Top-Bottom, Bottom-Top, Left-Right, Right-Left

  // Spacing
  nodeSpacing?: number;
  levelSpacing?: number;

  // Node sizing
  nodeRadius?: number;
  nodePadding?: number;
}

/**
 * Animation Event - Events emitted during tree animation
 */
export interface AnimationEvent {
  type: 'node-enter' | 'node-exit' | 'edge-draw' | 'highlight' | 'complete';
  nodeId?: string;
  edgeId?: string;
  timestamp: number;
  progress?: number;          // 0-1
}

/**
 * Stream Control - Commands for controlling the animation stream
 */
export interface StreamControl {
  command: 'play' | 'pause' | 'reset' | 'seek' | 'speed';
  timestamp?: number;         // For seek
  speed?: number;            // Playback speed multiplier
}

/**
 * Tree Snapshot - State of tree at a specific point in time
 */
export interface TreeSnapshot {
  timestamp: number;
  nodes: Map<string, ConceptNode>;
  edges: Map<string, ConceptEdge>;
  activeNodeId?: string;
}
