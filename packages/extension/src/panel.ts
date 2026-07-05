import * as vscode from 'vscode'
import type { ToolbarState } from '@vitrine/webview/node'

/**
 * The webview panel host: a backend-agnostic toolbar wrapping an `<iframe>` that
 * points at whichever rendering backend was selected. The toolbar drives the
 * preview via postMessage, identically across backends (preview-extension spec).
 */
export class PreviewPanel {
  private static current: PreviewPanel | undefined

  static createOrShow(
    iframeUrl: string,
    title: string,
    onDispose: () => void,
  ): PreviewPanel {
    const column = vscode.ViewColumn.Beside
    if (PreviewPanel.current) {
      PreviewPanel.current.panel.reveal(column)
      PreviewPanel.current.update(iframeUrl, title)
      return PreviewPanel.current
    }
    const panel = vscode.window.createWebviewPanel('vitrine.preview', title, column, {
      enableScripts: true,
      retainContextWhenHidden: true,
    })
    PreviewPanel.current = new PreviewPanel(panel, onDispose)
    PreviewPanel.current.update(iframeUrl, title)
    return PreviewPanel.current
  }

  private constructor(
    private readonly panel: vscode.WebviewPanel,
    onDispose: () => void,
  ) {
    this.panel.onDidDispose(() => {
      PreviewPanel.current = undefined
      onDispose()
    })
    // Forward harness status messages (needs-props / error) from the iframe.
    this.panel.webview.onDidReceiveMessage((msg) => this.onHarnessMessage(msg))
  }

  update(iframeUrl: string, title: string): void {
    this.panel.title = title
    this.panel.webview.html = this.render(iframeUrl)
  }

  /** Push toolbar settings into the iframe (relayed to the harness). */
  setToolbar(state: Partial<ToolbarState>): void {
    this.panel.webview.postMessage({ type: 'vitrine:toolbar', state })
  }

  private onHarnessMessage(msg: unknown): void {
    if (typeof msg !== 'object' || msg === null) return
    const m = msg as { type?: string; props?: string[]; component?: string }
    if (m.type === 'vitrine:needs-props' && m.props?.length) {
      vscode.window.setStatusBarMessage(
        `Vitrine: ${m.component} needs props — ${m.props.join(', ')}`,
        5000,
      )
    }
  }

  private render(iframeUrl: string): string {
    const cspSource = this.panel.webview.cspSource
    const nonce = getNonce()
    return /* html */ `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta http-equiv="Content-Security-Policy"
  content="default-src 'none'; style-src ${cspSource} 'unsafe-inline'; frame-src http: https:; script-src 'nonce-${nonce}';" />
<style>
  body { margin: 0; padding: 0; height: 100vh; display: flex; flex-direction: column;
    font-family: var(--vscode-font-family); color: var(--vscode-foreground); }
  .toolbar { display: flex; gap: 12px; align-items: center; padding: 6px 10px;
    border-bottom: 1px solid var(--vscode-panel-border); flex: 0 0 auto; }
  .group { display: inline-flex; gap: 4px; }
  button { background: var(--vscode-button-secondaryBackground); color: var(--vscode-button-secondaryForeground);
    border: none; padding: 3px 8px; border-radius: 4px; cursor: pointer; font-size: 12px; }
  button.active { background: var(--vscode-button-background); color: var(--vscode-button-foreground); }
  .label { opacity: 0.6; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; }
  iframe { flex: 1 1 auto; border: 0; width: 100%; background: #fff; }
</style>
</head>
<body>
  <div class="toolbar">
    <span class="label">Width</span>
    <span class="group" data-control="viewport">
      <button data-value="mobile">Mobile</button>
      <button data-value="tablet">Tablet</button>
      <button data-value="full" class="active">Full</button>
    </span>
    <span class="label">Background</span>
    <span class="group" data-control="background">
      <button data-value="light" class="active">Light</button>
      <button data-value="dark">Dark</button>
    </span>
    <span class="label">Layout</span>
    <span class="group" data-control="layout">
      <button data-value="center" class="active">Center</button>
      <button data-value="fill">Fill</button>
    </span>
  </div>
  <iframe id="frame" src="${iframeUrl}"></iframe>
  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();
    const frame = document.getElementById('frame');
    // Toolbar → harness (inside the iframe).
    for (const group of document.querySelectorAll('.group')) {
      const control = group.dataset.control;
      group.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        for (const b of group.querySelectorAll('button')) b.classList.remove('active');
        btn.classList.add('active');
        frame.contentWindow.postMessage({ type: 'vitrine:toolbar', state: { [control]: btn.dataset.value } }, '*');
      });
    }
    // Harness → host (relay needs-props/error up to the extension).
    window.addEventListener('message', (e) => {
      if (e.source === frame.contentWindow) vscode.postMessage(e.data);
    });
  </script>
</body>
</html>`
  }
}

function getNonce(): string {
  let text = ''
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  for (let i = 0; i < 32; i++) text += chars.charAt(Math.floor(Math.random() * chars.length))
  return text
}
