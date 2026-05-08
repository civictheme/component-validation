const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.resolve(__dirname, 'component-smoke-test.config.json');
const TIMEOUT_MS = 30000;
const MAX_SITEMAPS = 50;

function readConfig() {
  if (!fs.existsSync(CONFIG_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  } catch {
    return {};
  }
}

function writeConfig(config) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n', 'utf8');
}

async function fetchText(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${url}`);
  }
  return response.text();
}

function decodeXmlEntities(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function extractLocs(xml) {
  const locs = [];
  const re = /<loc>\s*([^<]+?)\s*<\/loc>/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    locs.push(decodeXmlEntities(m[1]));
  }
  return locs;
}

function isSitemapIndex(xml) {
  return /<sitemapindex[\s>]/i.test(xml);
}

async function collectUrls(sitemapUrl, visited = new Set()) {
  if (visited.has(sitemapUrl)) return [];
  if (visited.size >= MAX_SITEMAPS) {
    throw new Error(`Aborting: more than ${MAX_SITEMAPS} sitemaps fetched`);
  }
  visited.add(sitemapUrl);

  const xml = await fetchText(sitemapUrl);
  const locs = extractLocs(xml);

  if (isSitemapIndex(xml)) {
    const out = [];
    for (const childUrl of locs) {
      const childUrls = await collectUrls(childUrl, visited);
      out.push(...childUrls);
    }
    return out;
  }
  return locs;
}

function toRelativePath(url, baseHost) {
  try {
    const u = new URL(url);
    const suffix = u.pathname + u.search;
    if (baseHost && u.host !== baseHost) {
      return null;
    }
    return suffix || '/';
  } catch {
    return null;
  }
}

async function main() {
  const argv = process.argv.slice(2);
  const existing = readConfig();
  const baseUrl = argv[0] || existing.baseUrl;

  if (!baseUrl) {
    console.error('Usage: npm run smoke-test:configure -- <baseUrl>');
    console.error('Or set "baseUrl" in component-smoke-test.config.json first.');
    process.exit(1);
  }

  let baseHost;
  try {
    baseHost = new URL(baseUrl).host;
  } catch {
    console.error(`✗ Invalid baseUrl: ${baseUrl}`);
    process.exit(1);
  }

  const trimmed = baseUrl.replace(/\/+$/, '');
  const sitemapUrl = `${trimmed}/sitemap.xml`;

  console.log(`Fetching sitemap from: ${sitemapUrl}`);

  let urls;
  try {
    urls = await collectUrls(sitemapUrl);
  } catch (err) {
    console.error(`✗ Failed to read sitemap: ${err.message}`);
    process.exit(1);
  }

  const skipped = [];
  const relPaths = [];
  for (const u of urls) {
    const rel = toRelativePath(u, baseHost);
    if (rel === null) {
      skipped.push(u);
    } else {
      relPaths.push(rel);
    }
  }

  const paths = Array.from(new Set(relPaths)).sort();

  if (paths.length === 0) {
    console.error('✗ Sitemap returned no usable URLs.');
    process.exit(1);
  }

  const next = { ...existing, baseUrl: trimmed, paths };
  writeConfig(next);

  console.log(`✓ Wrote ${paths.length} paths to ${path.relative(process.cwd(), CONFIG_PATH)}`);
  if (skipped.length > 0) {
    console.log(`  Skipped ${skipped.length} URL(s) on a different host.`);
  }
}

main();
