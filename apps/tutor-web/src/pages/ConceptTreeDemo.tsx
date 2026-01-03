/**
 * Concept Tree Demo Page
 *
 * Showcases all visualization modes with the quadratic equation example
 */

import React, { useState } from 'react';
import { createQuadraticEquationTree } from '../../../../libs/shared/src/examples/quadratic-equation-tree';
import { ConceptTreeVisualization } from '../components/ConceptTreeVisualization';
import { SingleNodePresentation } from '../components/SingleNodePresentation';
import { ConceptTreeEditor } from '../components/ConceptTreeEditor';
import type { ConceptTree } from '../../../../libs/shared/src/types/conceptual-tree';

type ViewMode = 'graph' | 'presentation' | 'editor';

export const ConceptTreeDemo: React.FC = () => {
  const [tree] = useState<ConceptTree>(() => {
    const t = createQuadraticEquationTree();
    console.log('🌲 Concept Tree Created:', {
      id: t.id,
      title: t.title,
      rootId: t.rootId,
      nodeCount: t.nodes.size,
      edgeCount: t.edges.size,
      nodes: Array.from(t.nodes.values()).map(n => ({
        id: n.id,
        type: n.type,
        label: n.label,
        x: n.x,
        y: n.y
      })),
      edges: Array.from(t.edges.values()).map(e => ({
        id: e.id,
        type: e.type,
        from: e.sourceId,
        to: e.targetId
      }))
    });
    return t;
  });
  const [viewMode, setViewMode] = useState<ViewMode>('graph');
  const [editableTree, setEditableTree] = useState<ConceptTree>(tree);

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Conceptual Tree Hyper Flow Graph Demo</h1>
        <p style={styles.subtitle}>
          Interactive visualization of mathematical reasoning as an animated graph
        </p>
      </div>

      {/* View Mode Selector */}
      <div style={styles.modeSelector}>
        <button
          onClick={() => setViewMode('graph')}
          style={{
            ...styles.modeButton,
            ...(viewMode === 'graph' ? styles.modeButtonActive : {}),
          }}
        >
          📊 Full Graph View
        </button>
        <button
          onClick={() => setViewMode('presentation')}
          style={{
            ...styles.modeButton,
            ...(viewMode === 'presentation' ? styles.modeButtonActive : {}),
          }}
        >
          🎬 Single Node Presentation
        </button>
        <button
          onClick={() => setViewMode('editor')}
          style={{
            ...styles.modeButton,
            ...(viewMode === 'editor' ? styles.modeButtonActive : {}),
          }}
        >
          ✏️ Visual Editor
        </button>
      </div>

      {/* Info Panel */}
      <div style={styles.infoPanel}>
        <div style={styles.infoItem}>
          <strong>Problem:</strong> Solve x² - 5x + 6 = 0
        </div>
        <div style={styles.infoItem}>
          <strong>Nodes:</strong> {tree.nodes.size}
        </div>
        <div style={styles.infoItem}>
          <strong>Edges:</strong> {tree.edges.size}
        </div>
        <div style={styles.infoItem}>
          <strong>Methods:</strong> Factoring, Quadratic Formula, Completing Square
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.content}>
        {viewMode === 'graph' && (
          <div style={styles.viewContainer}>
            <div style={styles.viewHeader}>
              <h2>D3 Graph Visualization</h2>
              <p>
                Animated tree showing all solution paths. Tree has {tree.nodes.size} nodes and {tree.edges.size} edges.
              </p>
              <p style={{ fontSize: '12px', color: '#666' }}>
                Root: {tree.rootId}, Title: {tree.title}
              </p>
            </div>
            <ConceptTreeVisualization
              tree={tree}
              width={1200}
              height={700}
              autoPlay={true}
              onNodeClick={(node) => {
                console.log('Clicked node:', node);
                alert(`Clicked: ${node.label}\n\n${node.description}`);
              }}
            />
          </div>
        )}

        {viewMode === 'presentation' && (
          <div style={styles.viewContainer}>
            <SingleNodePresentation
              tree={tree}
              autoPlay={false}
              showMinimap={true}
              onComplete={() => {
                alert('Presentation complete! 🎉');
              }}
            />
          </div>
        )}

        {viewMode === 'editor' && (
          <div style={styles.viewContainer}>
            <ConceptTreeEditor
              initialTree={editableTree}
              onSave={(updatedTree) => {
                setEditableTree(updatedTree);
                alert('Tree saved! Check console for JSON.');
                console.log('Saved tree:', updatedTree);
              }}
              onExport={(exportTree) => {
                // Convert to JSON and download
                const json = JSON.stringify(
                  {
                    title: exportTree.title,
                    rootId: exportTree.rootId,
                    nodes: Array.from(exportTree.nodes.values()),
                    edges: Array.from(exportTree.edges.values()),
                  },
                  null,
                  2
                );
                const blob = new Blob([json], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'concept-tree.json';
                a.click();
                URL.revokeObjectURL(url);
              }}
            />
          </div>
        )}
      </div>

      {/* Feature Highlights */}
      <div style={styles.features}>
        <h3>Key Features</h3>
        <div style={styles.featureGrid}>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>⚡</div>
            <h4>RxJS Stream Control</h4>
            <p>Fine-grained animation timing with observables</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>🎨</div>
            <h4>D3.js Visualization</h4>
            <p>Beautiful animated graphs with stroke-dasharray technique</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>🤖</div>
            <h4>AI Generation</h4>
            <p>Generate trees from natural language descriptions</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>✏️</div>
            <h4>Visual Editor</h4>
            <p>Manually construct and edit concept trees</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>📐</div>
            <h4>LaTeX Support</h4>
            <p>Render mathematical equations beautifully</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>🔀</div>
            <h4>Multiple Paths</h4>
            <p>Show alternative solution methods and error handling</p>
          </div>
        </div>
      </div>

      {/* Usage Example */}
      <div style={styles.codeExample}>
        <h3>Usage Example</h3>
        <pre style={styles.code}>{`// 1. Generate tree from AI
const tree = await generateConceptTree({
  description: 'Solve x^2 - 5x + 6 = 0',
  topic: 'algebra',
  style: 'detailed',
});

// 2. Create stream for control
const stream = new ConceptTreeStream(tree);

// 3. Visualize
<ConceptTreeVisualization
  tree={tree}
  autoPlay={true}
  onNodeClick={(node) => console.log(node)}
/>

// OR single-node presentation
<SingleNodePresentation
  tree={tree}
  showMinimap={true}
/>`}</pre>
      </div>
    </div>
  );
};

// Styles
const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(to bottom, #f9fafb, #fff)',
    padding: '20px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '40px',
    paddingTop: '20px',
  },
  title: {
    fontSize: '48px',
    fontWeight: 'bold',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '10px',
  },
  subtitle: {
    fontSize: '20px',
    color: '#6b7280',
  },
  modeSelector: {
    display: 'flex',
    justifyContent: 'center',
    gap: '20px',
    marginBottom: '30px',
  },
  modeButton: {
    padding: '15px 30px',
    fontSize: '16px',
    fontWeight: '600',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    background: 'white',
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  modeButtonActive: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    borderColor: '#667eea',
    boxShadow: '0 4px 6px rgba(102, 126, 234, 0.3)',
  },
  infoPanel: {
    display: 'flex',
    justifyContent: 'center',
    gap: '30px',
    marginBottom: '30px',
    padding: '20px',
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    maxWidth: '1200px',
    margin: '0 auto 30px',
  },
  infoItem: {
    fontSize: '16px',
    color: '#374151',
  },
  content: {
    maxWidth: '1600px',
    margin: '0 auto',
  },
  viewContainer: {
    background: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    overflow: 'auto',
    maxWidth: '100%',
  },
  viewHeader: {
    marginBottom: '20px',
    textAlign: 'center',
  },
  features: {
    maxWidth: '1200px',
    margin: '60px auto',
    textAlign: 'center',
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px',
    marginTop: '30px',
  },
  featureCard: {
    background: 'white',
    padding: '30px',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s',
  },
  featureIcon: {
    fontSize: '48px',
    marginBottom: '15px',
  },
  codeExample: {
    maxWidth: '1200px',
    margin: '60px auto',
    padding: '30px',
    background: '#1f2937',
    borderRadius: '12px',
    color: 'white',
  },
  code: {
    fontSize: '14px',
    lineHeight: '1.8',
    color: '#d1d5db',
    overflow: 'auto',
  },
};

export default ConceptTreeDemo;
