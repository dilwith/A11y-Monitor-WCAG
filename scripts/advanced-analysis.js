#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const config = require('../config.js');

// Mapeamento detalhado de critérios WCAG para descrições em português
const WCAG_CRITERIA = {
  '1.1.1': { level: 'A', name: 'Conteúdo Não-textual', description: 'Imagens e elementos visuais devem ter alternativas textuais' },
  '1.3.1': { level: 'A', name: 'Informações e Relações', description: 'Estrutura e relacionamentos devem ser programaticamente determinados' },
  '1.4.1': { level: 'A', name: 'Uso de Cor', description: 'A cor não deve ser o único meio de transmitir informação' },
  '1.4.3': { level: 'AA', name: 'Contraste (Mínimo)', description: 'Texto deve ter contraste suficiente com o fundo' },
  '1.4.6': { level: 'AAA', name: 'Contraste (Melhorado)', description: 'Contraste melhorado para texto' },
  '2.1.1': { level: 'A', name: 'Teclado', description: 'Funcionalidade disponível via teclado' },
  '2.4.4': { level: 'A', name: 'Propósito do Link', description: 'Links devem ter propósito claro' },
  '2.4.6': { level: 'AA', name: 'Cabeçalhos e Rótulos', description: 'Cabeçalhos e rótulos descrevem tópico ou propósito' },
  '3.1.1': { level: 'A', name: 'Idioma da Página', description: 'Idioma padrão da página deve ser especificado' },
  '3.2.2': { level: 'A', name: 'Na Entrada', description: 'Mudança de contexto não deve ocorrer automaticamente' },
  '4.1.1': { level: 'A', name: 'Análise', description: 'Código deve ter sintaxe válida' },
  '4.1.2': { level: 'A', name: 'Nome, Função, Valor', description: 'Elementos devem ter nome, função e valor adequados' }
};

function tagsToWcagDetails(tags = []) {
  const levels = new Set();
  const criteria = [];
  
  for (const t0 of tags) {
    const t = String(t0).toLowerCase();
    
    // Detectar níveis WCAG
    if (t.includes('wcag2aaa') || t.includes('wcag21aaa')) levels.add('AAA');
    if (t.includes('wcag2aa') || t.includes('wcag21aa') || t.includes('wcag22aa')) levels.add('AA');
    if (t.includes('wcag2a') || t.includes('wcag21a') || t.includes('wcag22a')) levels.add('A');
    
    // Extrair critérios específicos
    const m = t.match(/^wcag(\d)(\d)(\d)$/);
    if (m) {
      const criterion = `${m[1]}.${m[2]}.${m[3]}`;
      criteria.push(criterion);
    }
    
    const m2 = t.match(/^wcag(\d{3})$/);
    if (m2) {
      const nums = m2[1];
      const criterion = `${nums[0]}.${nums[1]}.${nums[2]}`;
      criteria.push(criterion);
    }
  }
  
  return { 
    levels: Array.from(levels), 
    criteria: [...new Set(criteria)]
  };
}

function analyzeViolationsByCategory(violations = []) {
  const categories = {
    'A': { violations: [], elements: 0, criteria: new Set() },
    'AA': { violations: [], elements: 0, criteria: new Set() },
    'AAA': { violations: [], elements: 0, criteria: new Set() }
  };
  
  const detailedAnalysis = {};
  
  for (const violation of violations) {
    const { levels, criteria } = tagsToWcagDetails(violation.tags || []);
    const elementCount = violation.nodes ? violation.nodes.length : 0;
    
    // Análise detalhada por violação
    detailedAnalysis[violation.id] = {
      ruleId: violation.id,
      description: violation.help,
      impact: violation.impact,
      elementCount,
      wcagCriteria: criteria,
      wcagLevels: levels,
      elements: violation.nodes ? violation.nodes.map(node => ({
        html: node.html,
        target: node.target,
        failureSummary: node.failureSummary
      })) : []
    };
    
    // Categorizar por nível WCAG
    for (const level of levels) {
      if (categories[level]) {
        categories[level].violations.push(violation.id);
        categories[level].elements += elementCount;
        for (const criterion of criteria) {
          categories[level].criteria.add(criterion);
        }
      }
    }
  }
  
  // Converter Sets para Arrays
  for (const level of Object.keys(categories)) {
    categories[level].criteria = Array.from(categories[level].criteria);
  }
  
  return { categories, detailedAnalysis };
}

function generateDetailedReport(url, violations) {
  const { categories, detailedAnalysis } = analyzeViolationsByCategory(violations);
  
  console.log(`\n📊 === RELATÓRIO DETALHADO PARA ${url} ===`);
  console.log(`📅 Análise realizada em: ${new Date().toLocaleString('pt-BR')}`);
  console.log(`🔢 Total de violações encontradas: ${violations.length}`);
  
  // Estatísticas por nível WCAG
  console.log('\n🏷️  DISTRIBUIÇÃO POR NÍVEL WCAG:');
  console.log('┌─────────┬──────────────┬──────────────┬─────────────────┐');
  console.log('│ Nível   │ Violações    │ Elementos    │ Critérios       │');
  console.log('├─────────┼──────────────┼──────────────┼─────────────────┤');
  
  for (const [level, data] of Object.entries(categories)) {
    if (data.violations.length > 0) {
      console.log(`│ ${level.padEnd(7)} │ ${String(data.violations.length).padEnd(12)} │ ${String(data.elements).padEnd(12)} │ ${data.criteria.join(', ').padEnd(15)} │`);
    }
  }
  console.log('└─────────┴──────────────┴──────────────┴─────────────────┘');
  
  // Detalhamento por critério WCAG
  console.log('\n📋 ANÁLISE POR CRITÉRIO WCAG:');
  const criteriaAnalysis = {};
  
  for (const [ruleId, analysis] of Object.entries(detailedAnalysis)) {
    for (const criterion of analysis.wcagCriteria) {
      if (!criteriaAnalysis[criterion]) {
        criteriaAnalysis[criterion] = {
          info: WCAG_CRITERIA[criterion] || { level: '?', name: 'Desconhecido', description: 'Critério não mapeado' },
          violations: [],
          totalElements: 0
        };
      }
      criteriaAnalysis[criterion].violations.push(ruleId);
      criteriaAnalysis[criterion].totalElements += analysis.elementCount;
    }
  }
  
  for (const [criterion, data] of Object.entries(criteriaAnalysis)) {
    const info = data.info;
    console.log(`\n🎯 ${criterion} - ${info.name} (Nível ${info.level})`);
    console.log(`   📝 ${info.description}`);
    console.log(`   🔢 ${data.violations.length} tipo(s) de violação, ${data.totalElements} elemento(s) afetado(s)`);
    console.log(`   🚨 Violações: ${data.violations.join(', ')}`);
  }
  
  // Lista detalhada de elementos com problemas
  console.log('\n🔍 ELEMENTOS COM PROBLEMAS POR CATEGORIA:');
  
  for (const [ruleId, analysis] of Object.entries(detailedAnalysis)) {
    console.log(`\n📌 ${ruleId} - ${analysis.description}`);
    console.log(`   💥 Impacto: ${analysis.impact}`);
    console.log(`   🎯 Critérios WCAG: ${analysis.wcagCriteria.join(', ')}`);
    console.log(`   📊 ${analysis.elementCount} elemento(s) afetado(s):`);
    
    analysis.elements.slice(0, 3).forEach((element, index) => {
      console.log(`   ${index + 1}. Seletor: ${element.target?.join ? element.target.join(', ') : element.target}`);
      if (element.html) {
        const htmlPreview = element.html.length > 100 ? 
          element.html.substring(0, 100) + '...' : element.html;
        console.log(`      HTML: ${htmlPreview}`);
      }
    });
    
    if (analysis.elements.length > 3) {
      console.log(`   ... e mais ${analysis.elements.length - 3} elemento(s)`);
    }
  }
  
  return { categories, detailedAnalysis, criteriaAnalysis };
}

async function advancedSiteAnalysis(url) {
  console.log(`🔍 Iniciando análise avançada de: ${url}`);
  
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    
    const axeBuilder = new AxeBuilder({ page });
    const results = await axeBuilder.analyze();
    
    const analysis = generateDetailedReport(url, results.violations);
    
    // Salvar relatório detalhado
    const individualDir = path.resolve(process.cwd(), config.REPORTS.INDIVIDUAL_DIR);
    if (!fs.existsSync(individualDir)) {
      fs.mkdirSync(individualDir, { recursive: true });
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const domain = new URL(url).hostname.replace(/\./g, '_');
    const filename = `detailed_${domain}_${timestamp}.json`;
    const reportPath = path.join(individualDir, filename);
    
    const fullReport = {
      url,
      timestamp: new Date().toISOString(),
      summary: {
        totalViolations: results.violations.length,
        totalElements: results.violations.reduce((sum, v) => sum + (v.nodes?.length || 0), 0)
      },
      categories: analysis.categories,
      criteriaAnalysis: analysis.criteriaAnalysis,
      detailedViolations: analysis.detailedAnalysis,
      rawResults: results
    };
    
    fs.writeFileSync(reportPath, JSON.stringify(fullReport, null, 2));
    console.log(`\n💾 Relatório detalhado salvo em: ${reportPath}`);
    
  } catch (error) {
    console.error(`❌ Erro ao analisar ${url}:`, error.message);
  } finally {
    await browser.close();
  }
}

// CLI
const argv = process.argv.slice(2);
const url = argv[0] || config.TARGET_SITE;

(async () => {
  try {
    await advancedSiteAnalysis(url);
  } catch (e) {
    console.error('Fatal', e);
    process.exit(1);
  }
})();