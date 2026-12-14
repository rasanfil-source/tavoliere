import { test, expect } from '@playwright/test';

test('Riepilogo e Cucina mantengono due diete per riga', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.setContent('<!doctype html><main class="summary-layout-classic"></main>');
  await page.addStyleTag({ path: 'prototypes/firebase-spark-pwa/public/summary-matrix-refinements.css' });
  const failures = await page.locator('main').evaluate(main => {
    const errors = [];
    for (const width of [60, 72, 73, 84, 140]) {
      for (const rows of [0, 1, 2, 3]) {
        for (const kitchen of ['', 'summary-matrix-kitchen-diets']) {
          main.innerHTML = `<div class="summary-matrix summary-matrix-optional-rows-${rows}">
            <ul style="width:${width}px" class="summary-matrix-diets ${kitchen}"></ul></div>`;
          const list = main.querySelector('ul');
          for (const code of ['D1', 'D3', 'D4']) {
            list.insertAdjacentHTML('beforeend', `<li><span class="diet-code-badge">${code}</span></li>`);
            const [a, b, c] = [...list.children].map(item => item.getBoundingClientRect());
            if (list.scrollWidth > list.clientWidth || (b && b.top !== a.top) ||
                (c && (c.top < b.bottom || Math.abs(c.left + c.right - a.left - b.right) > 1))) {
              errors.push({ width, rows, kitchen, code });
            }
          }
          if (width <= 84) {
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
