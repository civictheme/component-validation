const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const CONFIG_PATH = path.resolve(__dirname, 'civictheme-tools.config.json');
const dryRun = process.argv.includes('--dry-run');

function loadConfig() {
  if (!fs.existsSync(CONFIG_PATH)) {
    console.error('Configuration not found. Run "npm run configure" from the project root first.');
    process.exit(1);
  }

  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));

  const resolve = (p) => (path.isAbsolute(p) ? p : path.resolve(__dirname, p));

  const subThemeDir = resolve(config.subThemeComponentsDir);
  const civicthemeDir = resolve(config.civicthemeComponentsDir);

  if (!fs.existsSync(subThemeDir)) {
    console.error(`Sub-theme components directory not found: ${subThemeDir}`);
    process.exit(1);
  }
  if (!fs.existsSync(civicthemeDir)) {
    console.error(`CivicTheme components directory not found: ${civicthemeDir}`);
    process.exit(1);
  }

  return { subThemeDir, civicthemeDir };
}

function findAllComponentYmls(dir) {
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findAllComponentYmls(fullPath));
    } else if (entry.name.endsWith('.component.yml')) {
      results.push(fullPath);
    }
  }
  return results;
}

function findCivicthemeComponent(componentId, civicthemeDir) {
  // componentId is like "civictheme:figure" -> find figure.component.yml
  const name = componentId.split(':')[1];
  const allCivicYmls = findAllComponentYmls(civicthemeDir);
  return allCivicYmls.find((f) => path.basename(f) === `${name}.component.yml`);
}

function normalizeType(type) {
  if (Array.isArray(type)) {
    return JSON.stringify([...type].sort());
  }
  return JSON.stringify(type);
}

function deepCompareProps(subThemeProps, civicProps, subThemeName, civicThemeName) {
  const diffs = [];
  if (!subThemeProps || !civicProps) return diffs;

  const subThemeProperties = subThemeProps.properties || {};
  const civicProperties = civicProps.properties || {};

  const allKeys = new Set([...Object.keys(subThemeProperties), ...Object.keys(civicProperties)]);

  for (const key of allKeys) {
    const subThemeProp = subThemeProperties[key];
    const civicProp = civicProperties[key];

    if (!civicProp) {
      // Exists only in sub-theme (custom addition) — not a type mismatch.
      continue;
    }

    if (!subThemeProp) {
      diffs.push({
        prop: key,
        type: 'missing_in_subtheme',
        civicType: civicProp.type,
        detail: `Property "${key}" exists in ${civicThemeName} but missing in ${subThemeName} override`,
      });
      continue;
    }

    // Compare type field.
    const subThemeType = normalizeType(subThemeProp.type);
    const civicType = normalizeType(civicProp.type);

    if (subThemeType !== civicType) {
      diffs.push({
        prop: key,
        type: 'type_mismatch',
        subThemeType: subThemeProp.type,
        civicType: civicProp.type,
        detail: `Type mismatch for "${key}": ${subThemeName} has ${subThemeType}, ${civicThemeName} has ${civicType}`,
      });
    }

    // Compare enum values if present in either.
    const subThemeEnum = JSON.stringify(subThemeProp.enum || null);
    const civicEnum = JSON.stringify(civicProp.enum || null);
    if (subThemeEnum !== civicEnum) {
      diffs.push({
        prop: key,
        type: 'enum_mismatch',
        subThemeEnum: subThemeProp.enum,
        civicEnum: civicProp.enum,
        detail: `Enum mismatch for "${key}": ${subThemeName} has ${subThemeEnum}, ${civicThemeName} has ${civicEnum}`,
      });
    }

    // Compare default values.
    const subThemeDefault = JSON.stringify(subThemeProp.default ?? null);
    const civicDefault = JSON.stringify(civicProp.default ?? null);
    if (subThemeDefault !== civicDefault) {
      diffs.push({
        prop: key,
        type: 'default_mismatch',
        subThemeDefault: subThemeProp.default,
        civicDefault: civicProp.default,
        detail: `Default mismatch for "${key}": ${subThemeName} has ${subThemeDefault}, ${civicThemeName} has ${civicDefault}`,
      });
    }

    // Compare nested items (for arrays).
    if (subThemeProp.items || civicProp.items) {
      const subThemeItems = normalizeType(subThemeProp.items?.type);
      const civicItems = normalizeType(civicProp.items?.type);
      if (subThemeItems !== civicItems) {
        diffs.push({
          prop: key,
          type: 'items_type_mismatch',
          subThemeItemsType: subThemeProp.items?.type,
          civicItemsType: civicProp.items?.type,
          detail: `Items type mismatch for "${key}": ${subThemeName} has ${subThemeItems}, ${civicThemeName} has ${civicItems}`,
        });
      }

      // Nested array items (e.g., rows -> array -> items).
      if (subThemeProp.items?.items || civicProp.items?.items) {
        const subThemeNested = normalizeType(subThemeProp.items?.items?.type);
        const civicNested = normalizeType(civicProp.items?.items?.type);
        if (subThemeNested !== civicNested) {
          diffs.push({
            prop: key,
            type: 'nested_items_type_mismatch',
            subThemeNestedType: subThemeProp.items?.items?.type,
            civicNestedType: civicProp.items?.items?.type,
            detail: `Nested items type mismatch for "${key}": ${subThemeName} has ${subThemeNested}, ${civicThemeName} has ${civicNested}`,
          });
        }
      }
    }
  }

  return diffs;
}

function applyFixes(subThemeFilePath, subThemeData, civicData, diffs) {
  const subThemeProperties = subThemeData.props.properties;
  const civicProperties = civicData.props.properties;
  let changed = false;

  for (const diff of diffs) {
    switch (diff.type) {
      case 'type_mismatch':
        subThemeProperties[diff.prop].type = civicProperties[diff.prop].type;
        changed = true;
        break;

      case 'enum_mismatch':
        if (civicProperties[diff.prop].enum) {
          subThemeProperties[diff.prop].enum = civicProperties[diff.prop].enum;
        } else {
          delete subThemeProperties[diff.prop].enum;
        }
        changed = true;
        break;

      case 'default_mismatch':
        if (civicProperties[diff.prop].default !== undefined) {
          subThemeProperties[diff.prop].default = civicProperties[diff.prop].default;
        } else {
          delete subThemeProperties[diff.prop].default;
        }
        changed = true;
        break;

      case 'items_type_mismatch':
        if (!subThemeProperties[diff.prop].items) {
          subThemeProperties[diff.prop].items = {};
        }
        subThemeProperties[diff.prop].items.type = civicProperties[diff.prop].items.type;
        changed = true;
        break;

      case 'nested_items_type_mismatch':
        if (!subThemeProperties[diff.prop].items) {
          subThemeProperties[diff.prop].items = {};
        }
        if (!subThemeProperties[diff.prop].items.items) {
          subThemeProperties[diff.prop].items.items = {};
        }
        subThemeProperties[diff.prop].items.items.type = civicProperties[diff.prop].items.items.type;
        changed = true;
        break;

      case 'missing_in_subtheme':
        subThemeProperties[diff.prop] = civicProperties[diff.prop];
        changed = true;
        break;
    }
  }

  if (changed) {
    const yamlStr = yaml.dump(subThemeData, {
      lineWidth: -1,
      noRefs: true,
      quotingType: "'",
      forceQuotes: false,
    });
    fs.writeFileSync(subThemeFilePath, yamlStr, 'utf8');
  }

  return changed;
}

function getThemeName(componentsDir) {
  // The last path segment before "components" is the theme name.
  const parts = componentsDir.replace(/\/+$/, '').split(path.sep);
  const componentsIdx = parts.lastIndexOf('components');
  if (componentsIdx > 0) {
    return parts[componentsIdx - 1];
  }
  return path.basename(path.dirname(componentsDir));
}

function main() {
  const { subThemeDir, civicthemeDir } = loadConfig();
  const subThemeName = getThemeName(subThemeDir);
  const civicThemeName = getThemeName(civicthemeDir);

  console.log(`\n${'='.repeat(60)}`);
  console.log('  CivicTheme SDC Component Props Sync');
  console.log(`  Mode: ${dryRun ? 'DRY RUN (no changes will be made)' : 'APPLY (updating sub-theme files)'}`);
  console.log(`  Sub-theme:  ${subThemeName} (${subThemeDir})`);
  console.log(`  CivicTheme: ${civicThemeName} (${civicthemeDir})`);
  console.log(`${'='.repeat(60)}\n`);

  const subThemeYmls = findAllComponentYmls(subThemeDir);
  let totalDiffs = 0;
  let componentsWithDiffs = 0;
  let componentsUpdated = 0;

  for (const subThemeFile of subThemeYmls) {
    const content = fs.readFileSync(subThemeFile, 'utf8');
    const data = yaml.load(content);

    if (!data.replaces) continue;

    const componentName = data.replaces;
    const civicFile = findCivicthemeComponent(componentName, civicthemeDir);

    if (!civicFile) {
      console.log(`⚠  ${componentName}: CivicTheme source not found, skipping.`);
      continue;
    }

    const civicContent = fs.readFileSync(civicFile, 'utf8');
    const civicData = yaml.load(civicContent);

    const diffs = deepCompareProps(data.props, civicData.props, subThemeName, civicThemeName);

    if (diffs.length === 0) {
      console.log(`✓  ${componentName}: Props in sync.`);
      continue;
    }

    componentsWithDiffs++;
    totalDiffs += diffs.length;

    const relSubThemePath = path.relative(path.resolve(__dirname, '..'), subThemeFile);
    const relCivicPath = path.relative(path.resolve(__dirname, '..'), civicFile);

    const namePad = Math.max(subThemeName.length, civicThemeName.length);
    console.log(`✗  ${componentName} (${diffs.length} difference${diffs.length > 1 ? 's' : ''})`);
    console.log(`   ${subThemeName.padEnd(namePad)}: ${relSubThemePath}`);
    console.log(`   ${civicThemeName.padEnd(namePad)}: ${relCivicPath}`);

    for (const diff of diffs) {
      console.log(`   - ${diff.detail}`);
    }

    if (!dryRun) {
      const updated = applyFixes(subThemeFile, data, civicData, diffs);
      if (updated) {
        componentsUpdated++;
        console.log(`   → Updated.`);
      }
    }

    console.log('');
  }

  console.log(`${'─'.repeat(60)}`);
  console.log(`  Summary: ${componentsWithDiffs} component(s) with ${totalDiffs} difference(s).`);
  if (!dryRun) {
    console.log(`  Updated: ${componentsUpdated} component(s).`);
  } else {
    console.log(`  Run without --dry-run to apply changes.`);
  }
  console.log('');
}

main();
