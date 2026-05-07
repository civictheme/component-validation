#!/usr/bin/env node
/**
 * Check a sub-theme's SDC component overrides against an upstream API diff,
 * cross-referenced with the current upstream civictheme components directory.
 *
 * Usage:
 *   node check-subtheme-overrides.js [--update] \
 *     <sub-theme-path> <civictheme-components-dir> <api-diff.yml>
 *
 * Example:
 *   node check-subtheme-overrides.js \
 *     ../my-subtheme \
 *     ./.cache/uikit/packages/sdc/components \
 *     ./reports/component-api-diff-v1.12.3-v1.13.0.yml
 *
 * The script walks the sub-theme directory for `*.component.yml` files with a
 * `replaces:` key in the form `civictheme:<component-id>` (overrides of any
 * other provider are skipped). For each matching override, it cross-checks the
 * override's props/slots against the upstream diff and reports drift:
 *
 *   - props added upstream but missing from the override
 *   - props removed upstream but still present in the override
 *   - props whose upstream type changed and the override's type no longer matches
 *   - slots added upstream but missing from the override
 *   - slots removed upstream but still present in the override
 *
 * The civictheme components directory (e.g. produced by the diff script's
 * local clone, at `packages/sdc/components`) is required so the tool can read
 * the current upstream definition for each component. This lets `--update`
 * mode insert added props/slots with their full upstream metadata (title,
 * description, default, enum, etc.) instead of leaving them for manual review.
 *
 * With `--update` the script rewrites the override yml in place to:
 *   - delete props upstream removed
 *   - delete slots upstream removed
 *   - update prop types to match upstream
 *   - insert props/slots added upstream, copying their definitions verbatim
 *     from the civictheme components directory
 *
 * Anything that cannot be resolved automatically (e.g. upstream component not
 * found in the components directory, or override yml missing the structural
 * blocks needed for an insertion) is reported as requiring manual review.
 */

import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const REPLACES_PREFIX = 'civictheme:';

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

function loadYaml(filePath) {
  return yaml.load(fs.readFileSync(filePath, 'utf8')) || {};
}

function findComponentYamls(rootDir) {
  const results = [];
  const stack = [rootDir];
  while (stack.length) {
    const dir = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else if (entry.isFile() && entry.name.endsWith('.component.yml')) results.push(full);
    }
  }
  return results;
}

function normaliseType(type) {
  if (type === undefined || type === null) return 'unspecified';
  if (Array.isArray(type)) return [...type].map(String).sort().join('|');
  return String(type);
}

function parseReplaces(value) {
  if (typeof value !== 'string') return null;
  if (!value.startsWith(REPLACES_PREFIX)) return null;
  const id = value.slice(REPLACES_PREFIX.length).trim();
  return id || null;
}

function indexDiffByComponent(diff) {
  const map = new Map();
  for (const entry of diff.components || []) {
    map.set(entry.component, entry);
  }
  return map;
}

function findUpstreamComponentPath(componentsDir, diffEntry) {
  if (diffEntry.category && diffEntry.component) {
    const candidate = path.join(
      componentsDir,
      diffEntry.category,
      diffEntry.component,
      `${diffEntry.component}.component.yml`,
    );
    if (fs.existsSync(candidate)) return candidate;
  }
  if (diffEntry.path) {
    const stripped = diffEntry.path.replace(/^packages\/sdc\/components\//, '');
    const fallback = path.join(componentsDir, stripped);
    if (fs.existsSync(fallback)) return fallback;
  }
  return null;
}

function loadUpstreamComponent(componentsDir, diffEntry) {
  const filePath = findUpstreamComponentPath(componentsDir, diffEntry);
  if (!filePath) return null;
  try {
    const doc = loadYaml(filePath);
    return {
      filePath,
      props: (doc.props && doc.props.properties) || {},
      slots: doc.slots || {},
    };
  } catch {
    return null;
  }
}

function checkOverride(override, diffEntry) {
  const overrideProps = (override.props && override.props.properties) || {};
  const overrideSlots = override.slots || {};

  const overridePropNames = new Set(Object.keys(overrideProps));
  const overrideSlotNames = new Set(Object.keys(overrideSlots));

  const missingAddedProps = (diffEntry.props_added || [])
    .filter((p) => !overridePropNames.has(p.name));

  const stalePropsRemoved = (diffEntry.props_removed || [])
    .filter((p) => overridePropNames.has(p.name));

  const typeDrift = [];
  for (const change of diffEntry.props_changed || []) {
    if (!change.type) continue;
    if (!overridePropNames.has(change.name)) continue;
    const overrideType = normaliseType(overrideProps[change.name].type);
    if (overrideType !== change.type.to) {
      typeDrift.push({
        name: change.name,
        upstream_was: change.type.from,
        upstream_now: change.type.to,
        override_has: overrideType,
      });
    }
  }

  const missingAddedSlots = (diffEntry.slots_added || [])
    .filter((s) => !overrideSlotNames.has(s.name));

  const staleSlotsRemoved = (diffEntry.slots_removed || [])
    .filter((s) => overrideSlotNames.has(s.name));

  const issueCount =
    missingAddedProps.length +
    stalePropsRemoved.length +
    typeDrift.length +
    missingAddedSlots.length +
    staleSlotsRemoved.length;

  return {
    missingAddedProps,
    stalePropsRemoved,
    typeDrift,
    missingAddedSlots,
    staleSlotsRemoved,
    issueCount,
  };
}

// ----------------------------- update-mode helpers -----------------------------

function getIndent(line) {
  const m = line.match(/^( *)/);
  return m ? m[1].length : 0;
}

const isBlank = (line) => /^\s*$/.test(line);

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findKeyAtIndent(lines, fromLine, toLine, indent, key) {
  const re = new RegExp(`^ {${indent}}${escapeRegex(key)}:`);
  for (let i = fromLine; i < toLine; i++) {
    if (re.test(lines[i])) return i;
  }
  return -1;
}

function findEndOfBlockAtIndent(lines, fromLine, blockIndent) {
  for (let i = fromLine + 1; i < lines.length; i++) {
    if (isBlank(lines[i])) continue;
    if (getIndent(lines[i]) <= blockIndent) return i;
  }
  return lines.length;
}

function findFirstChildIndent(lines, blockStart, blockEnd) {
  for (let i = blockStart + 1; i < blockEnd; i++) {
    if (isBlank(lines[i])) continue;
    return getIndent(lines[i]);
  }
  return null;
}

function findPropsPropertiesRange(lines) {
  const propsLine = lines.findIndex((l) => /^props:\s*$/.test(l));
  if (propsLine < 0) return null;
  const propsBlockEnd = findEndOfBlockAtIndent(lines, propsLine, 0);
  for (let i = propsLine + 1; i < propsBlockEnd; i++) {
    if (/^\s+properties:\s*$/.test(lines[i])) {
      const propertiesIndent = getIndent(lines[i]);
      const endLine = findEndOfBlockAtIndent(lines, i, propertiesIndent);
      const childIndent = findFirstChildIndent(lines, i, endLine);
      const fallbackChildIndent = propertiesIndent + 2;
      return {
        propertiesLine: i,
        propertiesIndent,
        childIndent,
        defaultChildIndent: childIndent ?? fallbackChildIndent,
        endLine,
      };
    }
  }
  return null;
}

function findSlotsRange(lines) {
  const slotsLine = lines.findIndex((l) => /^slots:\s*$/.test(l));
  if (slotsLine < 0) return null;
  const endLine = findEndOfBlockAtIndent(lines, slotsLine, 0);
  const childIndent = findFirstChildIndent(lines, slotsLine, endLine);
  const fallbackChildIndent = 2;
  return {
    slotsLine,
    slotsIndent: 0,
    childIndent,
    defaultChildIndent: childIndent ?? fallbackChildIndent,
    endLine,
  };
}

function findChildKeyLine(lines, blockStart, blockEnd, blockIndent, key) {
  const childIndent = findFirstChildIndent(lines, blockStart, blockEnd);
  if (childIndent === null || childIndent <= blockIndent) return -1;
  return findKeyAtIndent(lines, blockStart + 1, blockEnd, childIndent, key);
}

function renderInlineType(normalised) {
  if (!normalised || normalised === 'unspecified') return null;
  const parts = normalised.split('|');
  if (parts.length === 1) return parts[0];
  const nonNull = parts.filter((p) => p !== 'null');
  const hasNull = parts.includes('null');
  const ordered = hasNull ? [...nonNull, 'null'] : parts;
  return '[' + ordered.map((p) => (p === 'null' ? "'null'" : p)).join(', ') + ']';
}

function renderEntryYaml(name, def, indentSpaces) {
  const dump = yaml.dump({ [name]: def }, { lineWidth: 120, noRefs: true, indent: 2 });
  const prefix = ' '.repeat(indentSpaces);
  return dump
    .split('\n')
    .filter((line, idx, arr) => !(line === '' && idx === arr.length - 1))
    .map((line) => (line === '' ? '' : prefix + line));
}

function findInsertionLineAtEndOfBlock(lines, blockStart, blockEnd) {
  let i = blockEnd - 1;
  while (i > blockStart && isBlank(lines[i])) i--;
  return i + 1;
}

function applyEditsToFile(filePath, report, upstream) {
  const text = fs.readFileSync(filePath, 'utf8');
  const trailingNewline = text.endsWith('\n');
  const lines = text.split('\n');
  if (trailingNewline) lines.pop();

  const applied = [];
  const skipped = [];

  const propsRange = findPropsPropertiesRange(lines);
  const slotsRange = findSlotsRange(lines);

  const edits = [];

  for (const p of report.stalePropsRemoved) {
    if (!propsRange || propsRange.childIndent === null) {
      skipped.push(`remove prop \`${p.name}\` — could not locate properties block`);
      continue;
    }
    const start = findKeyAtIndent(
      lines,
      propsRange.propertiesLine + 1,
      propsRange.endLine,
      propsRange.childIndent,
      p.name,
    );
    if (start < 0) {
      skipped.push(`remove prop \`${p.name}\` — prop line not found`);
      continue;
    }
    const end = findEndOfBlockAtIndent(lines, start, propsRange.childIndent);
    edits.push({
      kind: 'delete',
      startLine: start,
      endLine: end,
      description: `removed prop \`${p.name}\``,
    });
  }

  for (const p of report.typeDrift) {
    if (!propsRange || propsRange.childIndent === null) {
      skipped.push(`update type for \`${p.name}\` — could not locate properties block`);
      continue;
    }
    const blockStart = findKeyAtIndent(
      lines,
      propsRange.propertiesLine + 1,
      propsRange.endLine,
      propsRange.childIndent,
      p.name,
    );
    if (blockStart < 0) {
      skipped.push(`update type for \`${p.name}\` — prop line not found`);
      continue;
    }
    const blockEnd = findEndOfBlockAtIndent(lines, blockStart, propsRange.childIndent);
    const typeLine = findChildKeyLine(lines, blockStart, blockEnd, propsRange.childIndent, 'type');
    if (typeLine < 0) {
      skipped.push(`update type for \`${p.name}\` — \`type:\` not found inside prop`);
      continue;
    }
    const newTypeStr = renderInlineType(p.upstream_now);
    if (newTypeStr === null) {
      skipped.push(`update type for \`${p.name}\` — cannot render new type \`${p.upstream_now}\``);
      continue;
    }
    const indentStr = ' '.repeat(getIndent(lines[typeLine]));
    const valueAfterColon = lines[typeLine].replace(/^[^:]*:/, '').trim();
    let replaceEnd;
    if (
      valueAfterColon === '' ||
      valueAfterColon === '|' ||
      valueAfterColon === '>' ||
      valueAfterColon === '|-' ||
      valueAfterColon === '>-'
    ) {
      replaceEnd = findEndOfBlockAtIndent(lines, typeLine, getIndent(lines[typeLine]));
    } else {
      replaceEnd = typeLine + 1;
    }
    edits.push({
      kind: 'replace',
      startLine: typeLine,
      endLine: replaceEnd,
      replacement: [`${indentStr}type: ${newTypeStr}`],
      description: `updated type of \`${p.name}\` to \`${p.upstream_now}\``,
    });
  }

  for (const s of report.staleSlotsRemoved) {
    if (!slotsRange || slotsRange.childIndent === null) {
      skipped.push(`remove slot \`${s.name}\` — could not locate slots block`);
      continue;
    }
    const start = findKeyAtIndent(
      lines,
      slotsRange.slotsLine + 1,
      slotsRange.endLine,
      slotsRange.childIndent,
      s.name,
    );
    if (start < 0) {
      skipped.push(`remove slot \`${s.name}\` — slot line not found`);
      continue;
    }
    const end = findEndOfBlockAtIndent(lines, start, slotsRange.childIndent);
    edits.push({
      kind: 'delete',
      startLine: start,
      endLine: end,
      description: `removed slot \`${s.name}\``,
    });
  }

  for (const p of report.missingAddedProps) {
    if (!upstream) {
      skipped.push(`add prop \`${p.name}\` — upstream component not found in components dir`);
      continue;
    }
    const upstreamDef = upstream.props[p.name];
    if (upstreamDef === undefined) {
      skipped.push(`add prop \`${p.name}\` — not present in upstream component (${upstream.filePath})`);
      continue;
    }
    if (!propsRange) {
      skipped.push(`add prop \`${p.name}\` — override has no \`props.properties\` block`);
      continue;
    }
    const indent = propsRange.defaultChildIndent;
    const insertionLine = findInsertionLineAtEndOfBlock(
      lines,
      propsRange.propertiesLine,
      propsRange.endLine,
    );
    const replacement = renderEntryYaml(p.name, upstreamDef, indent);
    edits.push({
      kind: 'insert',
      startLine: insertionLine,
      replacement,
      description: `added prop \`${p.name}\` from upstream`,
    });
  }

  for (const s of report.missingAddedSlots) {
    if (!upstream) {
      skipped.push(`add slot \`${s.name}\` — upstream component not found in components dir`);
      continue;
    }
    const upstreamDef = upstream.slots[s.name];
    if (upstreamDef === undefined) {
      skipped.push(`add slot \`${s.name}\` — not present in upstream component (${upstream.filePath})`);
      continue;
    }
    if (!slotsRange) {
      skipped.push(`add slot \`${s.name}\` — override has no \`slots:\` block`);
      continue;
    }
    const indent = slotsRange.defaultChildIndent;
    const insertionLine = findInsertionLineAtEndOfBlock(
      lines,
      slotsRange.slotsLine,
      slotsRange.endLine,
    );
    const replacement = renderEntryYaml(s.name, upstreamDef, indent);
    edits.push({
      kind: 'insert',
      startLine: insertionLine,
      replacement,
      description: `added slot \`${s.name}\` from upstream`,
    });
  }

  edits.sort((a, b) => b.startLine - a.startLine);
  for (const e of edits) {
    if (e.kind === 'delete') {
      lines.splice(e.startLine, e.endLine - e.startLine);
    } else if (e.kind === 'replace') {
      lines.splice(e.startLine, e.endLine - e.startLine, ...e.replacement);
    } else if (e.kind === 'insert') {
      lines.splice(e.startLine, 0, ...e.replacement);
    }
    applied.push(e.description);
  }

  if (applied.length > 0) {
    let out = lines.join('\n');
    if (trailingNewline) out += '\n';
    fs.writeFileSync(filePath, out);
  }

  return { applied, skipped };
}

// ----------------------------- reporting -----------------------------

function printCheckReport(results, diff, subThemePath, componentsDir) {
  console.log(`Sub-theme:           ${subThemePath}`);
  console.log(`CivicTheme components: ${componentsDir}`);
  console.log(`Diff:                ${diff.from} → ${diff.to}`);
  console.log('');

  if (results.length === 0) {
    console.log('No civictheme: overrides found in the sub-theme.');
    return;
  }

  const affected = results.filter((r) => r.report.issueCount > 0);
  const clean = results.filter((r) => r.report.issueCount === 0 && r.matched);
  const unmatched = results.filter((r) => !r.matched);
  const upstreamMissing = results.filter((r) => r.matched && !r.upstream);

  console.log(`Overrides scanned:        ${results.length}`);
  console.log(`Overrides needing change: ${affected.length}`);
  console.log(`Overrides up to date:     ${clean.length}`);
  if (unmatched.length) {
    console.log(`Overrides not in diff:    ${unmatched.length} (no upstream API change)`);
  }
  if (upstreamMissing.length) {
    console.log(`Upstream component missing in components dir: ${upstreamMissing.length}`);
  }
  console.log('');

  if (affected.length === 0) {
    console.log('All civictheme: overrides are aligned with the upstream API changes.');
    return;
  }

  for (const item of affected) {
    const r = item.report;
    console.log(`✗ ${item.componentId}  (${item.filePath})`);
    console.log(`  replaces: civictheme:${item.componentId}`);
    if (!item.upstream) {
      console.log(`  ! upstream component not found in ${componentsDir}`);
    }

    if (r.missingAddedProps.length) {
      console.log('  Props added upstream but missing from override:');
      for (const p of r.missingAddedProps) {
        const def = p.default === null || p.default === undefined ? '' : ` default=${JSON.stringify(p.default)}`;
        console.log(`    + ${p.name}: ${p.type}${def}`);
      }
    }
    if (r.stalePropsRemoved.length) {
      console.log('  Props removed upstream but still in override:');
      for (const p of r.stalePropsRemoved) {
        console.log(`    - ${p.name} (was ${p.type})`);
      }
    }
    if (r.typeDrift.length) {
      console.log('  Prop type drift (upstream changed, override did not):');
      for (const p of r.typeDrift) {
        console.log(`    ~ ${p.name}: override has \`${p.override_has}\`, upstream now \`${p.upstream_now}\` (was \`${p.upstream_was}\`)`);
      }
    }
    if (r.missingAddedSlots.length) {
      console.log('  Slots added upstream but missing from override:');
      for (const s of r.missingAddedSlots) {
        console.log(`    + ${s.name}${s.title ? ` — ${s.title}` : ''}`);
      }
    }
    if (r.staleSlotsRemoved.length) {
      console.log('  Slots removed upstream but still in override:');
      for (const s of r.staleSlotsRemoved) {
        console.log(`    - ${s.name}`);
      }
    }
    console.log('');
  }
}

function printUpdateReport(updates, diff, subThemePath, componentsDir) {
  console.log(`Sub-theme:             ${subThemePath}`);
  console.log(`CivicTheme components: ${componentsDir}`);
  console.log(`Diff:                  ${diff.from} → ${diff.to}`);
  console.log('Update mode: ON (overrides will be rewritten in place)');
  console.log('');

  const filesChanged = updates.filter((u) => u.applied.length > 0);
  const filesWithSkips = updates.filter((u) => u.skipped.length > 0);
  const totalApplied = updates.reduce((n, u) => n + u.applied.length, 0);
  const totalSkipped = updates.reduce((n, u) => n + u.skipped.length, 0);

  console.log(`Files modified:        ${filesChanged.length}`);
  console.log(`Edits applied:         ${totalApplied}`);
  console.log(`Edits needing review:  ${totalSkipped}`);
  console.log('');

  for (const u of updates) {
    if (u.applied.length === 0 && u.skipped.length === 0) continue;
    const marker = u.applied.length > 0 ? '✓' : '!';
    console.log(`${marker} ${u.componentId}  (${u.filePath})`);
    if (u.applied.length) {
      console.log('  Applied:');
      for (const a of u.applied) console.log(`    - ${a}`);
    }
    if (u.skipped.length) {
      console.log('  Manual review needed:');
      for (const s of u.skipped) console.log(`    - ${s}`);
    }
    console.log('');
  }

  if (filesWithSkips.length === 0 && filesChanged.length > 0) {
    console.log('All detected drift was applied automatically.');
  }
}

// ----------------------------- main -----------------------------

function parseArgs(argv) {
  const out = { update: false, positional: [] };
  for (const a of argv.slice(2)) {
    if (a === '--update') out.update = true;
    else if (a === '--help' || a === '-h') {
      console.log('Usage: node check-subtheme-overrides.js [--update] <sub-theme-path> <civictheme-components-dir> <api-diff.yml>');
      process.exit(0);
    } else if (a.startsWith('--')) fail(`Unknown flag: ${a}`);
    else out.positional.push(a);
  }
  return out;
}

function main() {
  const { update, positional } = parseArgs(process.argv);
  const [subThemePath, componentsDir, diffPath] = positional;
  if (!subThemePath || !componentsDir || !diffPath) {
    fail('Usage: node check-subtheme-overrides.js [--update] <sub-theme-path> <civictheme-components-dir> <api-diff.yml>');
  }
  if (!fs.existsSync(subThemePath) || !fs.statSync(subThemePath).isDirectory()) {
    fail(`Sub-theme path is not a directory: ${subThemePath}`);
  }
  if (!fs.existsSync(componentsDir) || !fs.statSync(componentsDir).isDirectory()) {
    fail(`CivicTheme components directory not found: ${componentsDir}`);
  }
  if (!fs.existsSync(diffPath) || !fs.statSync(diffPath).isFile()) {
    fail(`API diff file not found: ${diffPath}`);
  }

  const diff = loadYaml(diffPath);
  if (!diff || !Array.isArray(diff.components)) {
    fail(`API diff file is not in the expected format: ${diffPath}`);
  }
  const diffByComponent = indexDiffByComponent(diff);

  const componentYamls = findComponentYamls(subThemePath);
  const results = [];

  for (const filePath of componentYamls) {
    let doc;
    try {
      doc = loadYaml(filePath);
    } catch (err) {
      console.warn(`Skipping ${filePath}: failed to parse (${err.message})`);
      continue;
    }
    const componentId = parseReplaces(doc.replaces);
    if (!componentId) continue;

    const diffEntry = diffByComponent.get(componentId);
    if (!diffEntry) {
      results.push({
        filePath,
        componentId,
        matched: false,
        upstream: null,
        report: { missingAddedProps: [], stalePropsRemoved: [], typeDrift: [], missingAddedSlots: [], staleSlotsRemoved: [], issueCount: 0 },
      });
      continue;
    }

    const upstream = loadUpstreamComponent(componentsDir, diffEntry);

    results.push({
      filePath,
      componentId,
      matched: true,
      upstream,
      report: checkOverride(doc, diffEntry),
    });
  }

  results.sort((a, b) => a.componentId.localeCompare(b.componentId));

  if (!update) {
    printCheckReport(results, diff, subThemePath, componentsDir);
    const hasIssues = results.some((r) => r.report.issueCount > 0);
    process.exit(hasIssues ? 2 : 0);
  }

  const updates = [];
  for (const item of results) {
    if (item.report.issueCount === 0) continue;
    const { applied, skipped } = applyEditsToFile(item.filePath, item.report, item.upstream);
    updates.push({
      componentId: item.componentId,
      filePath: item.filePath,
      applied,
      skipped,
    });
  }

  printUpdateReport(updates, diff, subThemePath, componentsDir);
  const hasUnresolved = updates.some((u) => u.skipped.length > 0);
  process.exit(hasUnresolved ? 2 : 0);
}

main();
