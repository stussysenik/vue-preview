#!/usr/bin/env node
// Lightweight structural validation of the OpenSpec change, used when the
// `openspec` CLI is not installed. Mirrors `openspec validate --strict`'s
// structural checks: every spec delta must declare requirements, and every
// requirement must carry at least one scenario.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const CHANGE = 'openspec/changes/add-component-preview'
const specsDir = join(CHANGE, 'specs')

const errors = []

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (name === 'spec.md') checkSpec(p)
  }
}

function checkSpec(file) {
  const text = readFileSync(file, 'utf8')
  const reqs = [...text.matchAll(/^### Requirement:\s*(.+)$/gm)]
  if (reqs.length === 0) {
    errors.push(`${file}: no "### Requirement:" headings`)
    return
  }
  // Split into requirement sections and ensure each has a scenario.
  const sections = text.split(/^### Requirement:/gm).slice(1)
  for (const section of sections) {
    const title = section.split('\n')[0].trim()
    if (!/^#### Scenario:/m.test(section)) {
      errors.push(`${file}: requirement "${title}" has no "#### Scenario:"`)
    }
  }
}

for (const f of ['proposal.md', 'tasks.md', 'design.md']) {
  try {
    statSync(join(CHANGE, f))
  } catch {
    errors.push(`missing ${f}`)
  }
}

walk(specsDir)

if (errors.length) {
  console.error('✗ Spec validation failed:')
  for (const e of errors) console.error('  - ' + e)
  process.exit(1)
}
console.log('✓ add-component-preview is structurally valid (requirements + scenarios present)')
