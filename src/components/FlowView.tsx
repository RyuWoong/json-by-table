import { useEffect } from "react";
import ReactFlow, {
	MiniMap,
	Controls,
	Background,
	useNodesState,
	useEdgesState,
	Node,
	Edge,
	NodeTypes,
	NodeMouseHandler,
} from "reactflow";
import "reactflow/dist/style.css";
import TableNode from "./TableNode";
import { TableNodeData } from "../types";

const nodeTypes: NodeTypes = {
	tableNode: TableNode,
};

interface FlowViewProps {
	nodes: Node<TableNodeData>[];
	edges: Edge[];
	onNodeClick: NodeMouseHandler;
}

const FlowView = ({ nodes: initialNodes, edges: initialEdges, onNodeClick }: FlowViewProps) => {
	const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
	const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

	// Update nodes when props change (but only when actually different)
	useEffect(() => {
		setNodes(initialNodes);
	}, [initialNodes, setNodes]);

	useEffect(() => {
		setEdges(initialEdges);
	}, [initialEdges, setEdges]);

	return (
		<div
			style={{ width: "100%", height: "100%" }}
			role="region"
			aria-label="JSON 구조 플로우 뷰"
			aria-live="polite"
			aria-atomic="false"
		>
			<ReactFlow
				nodes={nodes}
				edges={edges}
				onNodesChange={onNodesChange}
				onEdgesChange={onEdgesChange}
				onNodeClick={onNodeClick}
				nodeTypes={nodeTypes}
				nodesDraggable={true}
				fitView
				fitViewOptions={{
					padding: 0.2,
					minZoom: 0.5,
					maxZoom: 1.5,
				}}
				minZoom={0.1}
				maxZoom={2}
				aria-label={`JSON 구조 그래프, 총 ${nodes.length}개의 노드와 ${edges.length}개의 연결이 있습니다`}
			>
				<Controls aria-label="플로우 뷰 컨트롤" />
				<MiniMap
					nodeColor={(node) => {
						return node.selected ? "#1a73e8" : "#f5f5f5";
					}}
					style={{
						background: "#f5f5f5",
					}}
					aria-label="플로우 뷰 미니맵"
				/>
				<Background gap={12} size={1} />
			</ReactFlow>
		</div>
	);
};

export default FlowView;
