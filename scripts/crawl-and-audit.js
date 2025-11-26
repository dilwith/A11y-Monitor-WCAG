#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const config = require('../config.js');

// Função para limpar relatórios antigos
function cleanOldReports() {
  const crawlerDir = path.join(__dirname, '..', config.REPORTS.CRAWLER_DIR);
  
  console.log('🧹 Limpando relatórios de crawler antigos...');
  
  if (!fs.existsSync(crawlerDir)) {
    fs.mkdirSync(crawlerDir, { recursive: true });
    console.log('   📁 Diretório crawler/ criado');
    return;
  }
  
  const files = fs.readdirSync(crawlerDir);
  let deletedCount = 0;
  
  for (const file of files) {
    const filePath = path.join(crawlerDir, file);
    if (fs.statSync(filePath).isFile() && (file.endsWith('.json'))) {
      fs.unlinkSync(filePath);
      deletedCount++;
    }
  }
  
  console.log(`   🗑️  ${deletedCount} arquivo(s) antigo(s) removido(s) do crawler`);
}

function normalizeUrl(u) {
  try {
    return new URL(u).toString();
  } catch (e) {
    return null;
  }
}

function tagsToWcagLevels(tags = []) {
  const levels = new Set();
  const criteria = new Set();
  for (const t0 of tags) {
    const t = String(t0).toLowerCase();
    if (t.startsWith('wcag2aaa') || t.startsWith('wcag21aaa')) levels.add('AAA');
    if (t.startsWith('wcag2aa') || t.startsWith('wcag21aa') || t.startsWith('wcag22aa')) levels.add('AA');
    if (t.startsWith('wcag2a') || t.startsWith('wcag21a') || t.startsWith('wcag22a')) levels.add('A');
    const m = t.match(/^wcag(\d)(\d)(\d)$/);
    if (m) criteria.add(`${m[1]}.${m[2]}.${m[3]}`);
    const m2 = t.match(/^wcag(\d{3})$/);
    if (m2) {
      const nums = m2[1];
      criteria.add(`${nums[0]}.${nums[1]}.${nums[2]}`);
    }
  }
  return { levels: Array.from(levels), criteria: Array.from(criteria) };
}

function classifyByWcag(violations = []) {
  let hasA = false, hasAA = false, hasAAA = false;
  const failing = new Set();
  for (const v of violations) {
    const t = tagsToWcagLevels(v.tags || []);
    for (const c of t.criteria) failing.add(c);
    if (t.levels.includes('A')) hasA = true;
    if (t.levels.includes('AA')) hasAA = true;
    if (t.levels.includes('AAA')) hasAAA = true;
  }
  if (hasA) return { classification: 'Below A (does not meet Level A)', failing: Array.from(failing) };
  if (hasAA) return { classification: 'A (meets Level A, fails Level AA)', failing: Array.from(failing) };
  if (hasAAA) return { classification: 'AA (meets Levels A & AA, fails Level AAA)', failing: Array.from(failing) };
  return { classification: 'AAA (no automated violations)', failing: [] };
}

async function crawl(seedUrl, maxDepth = config.CRAWLER.MAX_DEPTH) {
  // Limpar relatórios antigos antes de começar
  cleanOldReports();
  
  const origin = new URL(seedUrl).origin;
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  const queue = [{ url: seedUrl, depth: 0, parent: null }];
  const visited = new Map();

  while (queue.length) {
    const { url, depth, parent } = queue.shift();
    if (visited.has(url)) continue;
    console.log(`[crawl] Visiting ${url} (depth ${depth})`);
    let results = null;
    let links = [];
    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: config.CRAWLER.TIMEOUT });
      // run axe
      try {
        results = await new AxeBuilder({ page }).analyze();
      } catch (e) {
        console.error('[axe] analyze error for', url, e.message || e);
      }
      // extract links using comprehensive selectors
      const foundLinks = await page.evaluate(({ origin, sameOriginOnly, includePatterns, excludePatterns }) => {
        const links = [];
        const selectors = [
          'a[href]',                    // All links
          'nav a',                      // Navigation links
          'menu a',                     // Menu links
          '.menu a',                    // Menu class links
          '.nav a',                     // Nav class links
          'footer a',                   // Footer links
          '.footer a',                  // Footer class links
          'header a',                   // Header links
          '.header a',                  // Header class links
          '[role="navigation"] a',      // ARIA navigation
          '.pagination a',              // Pagination
          '.breadcrumb a'               // Breadcrumbs
        ];
        
        const allElements = document.querySelectorAll(selectors.join(', '));
        const seen = new Set();
        
        for (const el of allElements) {
          const href = el.getAttribute('href');
          if (!href) continue;
          
          try {
            const url = new URL(href, window.location.href);
            const urlStr = url.toString().split('#')[0]; // Remove anchors
            
            if (seen.has(urlStr)) continue;
            seen.add(urlStr);
            
            // Check same origin
            if (sameOriginOnly && url.origin !== origin) continue;
            
            // Check exclude patterns
            if (excludePatterns.some(pattern => new RegExp(pattern, 'i').test(urlStr))) continue;
            
            // Check include patterns
            if (includePatterns.length > 0 && !includePatterns.some(pattern => new RegExp(pattern, 'i').test(urlStr))) continue;
            
            links.push(urlStr);
          } catch (e) {
            // Skip invalid URLs
          }
        }
        
        return links;
      }, { 
        origin, 
        sameOriginOnly: config.CRAWLER.SAME_ORIGIN_ONLY, 
        includePatterns: config.CRAWLER.INCLUDE_PATTERNS || ['.*'], 
        excludePatterns: config.CRAWLER.EXCLUDE_PATTERNS || []
      });
      
      links = foundLinks;
      console.log(`[crawl] Found ${links.length} unique links on ${url}`);
    } catch (e) {
      console.error(`[crawl] failed to open ${url}:`, e.message || e);
    }

    const node = { url, depth, parent, links, results };
    // compute small summary/classification
    try {
      const violations = (results && results.violations) || [];
      const summary = classifyByWcag(violations);
      node.summary = summary;
    } catch (e) {
      node.summary = { classification: 'error', failing: [] };
    }

    visited.set(url, node);

    if (depth < maxDepth) {
      for (const l of links) {
        if (!visited.has(l)) queue.push({ url: l, depth: depth + 1, parent: url });
      }
    }
  }

  await browser.close();

  // write reports
  const outDir = path.resolve(process.cwd(), config.REPORTS.CRAWLER_DIR);
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const nodes = Array.from(visited.values());
  fs.writeFileSync(path.join(outDir, 'nodes.json'), JSON.stringify(nodes, null, 2));

  for (const n of nodes) {
    const safe = encodeURIComponent(n.url).replace(/%/g, '_');
    const file = path.join(outDir, `${safe}.json`);
    fs.writeFileSync(file, JSON.stringify(n, null, 2));
  }

  console.log('[crawl] finished. Reports written to', outDir);
}

// CLI
const argv = process.argv.slice(2);
const seed = argv[0] || config.TARGET_SITE;
const depth = Number(argv[1] || config.CRAWLER.MAX_DEPTH);

(async () => {
  try {
    await crawl(seed, depth);
  } catch (e) {
    console.error('Fatal', e);
    process.exit(1);
  }
})();
