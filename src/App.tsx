import { useState, useEffect, useCallback } from "react";
import JsonEditor from "./components/JsonEditor";
import FlowView from "./components/FlowView";
import { parseJsonToGraph } from "./utils/jsonParser";
import { ParsedGraph } from "./types";
import "./App.css";

const DEFAULT_JSON = `{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "address": {
      "street": "123 Main St",
      "city": "New York",
      "zipcode": "10001"
    },
    "hobbies": ["reading", "gaming", "coding"]
  },
  "posts": [
    {
      "id": 101,
      "title": "First Post",
      "likes": 42
    },
    {
      "id": 102,
      "title": "Second Post",
      "likes": 28
    }
  ]
}`;

function App() {
	const [jsonText, setJsonText] = useState(DEFAULT_JSON);
	const [graph, setGraph] = useState<ParsedGraph>({ nodes: [], edges: [] });
	const [highlightPath, setHighlightPath] = useState<string[]>([]);
	const [leftPanelWidth, setLeftPanelWidth] = useState(50); // Percentage
	const [isResizing, setIsResizing] = useState(false);

	// Update graph when JSON changes
	useEffect(() => {
		try {
			const newGraph = parseJsonToGraph(jsonText);
			setGraph(newGraph);
		} catch (error) {
			console.error("Failed to parse JSON:", error);
		}
	}, [jsonText]);

	// Handle node click in Flow view
	const handleNodeClick = useCallback((_event: React.MouseEvent, node: any) => {
		if (node.data && node.data.jsonPath) {
			setHighlightPath(node.data.jsonPath);
		}
	}, []);

	// Handle resizer mouse down
	const handleMouseDown = useCallback(() => {
		setIsResizing(true);
	}, []);

	// Handle mouse move for resizing
	useEffect(() => {
		const handleMouseMove = (e: MouseEvent) => {
			if (!isResizing) return;

			const newWidth = (e.clientX / window.innerWidth) * 100;
			// Limit width between 20% and 80%
			if (newWidth >= 20 && newWidth <= 80) {
				setLeftPanelWidth(newWidth);
			}
		};

		const handleMouseUp = () => {
			setIsResizing(false);
		};

		if (isResizing) {
			document.addEventListener("mousemove", handleMouseMove);
			document.addEventListener("mouseup", handleMouseUp);
		}

		return () => {
			document.removeEventListener("mousemove", handleMouseMove);
			document.removeEventListener("mouseup", handleMouseUp);
		};
	}, [isResizing]);

	// Handle keyboard resizing
	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent) => {
			if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
				e.preventDefault();
				const step = 5; // 5% per arrow key press
				const newWidth =
					e.key === "ArrowLeft" ? Math.max(20, leftPanelWidth - step) : Math.min(80, leftPanelWidth + step);
				setLeftPanelWidth(newWidth);
			} else if (e.key === "Home") {
				e.preventDefault();
				setLeftPanelWidth(20);
			} else if (e.key === "End") {
				e.preventDefault();
				setLeftPanelWidth(80);
			}
		},
		[leftPanelWidth]
	);

	return (
		<div
			className="app"
			style={{ cursor: isResizing ? "col-resize" : "default" }}
			role="main"
			aria-label="JSON 테이블 뷰어"
		>
			<div
				className="panel editor-panel"
				style={{ width: `${leftPanelWidth}%` }}
				role="region"
				aria-label="JSON 에디터 패널"
			>
				<JsonEditor value={jsonText} onChange={setJsonText} highlightPath={highlightPath} />
			</div>
			<div
				className="resizer"
				onMouseDown={handleMouseDown}
				onKeyDown={handleKeyDown}
				role="separator"
				aria-label="패널 크기 조절"
				aria-orientation="vertical"
				aria-valuenow={leftPanelWidth}
				aria-valuemin={20}
				aria-valuemax={80}
				tabIndex={0}
				style={{ outline: "none" }}
			/>
			<div
				className="panel flow-panel"
				style={{ width: `${100 - leftPanelWidth}%` }}
				role="region"
				aria-label="JSON 플로우 뷰 패널"
			>
				<FlowView nodes={graph.nodes} edges={graph.edges} onNodeClick={handleNodeClick} />
			</div>
		</div>
	);
}

export default App;
