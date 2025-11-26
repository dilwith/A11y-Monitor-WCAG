#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const config = require('../config.js');

// Função para limpar relatório consolidado antigo
function cleanOldConsolidatedReport() {
  const crawlerDir = path.join(__dirname, '..', config.REPORTS.CRAWLER_DIR);
  const consolidatedFile = path.join(crawlerDir, 'a11y-tree-analysis.json');
  
  if (fs.existsSync(consolidatedFile)) {
    fs.unlinkSync(consolidatedFile);
    console.log('🧹 Relatório consolidado anterior removido\n');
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

async function testAllSites() {
  // Limpar relatório consolidado anterior
  cleanOldConsolidatedReport();
  
  const crawlerDir = path.resolve(process.cwd(), config.REPORTS.CRAWLER_DIR);
  const nodesFile = path.join(crawlerDir, 'nodes.json');
  
  if (!fs.existsSync(nodesFile)) {
    console.error('❌ Arquivo nodes.json não encontrado. Execute "npm run crawl" primeiro.');
    process.exit(1);
  }

  const nodes = JSON.parse(fs.readFileSync(nodesFile, 'utf8'));
  console.log(`🔍 Analisando ${nodes.length} sites encontrados no crawl...\n`);

  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  const results = [];

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    console.log(`[${i + 1}/${nodes.length}] Testando: ${node.url}`);
    
    try {
      await page.goto(node.url, { waitUntil: 'networkidle', timeout: config.CRAWLER.TIMEOUT });
      
      // Run axe analysis
      const axeResults = await new AxeBuilder({ page }).analyze();
      const violations = axeResults.violations || [];
      const classification = classifyByWcag(violations);
      
      const siteResult = {
        url: node.url,
        depth: node.depth,
        violationsCount: violations.length,
        classification: classification.classification,
        failingCriteria: classification.failing,
        violations: violations.map(v => ({
          id: v.id,
          help: v.help,
          impact: v.impact,
          tags: v.tags,
          nodeCount: v.nodes.length
        }))
      };
      
      results.push(siteResult);
      
      // Print summary for this site
      console.log(`  ✓ Classificação WCAG: ${classification.classification}`);
      console.log(`  ✓ Violações encontradas: ${violations.length}`);
      if (classification.failing.length > 0) {
        console.log(`  ✓ Critérios falhando: ${classification.failing.join(', ')}`);
      }
      console.log('');
      
    } catch (error) {
      console.log(`  ❌ Erro ao testar: ${error.message}`);
      results.push({
        url: node.url,
        depth: node.depth,
        error: error.message,
        classification: 'Error - could not test',
        violationsCount: 0,
        failingCriteria: [],
        violations: []
      });
      console.log('');
    }
  }

  await browser.close();

  // Save comprehensive report
  const reportPath = path.join(crawlerDir, 'a11y-tree-analysis.json');
  fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));

  // Print summary
  console.log('📊 === RESUMO GERAL ===');
  console.log(`Total de sites testados: ${results.length}`);
  
  const classifications = {};
  const totalViolations = results.reduce((sum, r) => sum + r.violationsCount, 0);
  
  for (const result of results) {
    const key = result.classification;
    classifications[key] = (classifications[key] || 0) + 1;
  }
  
  console.log('\n🏷️  Distribuição por classificação WCAG:');
  for (const [classification, count] of Object.entries(classifications)) {
    console.log(`   ${classification}: ${count} sites`);
  }
  
  console.log(`\n⚠️  Total de violações encontradas: ${totalViolations}`);
  console.log(`📄 Relatório detalhado salvo em: ${reportPath}`);
  
  // Show worst sites
  const worstSites = results
    .filter(r => r.violationsCount > 0)
    .sort((a, b) => b.violationsCount - a.violationsCount)
    .slice(0, 5);
    
  if (worstSites.length > 0) {
    console.log('\n🔥 Sites com mais violações:');
    for (const site of worstSites) {
      console.log(`   ${site.violationsCount} violações - ${site.url}`);
    }
  }
}

// CLI
(async () => {
  try {
    await testAllSites();
  } catch (e) {
    console.error('Fatal error:', e);
    process.exit(1);
  }
})();