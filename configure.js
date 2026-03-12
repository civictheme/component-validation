const fs = require('fs');
const path = require('path');
const readline = require('readline');

const VALIDATE_CONFIG_PATH = path.resolve(__dirname, 'validate-overridden-components', 'civictheme-tools.config.json');
const SMOKE_TEST_CONFIG_PATH = path.resolve(__dirname, 'component-smoke-test', 'component-smoke-test.config.json');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question, defaultValue) {
  return new Promise((resolve) => {
    const prompt = defaultValue ? `${question} [${defaultValue}]: ` : `${question}: `;
    rl.question(prompt, (answer) => {
      resolve(answer.trim() || defaultValue || '');
    });
  });
}

function resolvePath(inputPath) {
  if (path.isAbsolute(inputPath)) return inputPath;
  return path.resolve(__dirname, inputPath);
}

function loadExisting(configPath) {
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }
  return {};
}

async function main() {
  console.log(`\n${'='.repeat(60)}`);
  console.log('  CivicTheme Tools — Configuration');
  console.log(`${'='.repeat(60)}`);

  // --- Validate Overridden Components ---
  console.log('\n  Component Prop Validation\n');

  const validateExisting = loadExisting(VALIDATE_CONFIG_PATH);

  const subThemeInput = await ask(
    'Path to sub-theme components directory (relative or absolute)',
    validateExisting.subThemeComponentsDir || ''
  );

  const civicInput = await ask(
    'Path to CivicTheme components directory (relative or absolute)',
    validateExisting.civicthemeComponentsDir || ''
  );

  const subThemePath = resolvePath(subThemeInput);
  const civicPath = resolvePath(civicInput);

  const errors = [];
  if (!fs.existsSync(subThemePath)) {
    errors.push(`Sub-theme components directory not found: ${subThemePath}`);
  }
  if (!fs.existsSync(civicPath)) {
    errors.push(`CivicTheme components directory not found: ${civicPath}`);
  }

  if (errors.length > 0) {
    console.log('\nErrors:');
    errors.forEach((e) => console.log(`  ✗ ${e}`));
    console.log('\nConfiguration not saved. Please check the paths and try again.');
    rl.close();
    process.exit(1);
  }

  const validateConfig = {
    subThemeComponentsDir: subThemeInput,
    civicthemeComponentsDir: civicInput,
  };

  fs.writeFileSync(VALIDATE_CONFIG_PATH, JSON.stringify(validateConfig, null, 2) + '\n', 'utf8');

  console.log(`\n  ✓ Component prop validation configured`);
  console.log(`    Sub-theme components: ${subThemePath}`);
  console.log(`    CivicTheme components: ${civicPath}`);

  // --- Component Smoke Test ---
  console.log('\n  Component Smoke Test\n');

  const smokeExisting = loadExisting(SMOKE_TEST_CONFIG_PATH);

  const baseUrl = await ask('Base URL', smokeExisting.baseUrl || 'http://nginx:8080');

  const pathsDefault = smokeExisting.paths ? smokeExisting.paths.join(', ') : '';
  const pathsInput = await ask(
    'Paths to test (comma-separated, e.g. /homepage, /about)',
    pathsDefault
  );

  const paths = pathsInput
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  if (paths.length === 0) {
    console.log('\n  ✗ No paths provided. Smoke test configuration not saved.');
    rl.close();
    process.exit(1);
  }

  const smokeConfig = { baseUrl, paths };

  fs.writeFileSync(SMOKE_TEST_CONFIG_PATH, JSON.stringify(smokeConfig, null, 2) + '\n', 'utf8');

  console.log(`\n  ✓ Smoke test configured`);
  console.log(`    Base URL: ${baseUrl}`);
  console.log(`    Paths:    ${paths.length} path(s)`);
  paths.forEach((p) => console.log(`              ${p}`));

  // --- Done ---
  console.log(`\n${'='.repeat(60)}`);
  console.log('  ✓ All configuration saved.');
  console.log(`${'='.repeat(60)}\n`);

  rl.close();
}

main();
