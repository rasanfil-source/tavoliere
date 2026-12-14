import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const root = 'prototypes/firebase-spark-pwa/public';

test('Riepilogo mantiene la stessa interlinea con e senza contatto', async ({ page }) => {
  await page.route('https://names.test/**', async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body:
      '<!doctype html><main class="summary-layout-classic"><table class="summary-matrix"><tr class="summary-matrix-row-names"><td></td></tr></table></main>' });
    if (!/^\/[\w/-]+\.m?js$/.test(path)) return route.abort();
    const source = await readFile(root + path, 'utf8');
    const expose = path === '/summary-matrix-view.js' ? '\nexport { renderNamesCell };' : '';
    return route.fulfill({ contentType: 'text/javascript', body: source + expose });
  });
  await page.goto('https://names.test/');
  for (const file of ['styles.css', 'summary-matrix-refinements.css']) {
    await page.addStyleTag({ path: root + '/' + file });
  }
  await page.evaluate(async () => {
    const { renderNamesCell } = await import('/summary-matrix-view.js');
    const names = ['Anna', 'Ospite 1', 'Marco', 'Antonio', 'Luis'].map((displayName, i) => ({
      displayName, dietTags: i === 2 ? ['D3'] : [],
      phone: i === 1 ? '' : '00000000', phoneConsent: i !== 4, whatsappEnabled: true
    }));
    document.querySelector('td').innerHTML = renderNamesCell({ names }, { compactActions: true });
  });
  for (const width of [360, 512, 646]) {
    await page.setViewportSize({ width, height: 800 });
    const tops = await page.locator('.summary-matrix-person-name').evaluateAll(
      nodes => nodes.map(node => node.getBoundingClientRect().top));
    const steps = tops.slice(1).map((top, i) => top - tops[i]);
    expect(Math.max(...steps) - Math.min(...steps), `${width}px: ${steps}`).toBeLessThan(1);
  }
  await expect(page.locator('button')).toHaveCount(3);
  await page.locator('button').first().click();
  await expect(page.locator('a[href^="tel:"]:visible')).toHaveCount(1);
  await expect(page.locator('a[href^="https://wa.me/"]:visible')).toHaveCount(1);
});
