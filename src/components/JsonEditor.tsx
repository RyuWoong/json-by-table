import { useRef, useEffect, useState, useCallback } from "react";
import Editor, { Monaco } from "@monaco-editor/react";
import { findJsonPosition } from "../utils/jsonParser";
import ToastContainer from "./ToastContainer";
import { ToastData, ToastType } from "./Toast";

interface JsonEditorProps {
	value: string;
	onChange: (value: string) => void;
	highlightPath?: string[];
}

const JsonEditor = ({ value, onChange, highlightPath }: JsonEditorProps) => {
	const editorRef = useRef<any>(null);
	const monacoRef = useRef<Monaco | null>(null);
	const [toasts, setToasts] = useState<ToastData[]>([]);

	const handleEditorDidMount = (editor: any, monaco: Monaco) => {
		editorRef.current = editor;
		monacoRef.current = monaco;
	};

	const addToast = useCallback((message: string, type: ToastType = "success") => {
		const id = `toast-${Date.now()}-${Math.random()}`;
		const newToast = { id, message, type };
		console.log("Adding toast:", newToast);
		setToasts((prev) => {
			const updated = [...prev, newToast];
			console.log("Updated toasts:", updated);
			return updated;
		});
	}, []);

	const removeToast = useCallback((id: string) => {
		setToasts((prev) => prev.filter((toast) => toast.id !== id));
	}, []);

	const formatJson = () => {
		try {
			// Parse and stringify to format JSON
			const parsed = JSON.parse(value);
			const formatted = JSON.stringify(parsed, null, 2);
			onChange(formatted);
			addToast("Json이 깔끔하게 정리 되었어요!", "success");
		} catch (error) {
			console.error("Failed to format JSON:", error);
			addToast("JSON 포맷 중 오류가 발생했어요!", "error");
		}
	};

	const copyJson = async () => {
		try {
			await navigator.clipboard.writeText(value);
			addToast("클립보드에 복사 되었어요!", "success");
		} catch (error) {
			console.error("Failed to copy JSON:", error);
			addToast("복사 중 오류가 발생했어요!", "error");
		}
	};

	useEffect(() => {
		if (editorRef.current && monacoRef.current && highlightPath && highlightPath.length > 0) {
			try {
				const model = editorRef.current.getModel();
				if (!model) return;

				const content = model.getValue();

				// Use findJsonPosition to get accurate position
				const position = findJsonPosition(content, highlightPath);

				if (position) {
					const { startLine, startColumn, endLine, endColumn } = position;

					// Reveal and highlight the range
					editorRef.current.revealLineInCenter(startLine);
					editorRef.current.setSelection({
						startLineNumber: startLine,
						startColumn: startColumn,
						endLineNumber: endLine,
						endColumn: endColumn,
					});
					editorRef.current.focus();
				}
			} catch (error) {
				console.error("Failed to highlight position:", error);
			}
		}
	}, [highlightPath, value]);

	// Handle keyboard shortcuts
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			// Cmd/Ctrl + Shift + F: Format JSON
			if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "F") {
				e.preventDefault();
				formatJson();
			}
			// Cmd/Ctrl + Shift + C: Copy JSON
			if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "C") {
				e.preventDefault();
				copyJson();
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [value]);

	return (
		<div
			style={{ height: "100%", display: "flex", flexDirection: "column", position: "relative" }}
			role="region"
			aria-label="JSON 에디터"
		>
			<div
				role="toolbar"
				aria-label="JSON 에디터 도구 모음"
				style={{
					padding: "12px 16px",
					background: "#f5f5f5",
					borderBottom: "1px solid #e5e5e5",
					display: "flex",
					gap: "8px",
				}}
			>
				<button
					onClick={formatJson}
					className="apple-button"
					title="Format with Prettier"
					aria-label="JSON 포맷팅 (단축키: Cmd+Shift+F 또는 Ctrl+Shift+F)"
				>
					<span style={{ fontSize: "16px" }} aria-hidden="true">
						✨
					</span>
					<span>Format</span>
				</button>
				<button
					onClick={copyJson}
					className="apple-button"
					title="Copy JSON to clipboard"
					aria-label="JSON 클립보드에 복사 (단축키: Cmd+Shift+C 또는 Ctrl+Shift+C)"
				>
					<span style={{ fontSize: "16px" }} aria-hidden="true">
						📋
					</span>
					<span>Copy</span>
				</button>
			</div>
			<div style={{ flexGrow: 1 }} role="textbox" aria-label="JSON 편집 영역" aria-multiline="true">
				<Editor
					height="100%"
					defaultLanguage="json"
					value={value}
					onChange={(newValue) => onChange(newValue || "")}
					onMount={handleEditorDidMount}
					theme="vs-light"
					options={{
						minimap: { enabled: false },
						fontSize: 14,
						lineNumbers: "on",
						scrollBeyondLastLine: false,
						automaticLayout: true,
						tabSize: 2,
						wordWrap: "on",
						accessibilitySupport: "on",
					}}
				/>
			</div>
			<ToastContainer toasts={toasts} onRemoveToast={removeToast} />
		</div>
	);
};

export default JsonEditor;
