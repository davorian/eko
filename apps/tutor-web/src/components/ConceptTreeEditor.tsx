/**
 * Visual Concept Tree Editor
 *
 * Interactive editor for manually constructing concept trees with drag-and-drop,
 * node creation, and connection management.
 */

import React, { useState, useCallback } from 'react';
import type {
  ConceptTree,
  ConceptNode,
  ConceptEdge,
  ConceptNodeType,
  EdgeType,
} from '../../../../libs/shared/src/types/conceptual-tree';

interface ConceptTreeEditorProps {
  initialTree?: ConceptTree;
  onSave?: (tree: ConceptTree) => void;
  onExport?: (tree: ConceptTree) => void;
}

export const ConceptTreeEditor: React.FC<ConceptTreeEditorProps> = ({
  initialTree,
  onSave,
  onExport,
}) => {
  const [tree, setTree] = useState<ConceptTree>(
    initialTree || createEmptyTree()
  );
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [connectionMode, setConnectionMode] = useState<{
    active: boolean;
    sourceId: string | null;
  }>({ active: false, sourceId: null });

  // Node Management
  const addNode = useCallback(
    (type: ConceptNodeType, parentId?: string) => {
      const newNode: ConceptNode = {
        id: `node-${Date.now()}`,
        type,
        state: 'pending',
        content: '',
        label: `New ${type}`,
        parentIds: parentId ? [parentId] : [],
        childIds: [],
        importance: 0.5,
        tags: [],
      };

      const updatedNodes = new Map(tree.nodes);
      updatedNodes.set(newNode.id, newNode);

      // Update parent if exists
      if (parentId) {
        const parent = updatedNodes.get(parentId);
        if (parent) {
          parent.childIds.push(newNode.id);
          updatedNodes.set(parentId, parent);
        }

        // Create edge
        const newEdge: ConceptEdge = {
          id: `edge-${Date.now()}`,
          type: 'sequence',
          sourceId: parentId,
          targetId: newNode.id,
          state: 'pending',
        };

        const updatedEdges = new Map(tree.edges);
        updatedEdges.set(newEdge.id, newEdge);

        setTree({ ...tree, nodes: updatedNodes, edges: updatedEdges });
      } else {
        setTree({ ...tree, nodes: updatedNodes });
      }

      setSelectedNode(newNode.id);
    },
    [tree]
  );

  const updateNode = useCallback(
    (nodeId: string, updates: Partial<ConceptNode>) => {
      const updatedNodes = new Map(tree.nodes);
      const node = updatedNodes.get(nodeId);
      if (node) {
        updatedNodes.set(nodeId, { ...node, ...updates });
        setTree({ ...tree, nodes: updatedNodes });
      }
    },
    [tree]
  );

  const deleteNode = useCallback(
    (nodeId: string) => {
      if (nodeId === tree.rootId) {
        alert('Cannot delete root node');
        return;
      }

      const updatedNodes = new Map(tree.nodes);
      const updatedEdges = new Map(tree.edges);

      // Remove node
      updatedNodes.delete(nodeId);

      // Remove edges connected to this node
      Array.from(updatedEdges.values()).forEach((edge) => {
        if (edge.sourceId === nodeId || edge.targetId === nodeId) {
          updatedEdges.delete(edge.id);
        }
      });

      // Update parent's childIds
      const node = tree.nodes.get(nodeId);
      if (node) {
        node.parentIds.forEach((parentId) => {
          const parent = updatedNodes.get(parentId);
          if (parent) {
            parent.childIds = parent.childIds.filter((id) => id !== nodeId);
            updatedNodes.set(parentId, parent);
          }
        });
      }

      setTree({ ...tree, nodes: updatedNodes, edges: updatedEdges });
      setSelectedNode(null);
    },
    [tree]
  );

  // Edge Management
  const startConnection = useCallback((nodeId: string) => {
    setConnectionMode({ active: true, sourceId: nodeId });
  }, []);

  const completeConnection = useCallback(
    (targetId: string, edgeType: EdgeType = 'sequence') => {
      if (!connectionMode.sourceId || connectionMode.sourceId === targetId) {
        setConnectionMode({ active: false, sourceId: null });
        return;
      }

      const newEdge: ConceptEdge = {
        id: `edge-${Date.now()}`,
        type: edgeType,
        sourceId: connectionMode.sourceId,
        targetId,
        state: 'pending',
      };

      const updatedEdges = new Map(tree.edges);
      updatedEdges.set(newEdge.id, newEdge);

      // Update node relationships
      const updatedNodes = new Map(tree.nodes);
      const source = updatedNodes.get(connectionMode.sourceId);
      const target = updatedNodes.get(targetId);

      if (source && target) {
        source.childIds.push(targetId);
        target.parentIds.push(connectionMode.sourceId);
        updatedNodes.set(connectionMode.sourceId, source);
        updatedNodes.set(targetId, target);
      }

      setTree({ ...tree, nodes: updatedNodes, edges: updatedEdges });
      setConnectionMode({ active: false, sourceId: null });
    },
    [tree, connectionMode]
  );

  const selectedNodeData = selectedNode ? tree.nodes.get(selectedNode) : null;

  return (
    <div className="concept-tree-editor" style={{ display: 'flex', height: '100vh' }}>
      {/* Left Sidebar - Toolbox */}
      <div
        className="toolbox"
        style={{
          width: '250px',
          padding: '20px',
          borderRight: '1px solid #ccc',
          overflowY: 'auto',
        }}
      >
        <h3>Add Node</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button onClick={() => addNode('problem')}>Problem</button>
          <button onClick={() => addNode('concept')}>Concept</button>
          <button onClick={() => addNode('step')}>Step</button>
          <button onClick={() => addNode('insight')}>Insight</button>
          <button onClick={() => addNode('branch')}>Branch</button>
          <button onClick={() => addNode('result')}>Result</button>
          <button onClick={() => addNode('error')}>Error</button>
          <button onClick={() => addNode('correction')}>Correction</button>
        </div>

        <h3 style={{ marginTop: '30px' }}>Actions</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {selectedNode && (
            <>
              <button onClick={() => startConnection(selectedNode)}>
                {connectionMode.active ? 'Cancel Connection' : 'Connect to...'}
              </button>
              <button onClick={() => addNode('step', selectedNode)}>
                Add Child Step
              </button>
              <button
                onClick={() => deleteNode(selectedNode)}
                style={{ background: '#dc2626', color: 'white' }}
              >
                Delete Node
              </button>
            </>
          )}
          <button onClick={() => onSave?.(tree)} style={{ marginTop: '20px' }}>
            Save Tree
          </button>
          <button onClick={() => onExport?.(tree)}>Export JSON</button>
        </div>

        {/* Tree Stats */}
        <div style={{ marginTop: '30px', fontSize: '14px', color: '#666' }}>
          <div>Nodes: {tree.nodes.size}</div>
          <div>Edges: {tree.edges.size}</div>
        </div>
      </div>

      {/* Center - Canvas */}
      <div
        className="canvas"
        style={{
          flex: 1,
          padding: '20px',
          overflowY: 'auto',
          background: '#f9fafb',
        }}
      >
        <h2>Tree Structure</h2>
        {connectionMode.active && (
          <div
            style={{
              padding: '10px',
              background: '#fef3c7',
              border: '1px solid #f59e0b',
              marginBottom: '20px',
            }}
          >
            Click on a node to connect from {connectionMode.sourceId}
          </div>
        )}
        <div className="tree-view">
          {renderTreeView(tree, selectedNode, setSelectedNode, connectionMode, completeConnection)}
        </div>
      </div>

      {/* Right Sidebar - Properties */}
      <div
        className="properties"
        style={{
          width: '300px',
          padding: '20px',
          borderLeft: '1px solid #ccc',
          overflowY: 'auto',
        }}
      >
        <h3>Properties</h3>
        {selectedNodeData ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                ID
              </label>
              <input
                type="text"
                value={selectedNodeData.id}
                disabled
                style={{ width: '100%', padding: '8px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Label
              </label>
              <input
                type="text"
                value={selectedNodeData.label || ''}
                onChange={(e) => updateNode(selectedNode!, { label: e.target.value })}
                style={{ width: '100%', padding: '8px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Content (LaTeX supported)
              </label>
              <textarea
                value={selectedNodeData.content}
                onChange={(e) => updateNode(selectedNode!, { content: e.target.value })}
                rows={4}
                style={{ width: '100%', padding: '8px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Description
              </label>
              <textarea
                value={selectedNodeData.description || ''}
                onChange={(e) => updateNode(selectedNode!, { description: e.target.value })}
                rows={3}
                style={{ width: '100%', padding: '8px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Type
              </label>
              <select
                value={selectedNodeData.type}
                onChange={(e) =>
                  updateNode(selectedNode!, { type: e.target.value as ConceptNodeType })
                }
                style={{ width: '100%', padding: '8px' }}
              >
                <option value="problem">Problem</option>
                <option value="concept">Concept</option>
                <option value="step">Step</option>
                <option value="branch">Branch</option>
                <option value="insight">Insight</option>
                <option value="result">Result</option>
                <option value="error">Error</option>
                <option value="correction">Correction</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Importance (0-1)
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={selectedNodeData.importance || 0.5}
                onChange={(e) =>
                  updateNode(selectedNode!, { importance: parseFloat(e.target.value) })
                }
                style={{ width: '100%' }}
              />
              <div style={{ textAlign: 'center' }}>{selectedNodeData.importance || 0.5}</div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Duration (ms)
              </label>
              <input
                type="number"
                value={selectedNodeData.duration || 1000}
                onChange={(e) =>
                  updateNode(selectedNode!, { duration: parseInt(e.target.value) })
                }
                style={{ width: '100%', padding: '8px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={(selectedNodeData.tags || []).join(', ')}
                onChange={(e) =>
                  updateNode(selectedNode!, {
                    tags: e.target.value.split(',').map((t) => t.trim()),
                  })
                }
                style={{ width: '100%', padding: '8px' }}
              />
            </div>
          </div>
        ) : (
          <div style={{ color: '#666' }}>Select a node to edit its properties</div>
        )}
      </div>
    </div>
  );
};

/**
 * Render tree structure as nested list
 */
function renderTreeView(
  tree: ConceptTree,
  selectedNode: string | null,
  setSelectedNode: (id: string) => void,
  connectionMode: { active: boolean; sourceId: string | null },
  completeConnection: (targetId: string) => void
): React.ReactNode {
  const renderNode = (nodeId: string, depth = 0): React.ReactNode => {
    const node = tree.nodes.get(nodeId);
    if (!node) return null;

    const isSelected = nodeId === selectedNode;
    const isConnectionSource = connectionMode.sourceId === nodeId;

    return (
      <div key={nodeId} style={{ marginLeft: depth * 30 }}>
        <div
          onClick={() => {
            if (connectionMode.active && connectionMode.sourceId !== nodeId) {
              completeConnection(nodeId);
            } else {
              setSelectedNode(nodeId);
            }
          }}
          style={{
            padding: '10px',
            margin: '5px 0',
            background: isSelected
              ? '#dbeafe'
              : isConnectionSource
              ? '#fef3c7'
              : '#fff',
            border: `2px solid ${isSelected ? '#3b82f6' : '#e5e7eb'}`,
            borderRadius: '6px',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          <div style={{ fontWeight: 'bold', color: getNodeTypeColor(node.type) }}>
            {node.type.toUpperCase()}
          </div>
          <div>{node.label || node.content.substring(0, 40)}</div>
        </div>
        {node.childIds.map((childId) => renderNode(childId, depth + 1))}
      </div>
    );
  };

  return <div>{renderNode(tree.rootId)}</div>;
}

function getNodeTypeColor(type: ConceptNodeType): string {
  const colors: Record<ConceptNodeType, string> = {
    problem: '#ef4444',
    concept: '#3b82f6',
    step: '#10b981',
    branch: '#8b5cf6',
    insight: '#f59e0b',
    result: '#06b6d4',
    error: '#dc2626',
    correction: '#22c55e',
  };
  return colors[type];
}

function createEmptyTree(): ConceptTree {
  const rootNode: ConceptNode = {
    id: 'root',
    type: 'problem',
    state: 'pending',
    content: 'Define your problem here',
    label: 'Root Problem',
    parentIds: [],
    childIds: [],
    importance: 1,
    tags: [],
  };

  return {
    id: `tree-${Date.now()}`,
    rootId: 'root',
    nodes: new Map([['root', rootNode]]),
    edges: new Map(),
    title: 'New Concept Tree',
    layout: {
      type: 'tree',
      direction: 'TB',
      nodeSpacing: 100,
      levelSpacing: 150,
    },
  };
}

export default ConceptTreeEditor;
