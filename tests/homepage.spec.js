const { test, expect } = require('@playwright/test');

const activeLinks = page => page.locator('[data-nav-link].text-white');
const trackerBox = page => page.locator('.tracker').boundingBox();

test.beforeEach(async ({ page }) => {
    page.errors = [];
    page.on('pageerror', error => page.errors.push(error.message));
});

test.afterEach(({ page }) => {
    expect(page.errors).toEqual([]);
});

test('menu links scroll, update the address and light up', async ({ page }) => {
    await page.goto('');
    for (const name of ['contact', 'projects', 'contact', 'about']) {
        await page.locator(`[data-nav-link][href="#${name}"]`).click();
        await expect(page).toHaveURL(new RegExp(`#${name}$`));
        await expect(activeLinks(page)).toHaveText([name]);
        await expect(page.locator(`#${name} h2`)).toBeInViewport();
    }
    await page.goBack();
    await expect(activeLinks(page)).toHaveText(['contact']);
});

test('the box follows the cube and stays off the name', async ({ page }) => {
    await page.goto('');
    const start = await trackerBox(page);
    await expect.poll(async () => Math.abs((await trackerBox(page)).x - start.x)).toBeGreaterThan(2);

    const box = await trackerBox(page);
    const name = await page.locator('h1').boundingBox();
    const beside = box.x > name.x + name.width;
    const below = box.y > name.y + name.height;
    expect(beside || below).toBe(true);
});

test('reduced motion keeps the cube still', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('');
    const start = await trackerBox(page);
    await page.waitForTimeout(500);
    expect(await trackerBox(page)).toEqual(start);
});

test('page is readable without three.js', async ({ page }) => {
    await page.route('**/three.min.js', route => route.abort());
    await page.goto('');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('#current-year')).toHaveText(String(new Date().getFullYear()));
    await expect(page.locator('.tracker')).toHaveCount(0);
});

test('nothing scrolls sideways', async ({ page }) => {
    await page.goto('');
    for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        // Polled because the canvas only shrinks once the resize event fires.
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
            { message: `${width}px` }).toBeLessThanOrEqual(0);
    }
});

test('every section prints', async ({ page }) => {
    await page.goto('');
    await page.emulateMedia({ media: 'print' });
    for (const id of ['about', 'tech-stack', 'projects', 'contact']) {
        await expect(page.locator(`#${id}`)).toHaveCSS('opacity', '1');
    }
});
