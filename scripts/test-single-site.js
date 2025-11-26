#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const config = require('../config.js');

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

async function testSingleSite(url) {
  console.log(`🔍 Testando site individual: ${url}`);
  
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await page.goto(url, { waitUntil: 'networkidle' });
    
    const axeBuilder = new AxeBuilder({ page });
    const results = await axeBuilder.analyze();
    
    const { classification, failing } = classifyByWcag(results.violations);
    
    // Create individual report
    const report = {
      url,
      timestamp: new Date().toISOString(),
      classification,
      violationsCount: results.violations.length,
      failingCriteria: failing,
      violations: results.violations.map(v => ({
        id: v.id,
        help: v.help,
        impact: v.impact,
        tags: v.tags,
        nodeCount: v.nodes.length
      }))
    };
    
    // Save to individual reports directory
    const individualDir = path.resolve(process.cwd(), config.REPORTS.INDIVIDUAL_DIR);
    if (!fs.existsSync(individualDir)) {
      fs.mkdirSync(individualDir, { recursive: true });
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const domain = new URL(url).hostname.replace(/\./g, '_');
    const filename = `${domain}_${timestamp}.json`;
    const reportPath = path.join(individualDir, filename);
    
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    // Console output
    console.log(`✓ Classificação WCAG: ${classification}`);
    console.log(`✓ Violações encontradas: ${results.violations.length}`);
    if (failing.length > 0) {
      console.log(`✓ Critérios falhando: ${failing.join(', ')}`);
    }
    console.log(`📄 Relatório salvo em: ${reportPath}`);
    
  } catch (error) {
    console.error(`❌ Erro ao testar ${url}:`, error.message);
  } finally {
    await browser.close();
  }
}

// CLI
const argv = process.argv.slice(2);
const url = argv[0] || config.TARGET_SITE;

(async () => {
  try {
    await testSingleSite(url);
  } catch (e) {
    console.error('Fatal', e);
    process.exit(1);
  }
})();