import { test } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
const config = require('../config.js');

// Site to test — now uses centralized config
const SITE = config.TARGET_SITE;

/**
 * Map axe tag strings to a readable WCAG level.
 * axe uses tags like 'wcag2a', 'wcag2aa', 'wcag21aa', 'wcag2aaa', 'wcag21a', etc.
 */
function tagsToWcagLevels(tags: string[] = []): { levels: Set<string>; criteria: Set<string> } {
  const levels = new Set<string>();
  const criteria = new Set<string>();

  for (const t of tags) {
    const tag = t.toLowerCase();
    if (tag.startsWith('wcag2aaa') || tag.startsWith('wcag2aaa') || tag === 'wcag2aaa') levels.add('AAA');
    if (tag.startsWith('wcag2aaa') || tag.startsWith('wcag21aaa')) levels.add('AAA');
    if (tag.startsWith('wcag2aa') || tag.startsWith('wcag21aa') || tag.startsWith('wcag22aa')) levels.add('AA');
    if (tag.startsWith('wcag2a') || tag.startsWith('wcag21a') || tag.startsWith('wcag22a')) levels.add('A');

    // Extract specific success criterion numbers from tags like 'wcag111' or 'wcag2aa' + 'wcag143'
    const m = tag.match(/^wcag(\d)(\d)(\d)$/);
    if (m) {
      criteria.add(`${m[1]}.${m[2]}.${m[3]}`);
    }
    // also handle tags like wcag111 (already above) or wcag143 etc
    const m2 = tag.match(/^wcag(\d{3})$/);
    if (m2) {
      const nums = m2[1];
      criteria.add(`${nums[0]}.${nums[1]}.${nums[2]}`);
    }
  }

  return { levels, criteria };
}

/**
 * Decide a simple conformance classification based on violations mapped to WCAG levels.
 * Rule (simple heuristic):
 * - If any violation maps to level A -> site does NOT meet A (classification: below A)
 * - Else if violations map to AA -> site meets A but NOT AA (classification: A)
 * - Else if violations map only to AAA -> site meets AA and A but NOT AAA (classification: AA)
 * - Else no violations -> AAA
 */
function classifyByWcag(violations: any[]): { classification: string; failingCriteria: Set<string> } {
  const failingCriteria = new Set<string>();
  let hasA = false;
  let hasAA = false;
  let hasAAA = false;

  for (const v of violations) {
    const { levels, criteria } = tagsToWcagLevels(v.tags || []);
    for (const c of criteria) failingCriteria.add(c);
    if (levels.has('A')) hasA = true;
    if (levels.has('AA')) hasAA = true;
    if (levels.has('AAA')) hasAAA = true;
  }

  // classification result (what the site currently *meets* fully):
  if (hasA) {
    // There are A-level failures -> below A
    return { classification: 'Below A (does not meet Level A)', failingCriteria };
  }
  if (hasAA) {
    // No A-level failures but AA-level failures -> meets A only
    return { classification: 'A (meets Level A, fails Level AA)', failingCriteria };
  }
  if (hasAAA) {
    // only AAA failures -> meets AA (and A)
    return { classification: 'AA (meets Levels A & AA, fails Level AAA)', failingCriteria };
  }

  return { classification: 'AAA (meets A, AA and AAA — no automated violations)', failingCriteria };
}

/**
 * This test runs axe via AxeBuilder, maps violations to WCAG success criteria/levels,
 * and prints a summary showing the site's (automated) WCAG classification plus failing criteria.
 */
test('axe accessibility check on a single site (IFG) — WCAG-aligned summary', async ({ page }) => {
  await page.goto(SITE, { waitUntil: 'networkidle' });

  const results = await new AxeBuilder({ page }).analyze();

  if (!results) {
    console.log('No results from axe.');
    return;
  }

  console.log(`axe ran at ${results.timestamp} on ${results.url}`);

  const violations = results.violations || [];
  console.log(`Found ${violations.length} violations (automated checks).`);

  // Print detailed violations (id, tags, impact)
  for (const v of violations) {
    console.log(`- ${v.id}: ${v.help} (impact: ${v.impact})`);
    console.log(`  tags: ${v.tags.join(', ')}`);
    for (const node of v.nodes) {
      console.log(`    target: ${Array.isArray(node.target) ? node.target.join(' | ') : node.target}`);
    }
  }

  // Map to WCAG and classify
  const { classification, failingCriteria } = classifyByWcag(violations);

  console.log('--- WCAG summary ---');
  console.log(`Automated classification: ${classification}`);
  if (failingCriteria.size > 0) {
    console.log('Failing success criteria (automated detections):');
    for (const c of failingCriteria) console.log(` - ${c}`);
  } else {
    console.log('No WCAG success criteria could be extracted from violations.');
  }
});
