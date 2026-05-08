#!/usr/bin/env node
/**
 * Generate an API change report for SDC components between two civictheme/uikit
 * releases.
 *
 * Usage:
 *   node component-api-diff.js [options] <old-ref> <new-ref>
 *
 * Options:
 *   --clone-dir <path>     Path to use for the local uikit clone.
 *                          Default: ./.cache/uikit
 *   --reports-dir <path>   Where to write the report files.
 *                          Default: ./reports
 *   --repo <url>           Git URL to clone if --clone-dir is empty.
 *                          Default: git@github.com:civictheme/uikit.git
 *                          (also configurable via CIVICTHEME_UIKIT_REPO env var)
 *   --no-fetch             Skip fetching new tags/branches when the clone
 *                          already exists.
 *
 * Example:
 *   node component-api-diff.js v1.12.3 v1.13.0
 *
 * Compares every `*.component.yml` under `packages/sdc/components/` at the
 * two refs in the local uikit clone and writes:
 *   - reports/component-api-diff-<old>-<new>.md
 *   - reports/component-api-diff-<old>-<new>.yml
 *
 * Reported changes per component:
 *   - props: added, removed, type changed, enum changed, default changed
 *   - slots: added, removed
 * Components added or removed wholesale are also reported.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const COMPONENTS_DIR = 'packages/sdc/components';
const DEFAULT_REPO_URL = process.env.CIVICTHEME_UIKIT_REPO || 'git@github.com:civictheme/uikit.git';
const DEFAULT_CLONE_DIR = path.join(__dirname, '.cache', 'uikit');
const DEFAULT_REPORTS_DIR = path.join(__dirname, 'reports');

function parseArgs(argv) {
  const out = {
    cloneDir: DEFAULT_CLONE_DIR,
    reportsDir: DEFAULT_REPORTS_DIR,
    repoUrl: DEFAULT_REPO_URL,
    fetch: true,
    positional: [],
  };
  const args = argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--clone-dir') out.cloneDir = path.resolve(args[++i]);
    else if (a === '--reports-dir') out.reportsDir = path.resolve(args[++i]);
    else if (a === '--repo') out.repoUrl = args[++i];
    else if (a === '--no-fetch') out.fetch = false;
    else if (a === '--help' || a === '-h') {
      printUsage();
      process.exit(0);
    } else if (a.startsWith('--')) {
      console.error(`Unknown flag: ${a}`);
      process.exit(1);
    } else {
      out.positional.push(a);
    }
  }
  return out;
}

function printUsage() {
  console.log('Usage: node component-api-diff.js [options] <old-ref> <new-ref>');
  console.log('');
  console.log('Options:');
  console.log('  --clone-dir <path>    Path to local uikit clone (default: ./.cache/uikit)');
  console.log('  --reports-dir <path>  Output directory for reports (default: ./reports)');
  console.log('  --repo <url>          Repo URL to clone (default: civictheme/uikit)');
  console.log('  --no-fetch            Skip fetching tags on existing clones');
}

function git(cwd, ...args) {
  return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

function isGitRepo(dir) {
  try {
    execFileSync('git', ['-C', dir, 'rev-parse', '--git-dir'], { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

function ensureUikitClone({ cloneDir, repoUrl, fetch }) {
  if (!fs.existsSync(cloneDir) || !isGitRepo(cloneDir)) {
    fs.mkdirSync(path.dirname(cloneDir), { recursive: true });
    console.log(`Cloning ${repoUrl} into ${cloneDir} ...`);
    execFileSync('git', ['clone', repoUrl, cloneDir], { stdio: 'inherit' });
    return;
  }
  if (fetch) {
    console.log(`Fetching tags in ${cloneDir} ...`);
    try {
      execFileSync('git', ['-C', cloneDir, 'fetch', '--tags', '--prune', '--quiet'], { stdio: 'inherit' });
    } catch (err) {
      console.warn(`Warning: git fetch failed (${err.message}). Proceeding with existing refs.`);
    }
  }
}

function ensureRef(cwd, ref) {
  try {
    execFileSync('git', ['-C', cwd, 'rev-parse', '--verify', `${ref}^{commit}`], { stdio: 'pipe' });
  } catch {
    console.error(`Git ref not found in ${cwd}: ${ref}`);
    process.exit(1);
  }
}

function listComponentYamlsAt(cwd, ref) {
  const out = git(cwd, 'ls-tree', '-r', '--name-only', ref, '--', COMPONENTS_DIR);
  return out.split('\n').filter((p) => p.endsWith('.component.yml'));
}

function readFileAt(cwd, ref, filePath) {
  return git(cwd, 'show', `${ref}:${filePath}`);
}

function loadComponentAt(cwd, ref, filePath) {
  try {
    const raw = readFileAt(cwd, ref, filePath);
    const doc = yaml.load(raw) || {};
    return {
      name: doc.name || path.basename(filePath, '.component.yml'),
      status: doc.status || null,
      props: (doc.props && doc.props.properties) || {},
      slots: doc.slots || {},
    };
  } catch {
    return null;
  }
}

function normaliseType(type) {
  if (type === undefined || type === null) return 'unspecified';
  if (Array.isArray(type)) return [...type].map(String).sort().join('|');
  return String(type);
}

function arraysEqual(a, b) {
  if (!Array.isArray(a) && !Array.isArray(b)) return a === b;
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  if (a.length !== b.length) return false;
  const sa = [...a].map(String).sort();
  const sb = [...b].map(String).sort();
  return sa.every((v, i) => v === sb[i]);
}

function diffProps(oldProps, newProps) {
  const oldKeys = new Set(Object.keys(oldProps));
  const newKeys = new Set(Object.keys(newProps));

  const added = [];
  const removed = [];
  const changed = [];

  for (const key of newKeys) {
    if (!oldKeys.has(key)) {
      const p = newProps[key] || {};
      added.push({
        name: key,
        type: normaliseType(p.type),
        title: p.title || null,
        default: p.default === undefined ? null : p.default,
        enum: Array.isArray(p.enum) ? p.enum : null,
      });
    }
  }

  for (const key of oldKeys) {
    if (!newKeys.has(key)) {
      const p = oldProps[key] || {};
      removed.push({ name: key, type: normaliseType(p.type) });
    }
  }

  for (const key of oldKeys) {
    if (!newKeys.has(key)) continue;
    const oldProp = oldProps[key] || {};
    const newProp = newProps[key] || {};

    const oldType = normaliseType(oldProp.type);
    const newType = normaliseType(newProp.type);
    const typeChanged = oldType !== newType;

    const enumChanged = !arraysEqual(oldProp.enum, newProp.enum);

    const oldDefault = oldProp.default === undefined ? null : oldProp.default;
    const newDefault = newProp.default === undefined ? null : newProp.default;
    const defaultChanged = JSON.stringify(oldDefault) !== JSON.stringify(newDefault);

    if (typeChanged || enumChanged || defaultChanged) {
      const entry = { name: key };
      if (typeChanged) entry.type = { from: oldType, to: newType };
      if (enumChanged) {
        entry.enum = {
          from: Array.isArray(oldProp.enum) ? oldProp.enum : null,
          to: Array.isArray(newProp.enum) ? newProp.enum : null,
        };
      }
      if (defaultChanged) entry.default = { from: oldDefault, to: newDefault };
      changed.push(entry);
    }
  }

  added.sort((a, b) => a.name.localeCompare(b.name));
  removed.sort((a, b) => a.name.localeCompare(b.name));
  changed.sort((a, b) => a.name.localeCompare(b.name));

  return { added, removed, changed };
}

function diffSlots(oldSlots, newSlots) {
  const oldKeys = new Set(Object.keys(oldSlots));
  const newKeys = new Set(Object.keys(newSlots));

  const added = [];
  const removed = [];

  for (const key of newKeys) {
    if (!oldKeys.has(key)) {
      const s = newSlots[key] || {};
      added.push({ name: key, title: s.title || null });
    }
  }
  for (const key of oldKeys) {
    if (!newKeys.has(key)) {
      removed.push({ name: key });
    }
  }

  added.sort((a, b) => a.name.localeCompare(b.name));
  removed.sort((a, b) => a.name.localeCompare(b.name));

  return { added, removed };
}

function categoryFromPath(filePath) {
  const rel = filePath.slice(`${COMPONENTS_DIR}/`.length);
  const parts = rel.split('/');
  return parts[0] || 'unknown';
}

function buildReport(cwd, oldRef, newRef) {
  const oldFiles = listComponentYamlsAt(cwd, oldRef);
  const newFiles = listComponentYamlsAt(cwd, newRef);

  const allFiles = new Set([...oldFiles, ...newFiles]);
  const componentReports = [];

  for (const filePath of [...allFiles].sort()) {
    const oldComp = oldFiles.includes(filePath) ? loadComponentAt(cwd, oldRef, filePath) : null;
    const newComp = newFiles.includes(filePath) ? loadComponentAt(cwd, newRef, filePath) : null;

    const category = categoryFromPath(filePath);
    const componentName = path.basename(filePath, '.component.yml');

    if (!oldComp && newComp) {
      componentReports.push({
        category,
        component: componentName,
        path: filePath,
        title: newComp.name,
        change: 'added',
        props: { added: [], removed: [], changed: [] },
        slots: { added: [], removed: [] },
      });
      continue;
    }
    if (oldComp && !newComp) {
      componentReports.push({
        category,
        component: componentName,
        path: filePath,
        title: oldComp.name,
        change: 'removed',
        props: { added: [], removed: [], changed: [] },
        slots: { added: [], removed: [] },
      });
      continue;
    }
    if (!oldComp || !newComp) continue;

    const props = diffProps(oldComp.props, newComp.props);
    const slots = diffSlots(oldComp.slots, newComp.slots);
    const hasChanges =
      props.added.length || props.removed.length || props.changed.length ||
      slots.added.length || slots.removed.length;

    componentReports.push({
      category,
      component: componentName,
      path: filePath,
      title: newComp.name,
      change: hasChanges ? 'modified' : 'unchanged',
      props,
      slots,
    });
  }

  return {
    from: oldRef,
    to: newRef,
    generated_at: new Date().toISOString(),
    components: componentReports,
  };
}

function formatValue(v) {
  if (v === null || v === undefined) return '_(none)_';
  if (Array.isArray(v)) return v.map((x) => `\`${x}\``).join(', ');
  if (typeof v === 'object') return `\`${JSON.stringify(v)}\``;
  return `\`${v}\``;
}

function renderMarkdown(report) {
  const lines = [];
  lines.push(`# SDC component API changes: ${report.from} → ${report.to}`);
  lines.push('');
  lines.push(`Generated: ${report.generated_at}`);
  lines.push('');

  const changed = report.components.filter((c) => c.change !== 'unchanged');
  const added = changed.filter((c) => c.change === 'added');
  const removed = changed.filter((c) => c.change === 'removed');
  const modified = changed.filter((c) => c.change === 'modified');

  lines.push('## Summary');
  lines.push('');
  lines.push(`- Components added: **${added.length}**`);
  lines.push(`- Components removed: **${removed.length}**`);
  lines.push(`- Components with API changes: **${modified.length}**`);
  lines.push(`- Components unchanged: **${report.components.length - changed.length}**`);
  lines.push('');

  if (changed.length === 0) {
    lines.push('_No component API changes detected._');
    lines.push('');
    return lines.join('\n');
  }

  const byCategory = new Map();
  for (const comp of changed) {
    if (!byCategory.has(comp.category)) byCategory.set(comp.category, []);
    byCategory.get(comp.category).push(comp);
  }

  for (const category of [...byCategory.keys()].sort()) {
    lines.push(`## ${category}`);
    lines.push('');
    for (const comp of byCategory.get(category)) {
      lines.push(`### ${comp.title || comp.component} (\`${comp.component}\`)`);
      lines.push('');
      lines.push(`Path: \`${comp.path}\``);
      lines.push('');

      if (comp.change === 'added') {
        lines.push('**Component added in this release.**');
        lines.push('');
        continue;
      }
      if (comp.change === 'removed') {
        lines.push('**Component removed in this release.**');
        lines.push('');
        continue;
      }

      if (comp.props.added.length) {
        lines.push('**Props added**');
        lines.push('');
        lines.push('| Name | Type | Default | Enum |');
        lines.push('| --- | --- | --- | --- |');
        for (const p of comp.props.added) {
          lines.push(`| \`${p.name}\` | \`${p.type}\` | ${formatValue(p.default)} | ${p.enum ? formatValue(p.enum) : '—'} |`);
        }
        lines.push('');
      }

      if (comp.props.removed.length) {
        lines.push('**Props removed**');
        lines.push('');
        lines.push('| Name | Previous type |');
        lines.push('| --- | --- |');
        for (const p of comp.props.removed) {
          lines.push(`| \`${p.name}\` | \`${p.type}\` |`);
        }
        lines.push('');
      }

      if (comp.props.changed.length) {
        lines.push('**Props changed**');
        lines.push('');
        lines.push('| Name | Type | Default | Enum |');
        lines.push('| --- | --- | --- | --- |');
        for (const p of comp.props.changed) {
          const typeCell = p.type ? `\`${p.type.from}\` → \`${p.type.to}\`` : '—';
          const defaultCell = p.default
            ? `${formatValue(p.default.from)} → ${formatValue(p.default.to)}`
            : '—';
          const enumCell = p.enum
            ? `${p.enum.from ? formatValue(p.enum.from) : '_(none)_'} → ${p.enum.to ? formatValue(p.enum.to) : '_(none)_'}`
            : '—';
          lines.push(`| \`${p.name}\` | ${typeCell} | ${defaultCell} | ${enumCell} |`);
        }
        lines.push('');
      }

      if (comp.slots.added.length) {
        lines.push('**Slots added**');
        lines.push('');
        for (const s of comp.slots.added) {
          lines.push(`- \`${s.name}\`${s.title ? ` — ${s.title}` : ''}`);
        }
        lines.push('');
      }

      if (comp.slots.removed.length) {
        lines.push('**Slots removed**');
        lines.push('');
        for (const s of comp.slots.removed) {
          lines.push(`- \`${s.name}\``);
        }
        lines.push('');
      }
    }
  }

  return lines.join('\n');
}

function renderYaml(report) {
  const compact = {
    from: report.from,
    to: report.to,
    generated_at: report.generated_at,
    components: report.components
      .filter((c) => c.change !== 'unchanged')
      .map((c) => ({
        category: c.category,
        component: c.component,
        path: c.path,
        title: c.title,
        change: c.change,
        props_added: c.props.added,
        props_removed: c.props.removed,
        props_changed: c.props.changed,
        slots_added: c.slots.added,
        slots_removed: c.slots.removed,
      })),
  };
  return yaml.dump(compact, { lineWidth: 120, noRefs: true });
}

function main() {
  const opts = parseArgs(process.argv);
  const [oldRef, newRef] = opts.positional;
  if (!oldRef || !newRef) {
    printUsage();
    process.exit(1);
  }

  ensureUikitClone({ cloneDir: opts.cloneDir, repoUrl: opts.repoUrl, fetch: opts.fetch });

  ensureRef(opts.cloneDir, oldRef);
  ensureRef(opts.cloneDir, newRef);

  const report = buildReport(opts.cloneDir, oldRef, newRef);

  fs.mkdirSync(opts.reportsDir, { recursive: true });

  const safeOld = oldRef.replace(/[^A-Za-z0-9._-]/g, '_');
  const safeNew = newRef.replace(/[^A-Za-z0-9._-]/g, '_');
  const base = path.join(opts.reportsDir, `component-api-diff-${safeOld}-${safeNew}`);

  const mdPath = `${base}.md`;
  const ymlPath = `${base}.yml`;

  fs.writeFileSync(mdPath, renderMarkdown(report));
  fs.writeFileSync(ymlPath, renderYaml(report));

  const changedCount = report.components.filter((c) => c.change !== 'unchanged').length;
  console.log(`Compared ${report.components.length} components (${changedCount} with changes).`);
  console.log(`Markdown: ${mdPath}`);
  console.log(`YAML:     ${ymlPath}`);
}

main();
