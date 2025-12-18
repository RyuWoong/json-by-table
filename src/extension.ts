import * as vscode from "vscode";

export function activate(context: vscode.ExtensionContext) {
	console.log("JSON By Table extension is now active!");

	context.subscriptions.push(
		vscode.commands.registerCommand("json-by-table.start", () => {
			console.log("Command json-by-table.start executed");
			const panel = vscode.window.createWebviewPanel("jsonByTable", "JSON Table Viewer", vscode.ViewColumn.One, {
				enableScripts: true,
				retainContextWhenHidden: true, // 탭 전환 시 상태 유지
				localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, "dist")],
			});

			panel.webview.html = getWebviewContent(panel.webview, context.extensionUri);
		})
	);
}

function getWebviewContent(webview: vscode.Webview, extensionUri: vscode.Uri): string {
	const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(extensionUri, "dist", "assets", "index.js"));
	const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(extensionUri, "dist", "assets", "index.css"));

	return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline' https:; script-src ${webview.cspSource} 'unsafe-inline' 'unsafe-eval' https:; connect-src https:; worker-src blob:;">
    <link href="${styleUri}" rel="stylesheet">
    <title>JSON By Table</title>
</head>
<body>
    <div id="root"></div>
    <script type="module" src="${scriptUri}"></script>
</body>
</html>`;
}

export function deactivate() {}
