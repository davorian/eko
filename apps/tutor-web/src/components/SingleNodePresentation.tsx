/**
 * Single Node Presentation Mode
 *
 * Displays one conceptual node at a time in full screen,
 * with smooth transitions between nodes. Perfect for focused learning.
 */

import React, { useEffect, useState, useRef } from 'react';
import { ConceptTreeStream } from '../../../../libs/shared/src/services/concept-tree-stream';
import type { ConceptTree, ConceptNode } from '../../../../libs/shared/src/types/conceptual-tree';
import { BlockMath, InlineMath } from 'react-katex';
import 'katex/dist/katex.min.css';

interface SingleNodePresentationProps {
  tree: ConceptTree;
  autoPlay?: boolean;
  showMinimap?: boolean;
  onComplete?: () => void;
}

/**
 * Full-screen presentation showing one node at a time
 */
export const SingleNodePresentation: React.FC<SingleNodePresentationProps> = ({
  tree,
  autoPlay = true,
  showMinimap = true,
  onComplete,
}) => {
  const [currentNode, setCurrentNode] = useState<ConceptNode | null>(null);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [visited, setVisited] = useState<Set<string>>(new Set());

  const streamRef = useRef<ConceptTreeStream | null>(null);

  useEffect(() => {
    const stream = new ConceptTreeStream(tree, {
      autoPlay,
      defaultNodeDuration: 3000,
      pauseBetweenNodes: 500,
    });

    streamRef.current = stream;

    // Subscribe to current node
    const nodeSub = stream.currentNode$.subscribe((node) => {
      setCurrentNode(node);
      if (node) {
        setVisited((prev) => new Set(prev).add(node.id));
      }
    });

    // Subscribe to progress
    const progressSub = stream.progress$.subscribe((p) => {
      setProgress(p);
      if (p >= 1 && onComplete) {
        onComplete();
      }
    });

    return () => {
      nodeSub.unsubscribe();
      progressSub.unsubscribe();
      stream.destroy();
    };
  }, [tree, autoPlay, onComplete]);

  const handlePlayPause = () => {
    if (!streamRef.current) return;
    if (isPlaying) {
      streamRef.current.pause();
    } else {
      streamRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (!streamRef.current || !currentNode) return;
    const duration = streamRef.current.getTotalDuration();
    const currentTime = duration * progress;
    streamRef.current.seek(currentTime + 100); // Skip forward
  };

  const handlePrevious = () => {
    if (!streamRef.current || !currentNode) return;
    const duration = streamRef.current.getTotalDuration();
    const currentTime = duration * progress;
    streamRef.current.seek(Math.max(0, currentTime - 100)); // Skip back
  };

  const handleReset = () => {
    if (!streamRef.current) return;
    streamRef.current.reset();
    setVisited(new Set());
    setIsPlaying(false);
  };

  return (
    <div className="single-node-presentation" style={styles.container}>
      {/* Main Node Display */}
      <div style={styles.nodeContainer}>
        {currentNode ? (
          <div style={{ ...styles.nodeCard, ...getNodeStyle(currentNode) }}>
            {/* Node Type Badge */}
            <div style={{ ...styles.typeBadge, ...getTypeBadgeStyle(currentNode.type) }}>
              {currentNode.type.toUpperCase()}
            </div>

            {/* Node Label */}
            {currentNode.label && (
              <h1 style={styles.label}>{currentNode.label}</h1>
            )}

            {/* Node Content (with LaTeX support) */}
            <div style={styles.content}>
              {renderMathContent(currentNode.content)}
            </div>

            {/* Node Description */}
            {currentNode.description && (
              <div style={styles.description}>{currentNode.description}</div>
            )}

            {/* Tags */}
            {currentNode.tags && currentNode.tags.length > 0 && (
              <div style={styles.tags}>
                {currentNode.tags.map((tag) => (
                  <span key={tag} style={styles.tag}>
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div style={styles.placeholder}>
            <h2>Ready to begin</h2>
            <p>Press play to start the presentation</p>
          </div>
        )}
      </div>

      {/* Minimap (optional) */}
      {showMinimap && (
        <div style={styles.minimap}>
          <div style={styles.minimapTitle}>Progress</div>
          {Array.from(tree.nodes.values()).map((node) => (
            <div
              key={node.id}
              style={{
                ...styles.minimapNode,
                ...(visited.has(node.id) ? styles.minimapNodeVisited : {}),
                ...(currentNode?.id === node.id ? styles.minimapNodeActive : {}),
              }}
              onClick={() => {
                // Jump to node (simplified - would need timeline lookup)
                if (streamRef.current) {
                  const nodeIndex = Array.from(tree.nodes.keys()).indexOf(node.id);
                  const totalNodes = tree.nodes.size;
                  const targetProgress = nodeIndex / totalNodes;
                  const duration = streamRef.current.getTotalDuration();
                  streamRef.current.seek(duration * targetProgress);
                }
              }}
            >
              <div style={styles.minimapNodeType}>{node.type.charAt(0).toUpperCase()}</div>
              <div style={styles.minimapNodeLabel}>
                {node.label || node.content.substring(0, 20)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Controls */}
      <div style={styles.controls}>
        <button onClick={handlePrevious} style={styles.button}>
          ← Previous
        </button>
        <button onClick={handlePlayPause} style={styles.buttonPrimary}>
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
        <button onClick={handleNext} style={styles.button}>
          Next →
        </button>
        <button onClick={handleReset} style={styles.buttonSecondary}>
          ↺ Reset
        </button>

        {/* Progress Bar */}
        <div style={styles.progressContainer}>
          <div style={{ ...styles.progressBar, width: `${progress * 100}%` }} />
          <span style={styles.progressText}>{Math.round(progress * 100)}%</span>
        </div>
      </div>
    </div>
  );
};

/**
 * Render content with LaTeX math support
 */
function renderMathContent(content: string): React.ReactNode {
  // Simple parser for $...$ (inline) and $$...$$ (display) math
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;

  // Match display math first ($$...$$)
  const displayMathRegex = /\$\$(.*?)\$\$/gs;
  const inlineMathRegex = /\$(.*?)\$/g;

  let match;
  const processedRanges: Array<[number, number]> = [];

  // Process display math
  while ((match = displayMathRegex.exec(content)) !== null) {
    processedRanges.push([match.index, match.index + match[0].length]);
  }
  displayMathRegex.lastIndex = 0;

  // Process inline math (excluding display math ranges)
  while ((match = inlineMathRegex.exec(content)) !== null) {
    const isInDisplay = processedRanges.some(
      ([start, end]) => match!.index >= start && match!.index < end
    );
    if (!isInDisplay) {
      processedRanges.push([match.index, match.index + match[0].length]);
    }
  }

  // Sort ranges
  processedRanges.sort((a, b) => a[0] - b[0]);

  // Build output
  lastIndex = 0;
  processedRanges.forEach(([start, end], idx) => {
    // Add text before math
    if (start > lastIndex) {
      parts.push(content.substring(lastIndex, start));
    }

    // Add math
    const mathContent = content.substring(start, end);
    if (mathContent.startsWith('$$')) {
      const latex = mathContent.slice(2, -2);
      parts.push(<BlockMath key={`display-${idx}`} math={latex} />);
    } else {
      const latex = mathContent.slice(1, -1);
      parts.push(<InlineMath key={`inline-${idx}`} math={latex} />);
    }

    lastIndex = end;
  });

  // Add remaining text
  if (lastIndex < content.length) {
    parts.push(content.substring(lastIndex));
  }

  return parts.length > 0 ? <>{parts}</> : content;
}

/**
 * Get node-specific styling
 */
function getNodeStyle(node: ConceptNode): React.CSSProperties {
  return {
    transform: 'scale(1)',
    transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
  };
}

/**
 * Get type badge styling
 */
function getTypeBadgeStyle(type: string): React.CSSProperties {
  const colors: Record<string, string> = {
    problem: '#ef4444',
    concept: '#3b82f6',
    step: '#10b981',
    insight: '#f59e0b',
    branch: '#8b5cf6',
    result: '#06b6d4',
    error: '#dc2626',
    correction: '#22c55e',
  };

  return {
    background: colors[type] || '#6b7280',
  };
}

// Styles
const styles: Record<string, React.CSSProperties> = {
  container: {
    position: 'relative',
    width: '100%',
    height: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  nodeContainer: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    padding: '40px',
  },
  nodeCard: {
    background: 'white',
    borderRadius: '20px',
    padding: '60px',
    maxWidth: '900px',
    width: '100%',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    animation: 'fadeIn 0.5s ease-in',
  },
  typeBadge: {
    display: 'inline-block',
    padding: '8px 16px',
    borderRadius: '20px',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '12px',
    marginBottom: '20px',
  },
  label: {
    fontSize: '48px',
    fontWeight: 'bold',
    marginBottom: '30px',
    color: '#1f2937',
  },
  content: {
    fontSize: '32px',
    lineHeight: '1.6',
    color: '#374151',
    marginBottom: '30px',
  },
  description: {
    fontSize: '20px',
    color: '#6b7280',
    lineHeight: '1.8',
    marginBottom: '30px',
  },
  tags: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
  },
  tag: {
    background: '#f3f4f6',
    padding: '6px 12px',
    borderRadius: '12px',
    fontSize: '14px',
    color: '#6b7280',
  },
  placeholder: {
    textAlign: 'center',
    color: 'white',
  },
  minimap: {
    position: 'absolute',
    right: '20px',
    top: '20px',
    bottom: '100px',
    width: '200px',
    background: 'rgba(255, 255, 255, 0.9)',
    borderRadius: '12px',
    padding: '15px',
    overflowY: 'auto',
    backdropFilter: 'blur(10px)',
  },
  minimapTitle: {
    fontWeight: 'bold',
    marginBottom: '15px',
    color: '#1f2937',
  },
  minimapNode: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px',
    marginBottom: '8px',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    background: '#f3f4f6',
    opacity: 0.5,
  },
  minimapNodeVisited: {
    opacity: 0.8,
    background: '#e0e7ff',
  },
  minimapNodeActive: {
    opacity: 1,
    background: '#3b82f6',
    color: 'white',
  },
  minimapNodeType: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: '#6b7280',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    marginRight: '8px',
  },
  minimapNodeLabel: {
    fontSize: '12px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  controls: {
    position: 'absolute',
    bottom: '0',
    left: '0',
    right: '0',
    background: 'rgba(0, 0, 0, 0.7)',
    padding: '20px',
    display: 'flex',
    gap: '15px',
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    padding: '12px 24px',
    borderRadius: '8px',
    border: 'none',
    background: '#6b7280',
    color: 'white',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
  buttonPrimary: {
    padding: '12px 32px',
    borderRadius: '8px',
    border: 'none',
    background: '#3b82f6',
    color: 'white',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  buttonSecondary: {
    padding: '12px 24px',
    borderRadius: '8px',
    border: '1px solid white',
    background: 'transparent',
    color: 'white',
    fontSize: '16px',
    cursor: 'pointer',
  },
  progressContainer: {
    flex: 1,
    height: '8px',
    background: 'rgba(255, 255, 255, 0.2)',
    borderRadius: '4px',
    overflow: 'hidden',
    position: 'relative',
    marginLeft: '20px',
  },
  progressBar: {
    height: '100%',
    background: '#10b981',
    transition: 'width 0.3s ease',
  },
  progressText: {
    position: 'absolute',
    right: '10px',
    top: '-25px',
    color: 'white',
    fontSize: '14px',
  },
};

export default SingleNodePresentation;
