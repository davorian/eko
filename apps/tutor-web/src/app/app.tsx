import { useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import './app.module.css';
import { ConceptTreeDemo } from '../pages/ConceptTreeDemo';

// Types from orchestrator
interface ComponentNode {
  id: string;
  component: string;
  props: Record<string, any>;
  state: Record<string, any>;
}

interface OrchestratorResponse {
  success: boolean;
  data: {
    id: string;
    userMessage: string;
    aiResponse: string;
  };
  componentGraph?: {
    nodes: ComponentNode[];
  };
  metadata: {
    currentStep: number;
    hintsUsed: number;
    cost: number;
  };
}

function TutorPage() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [componentGraph, setComponentGraph] = useState<any>(null);

  // Start a new tutoring session
  const startSession = async () => {
    console.log('🚀 Starting session...');
    try {
      const response = await fetch('http://localhost:3333/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'a8871b02-32e5-47ce-90d3-1cf8a1efbbe8',
          topic: 'Solving 2x + 5 = 13',
          difficulty: 'beginner',
        }),
      });

      console.log('📡 Response status:', response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Session created:', data);

      setSessionId(data.data.id);
      setMessages([
        {
          role: 'assistant',
          content: 'Hi! I\'m your AI math tutor. Let\'s work on solving: 2x + 5 = 13. How can I help you?',
        },
      ]);
    } catch (error) {
      console.error('❌ Error starting session:', error);
      alert('Failed to start session. Check console for details.');
    }
  };

  // Send a message
  const sendMessage = async () => {
    if (!inputMessage.trim() || !sessionId) return;

    const userMsg = inputMessage;
    setInputMessage('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const response = await fetch(`http://localhost:3333/api/sessions/${sessionId}/interactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg }),
      });

      const data: OrchestratorResponse = await response.json();

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.data.aiResponse,
      }]);

      // Update component graph if available
      if (data.componentGraph) {
        setComponentGraph(data.componentGraph);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, something went wrong. Please try again.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>🎓 AI Math Tutor</h1>
        <p>Powered by Claude Sonnet 4 + Smart Orchestrator</p>
        <div style={styles.nav}>
          <Link to="/" style={styles.navLink}>Tutor</Link>
          <Link to="/concept-tree-demo" style={styles.navLink}>Concept Tree Demo</Link>
        </div>
      </div>

      {!sessionId ? (
        <div style={styles.welcome}>
          <h2>Welcome to your AI Math Tutor!</h2>
          <p>This tutor uses the Socratic method to help you learn, not just give answers.</p>
          <button onClick={startSession} style={styles.startButton}>
            Start Learning Session
          </button>
        </div>
      ) : (
        <div style={styles.sessionContainer}>
          {/* Left: Chat Interface */}
          <div style={styles.chatPanel}>
            <div style={styles.messages}>
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    ...styles.message,
                    ...(msg.role === 'user' ? styles.userMessage : styles.assistantMessage),
                  }}
                >
                  <strong>{msg.role === 'user' ? 'You' : '🤖 Tutor'}:</strong>
                  <p>{msg.content}</p>
                </div>
              ))}
              {loading && (
                <div style={styles.loading}>
                  <p>Tutor is thinking...</p>
                </div>
              )}
            </div>

            <div style={styles.inputContainer}>
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type your response or question..."
                style={styles.input}
                disabled={loading}
              />
              <button onClick={sendMessage} style={styles.sendButton} disabled={loading}>
                Send
              </button>
            </div>
          </div>

          {/* Right: Component Visualization */}
          <div style={styles.visualPanel}>
            <h3>📊 Visual Components</h3>
            {componentGraph ? (
              <div style={styles.componentContainer}>
                {componentGraph.nodes.map((node: ComponentNode) => (
                  <div key={node.id} style={styles.componentCard}>
                    <h4>{node.component}</h4>
                    <div style={styles.componentProps}>
                      <strong>Props:</strong>
                      <pre>{JSON.stringify(node.props, null, 2)}</pre>
                    </div>
                    <div style={styles.componentState}>
                      <strong>State:</strong>
                      <pre>{JSON.stringify(node.state, null, 2)}</pre>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={styles.placeholder}>Components will appear here as the tutor generates them...</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<TutorPage />} />
      <Route path="/concept-tree-demo" element={<ConceptTreeDemo />} />
    </Routes>
  );
}

// Simple inline styles for MVP
const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px',
    borderBottom: '2px solid #e0e0e0',
    paddingBottom: '20px',
  },
  nav: {
    marginTop: '15px',
    display: 'flex',
    justifyContent: 'center',
    gap: '20px',
  },
  navLink: {
    padding: '10px 20px',
    textDecoration: 'none',
    color: '#2196F3',
    border: '2px solid #2196F3',
    borderRadius: '6px',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
  welcome: {
    textAlign: 'center',
    maxWidth: '600px',
    margin: '50px auto',
  },
  startButton: {
    padding: '15px 30px',
    fontSize: '18px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    marginTop: '20px',
  },
  sessionContainer: {
    display: 'flex',
    gap: '20px',
    height: '600px',
  },
  chatPanel: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  messages: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px',
    backgroundColor: '#f9f9f9',
  },
  message: {
    marginBottom: '15px',
    padding: '12px',
    borderRadius: '8px',
  },
  userMessage: {
    backgroundColor: '#e3f2fd',
    marginLeft: '20%',
  },
  assistantMessage: {
    backgroundColor: '#fff',
    border: '1px solid #e0e0e0',
    marginRight: '20%',
  },
  loading: {
    textAlign: 'center',
    fontStyle: 'italic',
    color: '#666',
  },
  inputContainer: {
    display: 'flex',
    padding: '15px',
    borderTop: '1px solid #e0e0e0',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    padding: '10px',
    fontSize: '16px',
    border: '1px solid #e0e0e0',
    borderRadius: '4px',
    marginRight: '10px',
  },
  sendButton: {
    padding: '10px 20px',
    backgroundColor: '#2196F3',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
  },
  visualPanel: {
    flex: 1,
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '20px',
    overflowY: 'auto',
    backgroundColor: '#fafafa',
  },
  componentContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  componentCard: {
    backgroundColor: '#fff',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '15px',
  },
  componentProps: {
    marginTop: '10px',
    fontSize: '12px',
  },
  componentState: {
    marginTop: '10px',
    fontSize: '12px',
  },
  placeholder: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    marginTop: '50px',
  },
};

export default App;
