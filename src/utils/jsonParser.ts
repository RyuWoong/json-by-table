import { Edge } from "reactflow";
import { TableNode, TableRow, ParsedGraph } from "../types";

let nodeIdCounter = 0;
let yPositionCounter = 0;

export function parseJsonToGraph(jsonText: string): ParsedGraph {
	nodeIdCounter = 0;
	yPositionCounter = 0;

	try {
		const data = JSON.parse(jsonText);
		const nodes: TableNode[] = [];
		const edges: Edge[] = [];

		processValue(data, "root", [], nodes, edges, null);

		return { nodes, edges };
	} catch (error) {
		console.error("Failed to parse JSON:", error);
		return { nodes: [], edges: [] };
	}
}

function processValue(
	value: any,
	key: string,
	parentPath: string[],
	nodes: TableNode[],
	edges: Edge[],
	parentNodeId: string | null
): string {
	const nodeId = `node-${nodeIdCounter++}`;
	const currentPath = [...parentPath, key];
	const pathString = currentPath.join(".");
	const currentY = yPositionCounter * 180; // 노드 간 y 간격: 180px
	yPositionCounter++;

	if (Array.isArray(value)) {
		const rows: TableRow[] = [];

		// Show all array items with their index as key
		value.forEach((item, idx) => {
			if (isPrimitive(item)) {
				// Primitive value - show directly
				rows.push({
					key: `[${idx}]`,
					value: item,
					type: "primitive",
					path: `${pathString}[${idx}]`,
				});
			} else if (Array.isArray(item)) {
				// Nested array - show as Array[length]
				rows.push({
					key: `[${idx}]`,
					value: `Array[${item.length}]`,
					type: "array",
					path: `${pathString}[${idx}]`,
				});
			} else if (typeof item === "object" && item !== null) {
				// Object - show as Object
				rows.push({
					key: `[${idx}]`,
					value: "Object",
					type: "object",
					path: `${pathString}[${idx}]`,
				});
			}
		});

		nodes.push({
			id: nodeId,
			type: "tableNode",
			position: {
				x: (currentPath.length - 1) * 320, // 노드 간 x 간격: 320px
				y: currentY,
			},
			data: {
				label: key,
				rows,
				path: pathString,
				jsonPath: currentPath,
			},
		});

		if (parentNodeId) {
			edges.push({
				id: `edge-${parentNodeId}-${nodeId}`,
				source: parentNodeId,
				target: nodeId,
				type: "smoothstep",
			});
		}

		// Process non-primitive array items as child nodes
		value.forEach((item, idx) => {
			if (!isPrimitive(item)) {
				processValue(item, `[${idx}]`, currentPath, nodes, edges, nodeId);
			}
		});

		return nodeId;
	} else if (typeof value === "object" && value !== null) {
		const rows: TableRow[] = [];
		const childNodeIds: string[] = [];

		Object.entries(value).forEach(([k, v]) => {
			if (isPrimitive(v)) {
				rows.push({
					key: k,
					value: v as string | number | boolean | null,
					type: "primitive",
					path: `${pathString}.${k}`,
				});
			} else if (Array.isArray(v)) {
				rows.push({
					key: k,
					value: `Array[${v.length}]`,
					type: "array",
					path: `${pathString}.${k}`,
				});
			} else if (typeof v === "object" && v !== null) {
				rows.push({
					key: k,
					value: "Object",
					type: "object",
					path: `${pathString}.${k}`,
				});
			}
		});

		nodes.push({
			id: nodeId,
			type: "tableNode",
			position: {
				x: (currentPath.length - 1) * 320, // 노드 간 x 간격: 320px
				y: currentY,
			},
			data: {
				label: key,
				rows,
				path: pathString,
				jsonPath: currentPath,
			},
		});

		if (parentNodeId) {
			edges.push({
				id: `edge-${parentNodeId}-${nodeId}`,
				source: parentNodeId,
				target: nodeId,
				type: "smoothstep",
			});
		}

		// Process nested objects and arrays
		Object.entries(value).forEach(([k, v]) => {
			if (!isPrimitive(v)) {
				const childNodeId = processValue(v, k, currentPath, nodes, edges, nodeId);
				childNodeIds.push(childNodeId);
			}
		});

		return nodeId;
	}

	return nodeId;
}

function isPrimitive(value: any): boolean {
	return value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean";
}

export function findJsonPosition(
	jsonText: string,
	path: string[]
): { startLine: number; startColumn: number; endLine: number; endColumn: number } | null {
	try {
		// Remove 'root' from search path
		let searchPath = [...path];
		if (searchPath[0] === "root") {
			searchPath = searchPath.slice(1);
		}

		if (searchPath.length === 0) {
			return null;
		}

		// Parse JSON to navigate through the structure
		const data = JSON.parse(jsonText);
		let current: any = data;

		// Navigate to the target value
		for (const key of searchPath) {
			if (key.startsWith("[") && key.endsWith("]")) {
				const index = parseInt(key.slice(1, -1));
				current = current[index];
			} else {
				current = current[key];
			}
		}

		// Convert the value to a search string
		// const valueString = JSON.stringify(current, null, 2);
		const lines = jsonText.split("\n");

		// Build a regex pattern to find the path
		let lineIndex = 0;
		let foundLine = -1;
		let foundColumn = -1;

		// Search for each key in the path sequentially
		for (let i = 0; i < searchPath.length; i++) {
			const key = searchPath[i];
			const isArrayIndex = key.startsWith("[") && key.endsWith("]");

			if (isArrayIndex) {
				const index = parseInt(key.slice(1, -1));

				// Find the array and count elements
				let bracketCount = 0;
				let elementCount = 0;
				let inString = false;
				let foundArray = false;

				for (let li = lineIndex; li < lines.length; li++) {
					const line = lines[li];

					for (let ci = 0; ci < line.length; ci++) {
						const char = line[ci];

						if (char === '"' && (ci === 0 || line[ci - 1] !== "\\")) {
							inString = !inString;
						}

						if (!inString) {
							if (char === "[") {
								if (!foundArray) {
									foundArray = true;
									bracketCount = 1;
									lineIndex = li;
									continue;
								}
								bracketCount++;
							} else if (char === "]") {
								bracketCount--;
							} else if (char === "," && bracketCount === 1) {
								elementCount++;
							} else if (foundArray && bracketCount === 1 && elementCount === index) {
								// Find the start of this element
								const trimmed = line.slice(ci).trim();
								if (trimmed.length > 0 && trimmed[0] !== ",") {
									if (i === searchPath.length - 1) {
										foundLine = li;
										foundColumn = ci;
									} else {
										lineIndex = li;
									}
									break;
								}
							}
						}
					}

					if (foundLine >= 0 || (foundArray && lineIndex > 0)) break;
				}
			} else {
				// Search for the key in an object
				const keyPattern = `"${key}"`;

				for (let li = lineIndex; li < lines.length; li++) {
					const line = lines[li];
					const keyIndex = line.indexOf(keyPattern);

					if (keyIndex !== -1) {
						if (i === searchPath.length - 1) {
							// This is the final key - find the value after the colon
							const colonIndex = line.indexOf(":", keyIndex);
							if (colonIndex !== -1) {
								// Skip whitespace after colon
								let valueStart = colonIndex + 1;
								while (valueStart < line.length && (line[valueStart] === " " || line[valueStart] === "\t")) {
									valueStart++;
								}
								foundLine = li;
								foundColumn = valueStart;
							}
						} else {
							lineIndex = li + 1;
						}
						break;
					}
				}
			}
		}

		if (foundLine < 0 || foundColumn < 0) {
			return null;
		}

		// Find the end of the value
		const startLine = foundLine + 1;
		const startColumn = foundColumn + 1;
		let endLine = startLine;
		let endColumn = startColumn;

		// Determine value boundaries
		const firstChar = lines[foundLine][foundColumn];

		if (firstChar === "{" || firstChar === "[") {
			// Complex value - find matching closing brace/bracket
			let depth = 0;
			let inString = false;
			let found = false;

			for (let li = foundLine; li < lines.length; li++) {
				const line = lines[li];
				const start = li === foundLine ? foundColumn : 0;

				for (let ci = start; ci < line.length; ci++) {
					const char = line[ci];

					if (char === '"' && (ci === 0 || line[ci - 1] !== "\\")) {
						inString = !inString;
					}

					if (!inString) {
						if (char === "{" || char === "[") {
							depth++;
						} else if (char === "}" || char === "]") {
							depth--;
							if (depth === 0) {
								endLine = li + 1;
								endColumn = ci + 2;
								found = true;
								break;
							}
						}
					}
				}

				if (found) break;
			}
		} else if (firstChar === '"') {
			// String value
			// let inString = true;
			let found = false;

			for (let li = foundLine; li < lines.length; li++) {
				const line = lines[li];
				const start = li === foundLine ? foundColumn + 1 : 0;

				for (let ci = start; ci < line.length; ci++) {
					if (line[ci] === '"' && line[ci - 1] !== "\\") {
						endLine = li + 1;
						endColumn = ci + 2;
						found = true;
						break;
					}
				}

				if (found) break;
			}
		} else {
			// Primitive value (number, boolean, null)
			const line = lines[foundLine];
			let end = foundColumn;

			while (end < line.length && line[end] !== "," && line[end] !== "}" && line[end] !== "]" && line[end] !== "\n") {
				end++;
			}

			endLine = foundLine + 1;
			endColumn = end + 1;
		}

		return { startLine, startColumn, endLine, endColumn };
	} catch (error) {
		console.error("Failed to find JSON position:", error);
		return null;
	}
}
