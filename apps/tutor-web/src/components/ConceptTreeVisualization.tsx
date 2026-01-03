/**
 * Conceptual Tree D3 Visualization Component
 *
 * React component that uses D3.js to render an animated tree graph
 * of mathematical concepts, consuming RxJS streams for fine-grained control.
 */

import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { ConceptTreeStream } from '../../../../libs/shared/src/services/concept-tree-stream';
import type {
  ConceptTree,
  ConceptNode,
  ConceptEdge,
  TreeSnapshot,
} from '../../../../libs/shared/src/types/conceptual-tree';

interface ConceptTreeVisualizationProps {
  tree: ConceptTree;
  width?: number;
  height?: number;
  autoPlay?: boolean;
  onNodeClick?: (node: ConceptNode) => void;
}

/**
 * D3-based Tree Visualization with RxJS Stream Control
 */
export const ConceptTreeVisualization: React.FC<ConceptTreeVisualizationProps> = ({
  tree,
  width = 1200,
  height = 800,
  autoPlay = false,
  onNodeClick,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const streamRef = useRef<ConceptTreeStream | null>(null);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentNode, setCurrentNode] = useState<ConceptNode | null>(null);

  useEffect(() => {
    if (!svgRef.current) {
      console.log('⚠️ SVG ref not available yet');
      return;
    }

    console.log('🎨 Initializing ConceptTreeVisualization', {
      treeId: tree.id,
      nodeCount: tree.nodes.size,
      edgeCount: tree.edges.size,
      autoPlay,
      width,
      height
    });

    // Initialize stream
    const stream = new ConceptTreeStream(tree, {
      autoPlay,
      defaultNodeDuration: 1500,
      edgeDrawDuration: 800,
    });
    streamRef.current = stream;

    console.log('📡 Stream created', stream);

    // Setup D3 visualization
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear existing

    // Create main groups for layers
    const edgeGroup = svg.append('g').attr('class', 'edges');
    const nodeGroup = svg.append('g').attr('class', 'nodes');

    // Compute tree layout using D3 tree layout
    const hierarchy = buildHierarchy(tree);
    const treeLayout = d3.tree<ConceptNode>().size([width - 100, height - 100]);
    const root = treeLayout(hierarchy);

    // Store positions back to nodes
    root.descendants().forEach((d) => {
      const node = tree.nodes.get(d.data.id);
      if (node) {
        node.x = d.x + 50;
        node.y = d.y + 50;
      }
    });

    // Subscribe to snapshot stream
    const snapshotSub = stream.snapshot$.subscribe((snapshot: TreeSnapshot) => {
      console.log('🖼️ Visualization received snapshot:', {
        nodeCount: snapshot.nodes.size,
        edgeCount: snapshot.edges.size,
        timestamp: snapshot.timestamp
      });
      updateVisualization(svg, edgeGroup, nodeGroup, snapshot, onNodeClick);
    });

    // Subscribe to progress stream
    const progressSub = stream.progress$.subscribe(setProgress);

    // Subscribe to current node stream
    const currentNodeSub = stream.currentNode$.subscribe(setCurrentNode);

    return () => {
      snapshotSub.unsubscribe();
      progressSub.unsubscribe();
      currentNodeSub.unsubscribe();
      stream.destroy();
    };
  }, [tree, autoPlay, onNodeClick, width, height]);

  const handlePlayPause = () => {
    if (!streamRef.current) return;

    if (isPlaying) {
      streamRef.current.pause();
    } else {
      streamRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    if (!streamRef.current) return;
    streamRef.current.reset();
    setIsPlaying(false);
  };

  const handleSpeedChange = (speed: number) => {
    if (!streamRef.current) return;
    streamRef.current.setSpeed(speed);
  };

  return (
    <div className="concept-tree-container">
      {/* Control Panel */}
      <div className="controls" style={{ marginBottom: '20px' }}>
        <button onClick={handlePlayPause}>{isPlaying ? 'Pause' : 'Play'}</button>
        <button onClick={handleReset}>Reset</button>
        <div style={{ display: 'inline-block', marginLeft: '20px' }}>
          Speed:
          <button onClick={() => handleSpeedChange(0.5)}>0.5x</button>
          <button onClick={() => handleSpeedChange(1.0)}>1x</button>
          <button onClick={() => handleSpeedChange(2.0)}>2x</button>
        </div>
        <div
          style={{
            display: 'inline-block',
            marginLeft: '20px',
            width: '200px',
          }}
        >
          <progress value={progress} max={1} style={{ width: '100%' }} />
          <span style={{ marginLeft: '10px' }}>{Math.round(progress * 100)}%</span>
        </div>
      </div>

      {/* Current Node Display */}
      {currentNode && (
        <div className="current-node-info" style={{ marginBottom: '20px' }}>
          <strong>Current:</strong> {currentNode.label || currentNode.content}
        </div>
      )}

      {/* SVG Canvas */}
      <svg ref={svgRef} width={width} height={height} style={{ border: '1px solid #ccc' }}>
        {/* Rendered by D3 */}
      </svg>
    </div>
  );
};

/**
 * Build D3 hierarchy from ConceptTree
 */
function buildHierarchy(tree: ConceptTree): d3.HierarchyNode<ConceptNode> {
  const rootNode = tree.nodes.get(tree.rootId)!;

  function buildNode(nodeId: string, visited = new Set<string>()): any {
    if (visited.has(nodeId)) return null;
    visited.add(nodeId);

    const node = tree.nodes.get(nodeId)!;
    const children: any[] = [];

    // Find child edges
    const childEdges = Array.from(tree.edges.values()).filter((e) => e.sourceId === nodeId);

    for (const edge of childEdges) {
      const child = buildNode(edge.targetId, visited);
      if (child) children.push(child);
    }

    return {
      ...node,
      children: children.length > 0 ? children : undefined,
    };
  }

  const hierarchyData = buildNode(tree.rootId);
  return d3.hierarchy(hierarchyData);
}

/**
 * Update D3 visualization based on current snapshot
 */
function updateVisualization(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  edgeGroup: d3.Selection<SVGGElement, unknown, null, undefined>,
  nodeGroup: d3.Selection<SVGGElement, unknown, null, undefined>,
  snapshot: TreeSnapshot,
  onNodeClick?: (node: ConceptNode) => void
) {
  const nodes = Array.from(snapshot.nodes.values());
  const edges = Array.from(snapshot.edges.values());

  console.log('🎨 updateVisualization called:', {
    nodeCount: nodes.length,
    edgeCount: edges.length,
    nodes: nodes.map(n => ({ id: n.id, x: n.x, y: n.y, state: n.state })),
    edges: edges.map(e => ({ id: e.id, from: e.sourceId, to: e.targetId, state: e.state }))
  });

  // Update edges
  const edgeSelection = edgeGroup
    .selectAll<SVGPathElement, ConceptEdge>('path')
    .data(edges, (d) => d.id);

  // Enter new edges
  edgeSelection
    .enter()
    .append('path')
    .attr('class', 'edge')
    .attr('fill', 'none')
    .attr('stroke', (d) => getEdgeColor(d))
    .attr('stroke-width', 2)
    .attr('stroke-dasharray', function () {
      const length = (this as SVGPathElement).getTotalLength();
      return `0,${length}`;
    })
    .attr('d', (d) => {
      const source = snapshot.nodes.get(d.sourceId);
      const target = snapshot.nodes.get(d.targetId);
      if (!source || !target) return '';
      return createEdgePath(source, target);
    })
    .transition()
    .duration(800)
    .ease(d3.easeLinear)
    .attrTween('stroke-dasharray', function () {
      const length = (this as SVGPathElement).getTotalLength();
      return d3.interpolate(`0,${length}`, `${length},${length}`);
    });

  // Update existing edges
  edgeSelection
    .attr('stroke', (d) => getEdgeColor(d))
    .attr('d', (d) => {
      const source = snapshot.nodes.get(d.sourceId);
      const target = snapshot.nodes.get(d.targetId);
      if (!source || !target) return '';
      return createEdgePath(source, target);
    });

  // Remove old edges
  edgeSelection.exit().transition().duration(500).style('opacity', 0).remove();

  // Update nodes
  const nodeSelection = nodeGroup
    .selectAll<SVGGElement, ConceptNode>('g.node')
    .data(nodes, (d) => d.id);

  // Enter new nodes
  const nodeEnter = nodeSelection
    .enter()
    .append('g')
    .attr('class', 'node')
    .attr('transform', (d) => `translate(${d.x || 0},${d.y || 0})`)
    .style('opacity', 0)
    .on('click', (event, d) => {
      if (onNodeClick) onNodeClick(d);
    });

  // Add circles
  nodeEnter
    .append('circle')
    .attr('r', (d) => getNodeRadius(d))
    .attr('fill', (d) => getNodeColor(d))
    .attr('stroke', '#fff')
    .attr('stroke-width', 2);

  // Add labels
  nodeEnter
    .append('text')
    .attr('dy', '0.35em')
    .attr('text-anchor', 'middle')
    .attr('fill', '#fff')
    .attr('font-size', '12px')
    .attr('font-weight', 'bold')
    .text((d) => d.label || d.content.substring(0, 20));

  // Animate entry
  nodeEnter.transition().duration(500).style('opacity', 1);

  // Update existing nodes
  nodeSelection
    .select('circle')
    .transition()
    .duration(300)
    .attr('r', (d) => getNodeRadius(d))
    .attr('fill', (d) => getNodeColor(d));

  nodeSelection.select('text').text((d) => d.label || d.content.substring(0, 20));

  // Update positions
  nodeSelection
    .transition()
    .duration(500)
    .attr('transform', (d) => `translate(${d.x || 0},${d.y || 0})`);

  // Remove old nodes
  nodeSelection.exit().transition().duration(500).style('opacity', 0).remove();
}

/**
 * Create curved edge path between nodes
 */
function createEdgePath(source: ConceptNode, target: ConceptNode): string {
  const sx = source.x || 0;
  const sy = source.y || 0;
  const tx = target.x || 0;
  const ty = target.y || 0;

  // Cubic bezier curve for smooth connection
  const midX = (sx + tx) / 2;
  return `M ${sx},${sy} C ${midX},${sy} ${midX},${ty} ${tx},${ty}`;
}

/**
 * Get node color based on type and state
 */
function getNodeColor(node: ConceptNode): string {
  if (node.state === 'active' || node.state === 'highlighted') {
    return '#f59e0b'; // Amber for active
  }
  if (node.state === 'dimmed' || node.state === 'visited') {
    return '#9ca3af'; // Gray for visited
  }

  // Color by type
  const typeColors: Record<string, string> = {
    problem: '#ef4444',     // Red
    concept: '#3b82f6',     // Blue
    step: '#10b981',        // Green
    branch: '#8b5cf6',      // Purple
    insight: '#f59e0b',     // Amber
    result: '#06b6d4',      // Cyan
    error: '#dc2626',       // Dark red
    correction: '#22c55e',  // Light green
  };

  return typeColors[node.type] || '#6b7280';
}

/**
 * Get node radius based on importance
 */
function getNodeRadius(node: ConceptNode): number {
  const baseRadius = 30;
  const importance = node.importance || 0.5;
  return baseRadius * (0.7 + importance * 0.6);
}

/**
 * Get edge color based on type
 */
function getEdgeColor(edge: ConceptEdge): string {
  const typeColors: Record<string, string> = {
    sequence: '#9ca3af',
    alternative: '#8b5cf6',
    derivation: '#3b82f6',
    contradiction: '#ef4444',
    refinement: '#10b981',
    application: '#06b6d4',
  };

  return typeColors[edge.type] || '#d1d5db';
}

export default ConceptTreeVisualization;
