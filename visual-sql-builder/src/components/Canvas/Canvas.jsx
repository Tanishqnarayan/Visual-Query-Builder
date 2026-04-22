import { useCallback, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
} from '@xyflow/react';
import useQueryStore from '../../store/queryStore';
import TableNode from '../Nodes/TableNode';
import JoinEdge from '../Edges/JoinEdge';

const nodeTypes = { tableNode: TableNode };
const edgeTypes = { joinEdge: JoinEdge };

const Canvas = () => {
  const reactFlowWrapper = useRef(null);
  const nodes = useQueryStore((s) => s.nodes);
  const edges = useQueryStore((s) => s.edges);
  const onNodesChange = useQueryStore((s) => s.onNodesChange);
  const onEdgesChange = useQueryStore((s) => s.onEdgesChange);
  const onConnect = useQueryStore((s) => s.onConnect);
  const addTableToCanvas = useQueryStore((s) => s.addTableToCanvas);

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const data = event.dataTransfer.getData('application/reactflow');
      if (!data) return;

      const table = JSON.parse(data);

      // Get drop position relative to the React Flow pane
      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const position = {
        x: event.clientX - reactFlowBounds.left - 120,
        y: event.clientY - reactFlowBounds.top - 20,
      };

      addTableToCanvas(table, position);
    },
    [addTableToCanvas]
  );

  return (
    <div ref={reactFlowWrapper} className="flex-1 h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDragOver={onDragOver}
        onDrop={onDrop}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView={false}
        snapToGrid
        snapGrid={[16, 16]}
        defaultEdgeOptions={{
          type: 'joinEdge',
          animated: true,
          style: { stroke: '#3B82F6', strokeWidth: 2 },
        }}
        proOptions={{ hideAttribution: true }}
        className="bg-midnight"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="rgba(148, 163, 184, 0.08)"
        />
        <Controls
          showInteractive={false}
          position="bottom-left"
        />
        <MiniMap
          nodeColor={(node) => node.data?.color || '#3B82F6'}
          maskColor="rgba(11, 17, 33, 0.8)"
          position="bottom-left"
          style={{ marginBottom: 50 }}
          pannable
          zoomable
        />
      </ReactFlow>

      {/* Empty state */}
      {nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="text-6xl mb-4 opacity-20">🗄️</div>
            <p className="text-text-muted text-sm">
              Drag tables from the sidebar to start building
            </p>
            <p className="text-text-muted/50 text-xs mt-1">
              Connect columns between tables to create JOINs
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Canvas;
