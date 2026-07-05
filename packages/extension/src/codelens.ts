import * as vscode from 'vscode'

/**
 * Renders a `▶ Preview` CodeLens above the component definition in every `.vue`
 * file — one of the five discoverability surfaces (preview-extension spec, D6).
 */
export class PreviewCodeLensProvider implements vscode.CodeLensProvider {
  provideCodeLenses(document: vscode.TextDocument): vscode.CodeLens[] {
    if (document.languageId !== 'vue') return []

    // Anchor above the first <script>/<template> block, else the top of file.
    const text = document.getText()
    const match = /<script\b|<template\b/.exec(text)
    const offset = match ? match.index : 0
    const position = document.positionAt(offset)
    const range = new vscode.Range(position, position)

    return [
      new vscode.CodeLens(range, {
        title: '▶ Preview',
        command: 'vitrine.openPreviewToSide',
        arguments: [document.uri],
      }),
    ]
  }
}
