import { test, expect } from '@playwright/test';

for (const viewport of [360, 646]) {
test(`Riepilogo e Cucina mantengono due diete per riga a ${viewport}px`, async ({ page }) => {
  await page.setViewportSize({ width: viewport, height: 800 });
  // Come nella PWA, anche WebKit mobile deve usare la larghezza del dispositivo.
  await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><main class="summary-layout-classic"></main>');
  expect(await page.evaluate(() => innerWidth)).toBe(viewport);
  await page.addStyleTag({ path: 'prototypes/firebase-spark-pwa/public/summary-matrix-refinements.css' });
  const failures = await page.locator('main').evaluate(main => {
    const errors = [];
    const mobile = innerWidth <= 620;
    for (const width of mobile ? [60, 68, 69, 70, 71, 72, 73, 84, 140] : [100, 140]) {
      for (const rows of [0, 1, 2, 3]) {
        for (const kitchen of ['', 'summary-matrix-kitchen-diets']) {
          main.innerHTML = `<table class="summary-matrix"><tbody>
            ${'<tr><td>Invitati</td></tr>'.repeat(rows)}
            <tr><td><ul style="width:${width}px" class="summary-matrix-diets ${kitchen}"></ul></td></tr>
            </tbody></table>`;
          const list = main.querySelector('ul');
          let original;
          for (const code of ['D1', 'D3', 'D4', 'D5']) {
            list.insertAdjacentHTML('beforeend', `<li><span class="diet-code-badge">${code}</span></li>`);
            const [a, b, c, d] = [...list.children].map(item => item.getBoundingClientRect());
            const badge = list.querySelector('.diet-code-badge').getBoundingClientRect();
            original ??= badge;
            if (Math.abs(parseFloat(getComputedStyle(list.firstElementChild).fontSize) - (mobile ? 14.4 : 17.92)) > 0.01 ||
                badge.height !== original.height ||
                (width >= 2 * original.width + 4 && badge.width !== original.width)) {
              errors.push({ width, rows, kitchen, code, size: badge.width, expected: original.width });
            }
            if (list.scrollWidth > list.clientWidth || (b && b.top !== a.top) ||
                (c && c.top < b.bottom) || (d && d.top !== c.top) ||
                (c && !d && Math.abs(c.left + c.right - a.left - b.right) > 1)) {
              errors.push({ width, rows, kitchen, code });
            }
          }
          if (width <= 84) {
            list.lastElementChild.remove();
            list.lastElementChild.remove();
            list.firstElementChild.insertAdjacentHTML('beforeend', '<span class="diet-code-count">× 2</span>');
            const [a, b] = [...list.querySelectorAll('.diet-code-badge')].map(item => item.getBoundingClientRect());
            if (a.top !== b.top || a.right > b.left || list.scrollWidth > list.clientWidth) {
              errors.push({ width, rows, kitchen, count: 2 });
            }
          }
        }
      }
    }
    return errors;
  });
  expect(failures).toEqual([]);
});
}
