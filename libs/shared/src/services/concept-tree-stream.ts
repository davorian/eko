/**
 * Conceptual Tree Stream Manager
 *
 * Uses RxJS to provide fine-grained control over streaming conceptual nodes
 * and their animations into the UI. Supports temporal and logical ordering,
 * branching, and interactive playback control.
 */

import {
  Observable,
  Subject,
  BehaviorSubject,
  combineLatest,
  merge,
  interval,
  animationFrameScheduler,
  EMPTY,
} from 'rxjs';
import {
  map,
  scan,
  filter,
  withLatestFrom,
  distinctUntilChanged,
  shareReplay,
  switchMap,
  tap,
  takeWhile,
  observeOn,
} from 'rxjs/operators';
import {
  ConceptTree,
  ConceptNode,
  ConceptEdge,
  AnimationEvent,
  StreamControl,
  TreeSnapshot,
  NodeState,
} from '../types/conceptual-tree';

/**
 * Stream Configuration
 */
export interface StreamConfig {
  // Timing
  defaultNodeDuration: number;     // ms per node
  edgeDrawDuration: number;        // ms to draw an edge
  pauseBetweenNodes: number;       // ms pause between nodes

  // Playback
  initialSpeed: number;            // 1.0 = normal, 2.0 = 2x, etc.
  autoPlay: boolean;               // Start immediately

  // Visual
  highlightDuration: number;       // How long to highlight a node
  dimDelay: number;                // Delay before dimming visited nodes
}

const DEFAULT_CONFIG: StreamConfig = {
  defaultNodeDuration: 1000,
  edgeDrawDuration: 500,
  pauseBetweenNodes: 200,
  initialSpeed: 1.0,
  autoPlay: false,
  highlightDuration: 2000,
  dimDelay: 500,
};

/**
 * Conceptual Tree Stream Manager
 */
export class ConceptTreeStream {
  private config: StreamConfig;
  private tree: ConceptTree;

  // Core observables
  private control$ = new Subject<StreamControl>();
  private playState$ = new BehaviorSubject<'playing' | 'paused' | 'stopped'>('stopped');
  private speed$ = new BehaviorSubject<number>(1.0);
  private timestamp$ = new BehaviorSubject<number>(0);

  // Animation timeline
  private timeline: AnimationEvent[];
  private timeline$: Observable<AnimationEvent>;

  // Current state
  public snapshot$: Observable<TreeSnapshot>;
  public currentNode$: Observable<ConceptNode | null>;
  public progress$: Observable<number>; // 0-1

  constructor(tree: ConceptTree, config: Partial<StreamConfig> = {}) {
    this.tree = tree;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.timeline = this.buildTimeline(tree);

    console.log('🎬 ConceptTreeStream constructor', {
      treeId: tree.id,
      nodeCount: tree.nodes.size,
      edgeCount: tree.edges.size,
      timelineLength: this.timeline.length,
      autoPlay: this.config.autoPlay,
      timeline: this.timeline.slice(0, 5) // First 5 events
    });

    // Initialize observables
    this.timeline$ = this.createTimelineStream();
    this.snapshot$ = this.createSnapshotStream();
    this.currentNode$ = this.createCurrentNodeStream();
    this.progress$ = this.createProgressStream();

    // Setup control handlers
    this.setupControlHandlers();

    if (this.config.autoPlay) {
      console.log('▶️ AutoPlay enabled, calling play()');
      this.play();
    }
  }

  /**
   * Build animation timeline from tree structure
   * Uses topological sort to determine order
   */
  private buildTimeline(tree: ConceptTree): AnimationEvent[] {
    const events: AnimationEvent[] = [];
    const visited = new Set<string>();
    const queue: string[] = [tree.rootId];
    let currentTime = 0;

    while (queue.length > 0) {
      const nodeId = queue.shift()!;
      if (visited.has(nodeId)) continue;

      const node = tree.nodes.get(nodeId);
      if (!node) continue;

      visited.add(nodeId);

      // Node enter event
      events.push({
        type: 'node-enter',
        nodeId,
        timestamp: currentTime,
        progress: 0,
      });

      const nodeDuration = node.duration || this.config.defaultNodeDuration;
      currentTime += nodeDuration;

      // Find edges from this node
      const outgoingEdges = Array.from(tree.edges.values()).filter(
        (e) => e.sourceId === nodeId
      );

      // Draw edges to children
      for (const edge of outgoingEdges) {
        events.push({
          type: 'edge-draw',
          edgeId: edge.id,
          nodeId: edge.targetId,
          timestamp: currentTime,
          progress: 0,
        });

        currentTime += this.config.edgeDrawDuration;

        // Add child to queue
        if (!visited.has(edge.targetId)) {
          queue.push(edge.targetId);
        }
      }

      currentTime += this.config.pauseBetweenNodes;
    }

    // Final completion event
    events.push({
      type: 'complete',
      timestamp: currentTime,
      progress: 1,
    });

    return events;
  }

  /**
   * Create observable stream of timeline events
   * Respects playback speed and control commands
   */
  private createTimelineStream(): Observable<AnimationEvent> {
    return combineLatest([
      this.playState$,
      this.speed$,
      this.timestamp$,
    ]).pipe(
      switchMap(([playState, speed, currentTimestamp]) => {
        if (playState !== 'playing') {
          return EMPTY;
        }

        // Animation frame ticker with speed adjustment
        const ticker$ = interval(0, animationFrameScheduler).pipe(
          map(() => Date.now()),
          scan(
            (acc, now) => {
              const delta = (now - acc.lastRealTime) * speed;
              return {
                virtualTime: acc.virtualTime + delta,
                lastRealTime: now,
              };
            },
            { virtualTime: currentTimestamp, lastRealTime: Date.now() }
          ),
          map((state) => state.virtualTime)
        );

        return ticker$.pipe(
          map((time) => {
            // Find events at this timestamp
            return this.timeline.filter(
              (event) =>
                event.timestamp <= time &&
                event.timestamp > time - (1000 / 60) * speed // ~16ms per frame
            );
          }),
          switchMap((events) => events), // Flatten
          tap((event) => {
            this.timestamp$.next(event.timestamp);
          })
        );
      }),
      shareReplay(1)
    );
  }

  /**
   * Create snapshot stream showing tree state over time
   */
  private createSnapshotStream(): Observable<TreeSnapshot> {
    return this.timeline$.pipe(
      scan(
        (snapshot, event) => {
          const newSnapshot = { ...snapshot };
          newSnapshot.timestamp = event.timestamp;

          if (event.type === 'node-enter' && event.nodeId) {
            const node = this.tree.nodes.get(event.nodeId);
            if (node) {
              const updatedNode = { ...node, state: 'entering' as NodeState };
              newSnapshot.nodes.set(event.nodeId, updatedNode);
              newSnapshot.activeNodeId = event.nodeId;
              console.log('📍 Node entering:', event.nodeId, 'Total nodes in snapshot:', newSnapshot.nodes.size);

              // Dim previous active node
              if (snapshot.activeNodeId && snapshot.activeNodeId !== event.nodeId) {
                const prevNode = newSnapshot.nodes.get(snapshot.activeNodeId);
                if (prevNode) {
                  newSnapshot.nodes.set(snapshot.activeNodeId, {
                    ...prevNode,
                    state: 'visited',
                  });
                }
              }
            }
          }

          if (event.type === 'edge-draw' && event.edgeId) {
            const edge = this.tree.edges.get(event.edgeId);
            if (edge) {
              const updatedEdge = { ...edge, state: 'entering' as NodeState, progress: 0 };
              newSnapshot.edges.set(event.edgeId, updatedEdge);
              console.log('🔗 Edge drawing:', event.edgeId, 'Total edges in snapshot:', newSnapshot.edges.size);
            }
          }

          return newSnapshot;
        },
        {
          timestamp: 0,
          nodes: new Map(),
          edges: new Map(),
        } as TreeSnapshot
      ),
      tap((snapshot) => {
        console.log('📸 Snapshot emitted:', {
          timestamp: snapshot.timestamp,
          nodeCount: snapshot.nodes.size,
          edgeCount: snapshot.edges.size,
          activeNodeId: snapshot.activeNodeId
        });
      }),
      shareReplay(1)
    );
  }

  /**
   * Create stream of current active node
   */
  private createCurrentNodeStream(): Observable<ConceptNode | null> {
    return this.snapshot$.pipe(
      map((snapshot) =>
        snapshot.activeNodeId ? snapshot.nodes.get(snapshot.activeNodeId) || null : null
      ),
      distinctUntilChanged((a, b) => a?.id === b?.id),
      shareReplay(1)
    );
  }

  /**
   * Create progress stream (0-1)
   */
  private createProgressStream(): Observable<number> {
    const totalDuration = this.timeline[this.timeline.length - 1]?.timestamp || 1;
    return this.timestamp$.pipe(
      map((time) => Math.min(time / totalDuration, 1)),
      distinctUntilChanged(),
      shareReplay(1)
    );
  }

  /**
   * Setup control command handlers
   */
  private setupControlHandlers(): void {
    this.control$.subscribe((control) => {
      switch (control.command) {
        case 'play':
          this.playState$.next('playing');
          break;

        case 'pause':
          this.playState$.next('paused');
          break;

        case 'reset':
          this.playState$.next('stopped');
          this.timestamp$.next(0);
          break;

        case 'seek':
          if (control.timestamp !== undefined) {
            this.timestamp$.next(control.timestamp);
          }
          break;

        case 'speed':
          if (control.speed !== undefined) {
            this.speed$.next(control.speed);
          }
          break;
      }
    });
  }

  // Public API

  public play(): void {
    this.control$.next({ command: 'play' });
  }

  public pause(): void {
    this.control$.next({ command: 'pause' });
  }

  public reset(): void {
    this.control$.next({ command: 'reset' });
  }

  public seek(timestamp: number): void {
    this.control$.next({ command: 'seek', timestamp });
  }

  public setSpeed(speed: number): void {
    this.control$.next({ command: 'speed', speed });
  }

  public getTimeline(): AnimationEvent[] {
    return this.timeline;
  }

  public getTotalDuration(): number {
    return this.timeline[this.timeline.length - 1]?.timestamp || 0;
  }

  /**
   * Observable factory for custom node streams
   * Example: stream only 'step' type nodes
   */
  public createNodeTypeStream(type: ConceptNode['type']): Observable<ConceptNode> {
    return this.snapshot$.pipe(
      map((snapshot) => Array.from(snapshot.nodes.values())),
      switchMap((nodes) => nodes),
      filter((node) => node.type === type),
      distinctUntilChanged((a, b) => a.id === b.id)
    );
  }

  /**
   * Create a stream that emits when a specific node becomes active
   */
  public createNodeActivationStream(nodeId: string): Observable<ConceptNode> {
    return this.currentNode$.pipe(
      filter((node) => node?.id === nodeId),
      map((node) => node!)
    );
  }

  /**
   * Destroy and cleanup
   */
  public destroy(): void {
    this.control$.complete();
    this.playState$.complete();
    this.speed$.complete();
    this.timestamp$.complete();
  }
}
