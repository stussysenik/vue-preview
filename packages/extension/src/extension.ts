import { dirname, join } from 'node:path'
import * as vscode from 'vscode'
import { detectBackend, isPreviewable } from './backend/detect'
import { componentNameFromPath } from './backend/componentName'
import { PreviewCodeLensProvider } from './codelens'
import { PreviewPanel } from './panel'
import { startViteBackend, type ViteBackendHandle } from './backend/viteBackend'

let viteHandle: ViteBackendHandle | undefined

export function activate(context: vscode.ExtensionContext): void {
  // Discoverability surface #3: inline CodeLens above every .vue component.
  context.subscriptions.push(
    vscode.languages.registerCodeLensProvider(
      { language: 'vue' },
      new PreviewCodeLensProvider(),
    ),
  )

  const open = (uri?: vscode.Uri) => openPreview(context, uri)
  // Surfaces #1/#2/#4/#5: title-bar icon, context menu, palette, keybinding all
  // route through these two commands.
  context.subscriptions.push(
    vscode.commands.registerCommand('vitrine.openPreview', open),
    vscode.commands.registerCommand('vitrine.openPreviewToSide', open),
  )
}

export async function deactivate(): Promise<void> {
  await viteHandle?.dispose()
  viteHandle = undefined
}

async function openPreview(
  context: vscode.ExtensionContext,
  uri?: vscode.Uri,
): Promise<void> {
  const target = uri ?? vscode.window.activeTextEditor?.document.uri
  if (!target || !isPreviewable(target.fsPath)) {
    // Entry points are only offered for .vue files (preview-extension spec).
    void vscode.window.showInformationMessage('Vitrine: open a .vue component to preview it.')
    return
  }

  const folder = vscode.workspace.getWorkspaceFolder(target)
  const projectRoot = folder?.uri.fsPath ?? dirname(target.fsPath)
  const backend = detectBackend(projectRoot)
  const componentName = componentNameFromPath(target.fsPath)

  let iframeUrl: string
  let onDispose = () => {}

  if (backend === 'nuxt') {
    // Point the iframe at the user's running `nuxi dev` + @vitrine/nuxt endpoint.
    const base = vscode.workspace
      .getConfiguration('vitrine')
      .get<string>('nuxtDevServerUrl', 'http://localhost:3000')
      .replace(/\/$/, '')
    iframeUrl = `${base}/__vitrine?component=${encodeURIComponent(componentName)}`
  } else if (backend === 'vue') {
    const port = vscode.workspace.getConfiguration('vitrine').get<number>('vitePort', 0)
    const webviewPath = join(context.extensionPath, 'dist', 'webview')
    try {
      if (!viteHandle) {
        viteHandle = await startViteBackend({
          projectRoot,
          webviewPath,
          componentPath: target.fsPath,
          port,
        })
        iframeUrl = viteHandle.url
      } else {
        iframeUrl = viteHandle.setComponent(target.fsPath)
      }
    } catch (err) {
      void vscode.window.showErrorMessage(
        `Vitrine: failed to start the Vite preview server — ${err instanceof Error ? err.message : String(err)}`,
      )
      return
    }
    // Lifecycle: dispose the spawned Vite when the panel closes (vue-rendering spec).
    onDispose = () => {
      void viteHandle?.dispose()
      viteHandle = undefined
    }
  } else {
    void vscode.window.showWarningMessage(
      'Vitrine: no nuxt.config or vite.config found in this workspace.',
    )
    return
  }

  PreviewPanel.createOrShow(iframeUrl, `Preview: ${componentName}`, onDispose)
}
