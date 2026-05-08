const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.resolve(__dirname, 'component-smoke-test.config.json');
const DOTS_PER_LINE = 70;
const TIMEOUT_MS = 30000;
const MAX_ERROR_BODY = 2000;

function loadConfig() {
  if (!fs.existsSync(CONFIG_PATH)) {
    console.error('Configuration not found. Run "npm run smoke-test:configure -- <baseUrl>" first.');
    process.exit(1);
  }

  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));

  if (!config.baseUrl || !Array.isArray(config.paths) || config.paths.length === 0) {
    console.error('Invalid configuration. Run "npm run smoke-test:configure" to reconfigure.');
    process.exit(1);
  }

  return config;
}

async function main() {
  const config = loadConfig();
  const { baseUrl, paths } = config;

  console.log(`\n${'='.repeat(60)}`);
  console.log('  Component Smoke Test');
  console.log(`  Base URL: ${baseUrl}`);
  console.log(`  Pages:    ${paths.length}`);
  console.log(`${'='.repeat(60)}\n`);

  let dotCount = 0;

  for (const pagePath of paths) {
    const url = `${baseUrl.replace(/\/+$/, '')}${pagePath}`;

    let response;
    try {
      response = await fetch(url, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (err) {
      process.stdout.write('\n');
      console.error(`\n✗ Connection failed: ${url}`);
      console.error(`  Error: ${err.message}`);
      process.exit(1);
    }

    if (response.status >= 500) {
      process.stdout.write('\n');
      let body = '';
      try {
        body = await response.text();
        if (body.length > MAX_ERROR_BODY) {
          body = body.substring(0, MAX_ERROR_BODY) + '... (truncated)';
        }
      } catch {
        body = '(unable to read response body)';
      }
      console.error(`\n✗ HTTP ${response.status}: ${url}`);
      if (body) {
        console.error(`  Response body:\n${body}`);
      }
      process.exit(1);
    }

    process.stdout.write('.');
    dotCount++;
    if (dotCount % DOTS_PER_LINE === 0) {
      process.stdout.write('\n');
    }
  }

  if (dotCount % DOTS_PER_LINE !== 0) {
    process.stdout.write('\n');
  }

  console.log(`\n✓ OK: All ${paths.length} pages returned successful responses.\n`);
}

main();
