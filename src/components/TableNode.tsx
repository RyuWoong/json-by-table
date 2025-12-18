import { memo } from "react";
import { Handle, Position } from "reactflow";
import { TableNodeData } from "../types";

interface TableNodeProps {
	data: TableNodeData;
	selected?: boolean;
}

const TableNode = memo(({ data, selected }: TableNodeProps) => {
	const nodeDescription =
		data.rows.length > 0 ? `${data.rows.length}개의 항목을 포함한 ${data.label} 노드` : `빈 ${data.label} 노드`;

	return (
		<div
			role="article"
			aria-label={nodeDescription}
			aria-selected={selected}
			tabIndex={0}
			style={{
				background: "white",
				border: selected ? "2px solid #1a73e8" : "1px solid #ddd",
				borderRadius: "8px",
				minWidth: "200px",
				boxShadow: selected ? "0 4px 12px rgba(26, 115, 232, 0.3)" : "0 2px 6px rgba(0,0,0,0.1)",
				overflow: "hidden",
				outline: "none",
			}}
			onFocus={(e) => {
				e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest" });
			}}
		>
			<Handle
				type="target"
				position={Position.Left}
				style={{
					background: "#555",
					width: "8px",
					height: "8px",
				}}
				aria-label="입력 연결점"
			/>

			<div
				role="heading"
				aria-level={3}
				style={{
					background: selected ? "#1a73e8" : "#f5f5f5",
					color: selected ? "white" : "#333",
					padding: "8px 12px",
					fontWeight: "bold",
					fontSize: "14px",
					borderBottom: "1px solid #ddd",
				}}
			>
				{data.label}
			</div>

			<div style={{ padding: "0" }}>
				{data.rows.length > 0 ? (
					<table
						role="table"
						aria-label={`${data.label} 데이터 테이블`}
						style={{
							width: "100%",
							borderCollapse: "collapse",
							fontSize: "12px",
						}}
					>
						<thead style={{ display: "none" }}>
							<tr>
								<th scope="col">키</th>
								<th scope="col">값</th>
							</tr>
						</thead>
						<tbody>
							{data.rows.map((row, idx) => (
								<tr
									key={idx}
									style={{
										borderBottom: idx < data.rows.length - 1 ? "1px solid #eee" : "none",
									}}
								>
									<th
										scope="row"
										style={{
											padding: "6px 12px",
											fontWeight: "500",
											color: "#666",
											verticalAlign: "top",
											width: "40%",
											textAlign: "left",
										}}
									>
										{row.key}
									</th>
									<td
										aria-label={`${row.key}의 값: ${row.value}`}
										style={{
											padding: "6px 12px",
											color: row.type === "primitive" ? "#333" : row.type === "array" ? "#1976d2" : "#7b1fa2",
											verticalAlign: "top",
											fontFamily: row.type === "primitive" ? "monospace" : "inherit",
											fontWeight: row.type === "primitive" ? "normal" : "500",
										}}
									>
										{String(row.value)}
										{row.type === "array" && (
											<span className="sr-only"> 배열, 길이 {String(row.value).match(/\d+/)?.[0] || 0}</span>
										)}
										{row.type === "object" && <span className="sr-only"> 객체</span>}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				) : (
					<div role="status" aria-label="빈 객체" style={{ padding: "12px", color: "#999", fontSize: "12px" }}>
						Empty object
					</div>
				)}
			</div>

			<Handle
				type="source"
				position={Position.Right}
				style={{
					background: "#555",
					width: "8px",
					height: "8px",
				}}
				aria-label="출력 연결점"
			/>
		</div>
	);
});

TableNode.displayName = "TableNode";

export default TableNode;
