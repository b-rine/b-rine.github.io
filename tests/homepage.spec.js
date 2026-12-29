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

test('the box is right when the page starts hidden', async ({ page }) => {
    await page.route('**/frame', route => route.fulfill({
        contentType: 'text/html', body: '<meta name="viewport" content="width=device-width, initial-scale=1"><iframe src="/" style="display:none;width:390px;height:700px"></iframe>'
    }));
    await page.goto('frame');
    await page.waitForTimeout(1000);
    await page.locator('iframe').evaluate(frame => { frame.style.display = 'block'; });
    const box = page.locator('iframe').contentFrame().locator('.tracker');
    await expect.poll(async () => (await box.boundingBox())?.width ?? 0).toBeGreaterThan(60);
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

const island = page => page.locator('iframe');
const enter = async page => {
    await page.locator('.nib-link').dispatchEvent('click');
    await expect(page).toHaveURL(/#island$/);
    await expect(page.locator('.nib-shield')).toHaveCount(0, { timeout: 15000 });
};

test('the island opens, shows its list and comes back', async ({ page }) => {
    await page.goto('');
    await enter(page);
    const inside = island(page).contentFrame();
    await inside.locator('#list').click();
    await expect(inside.locator('dialog h3')).toHaveText(await page.locator('#projects h3').allTextContents().then(all => all.map(t => t.trim())));
    await inside.getByRole('button', { name: 'Close' }).click();

    const back = page.getByRole('button', { name: 'Back to normal site' });
    await back.evaluate(button => { button.click(); button.click(); });
    await expect(island(page)).toHaveCount(0);
    await expect(page).toHaveURL(/127\.0\.0\.1:8123\/$/);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.tracker')).toBeVisible();
});

test('the island shows its photos, which are not served as pictures', async ({ page }) => {
    const files = [];
    page.on('response', async response => {
        if (response.url().includes('/photos/')) files.push(response.body().then(body => body.subarray(1, 4).toString()));
    });
    await page.goto('');
    await enter(page);
    const inside = island(page).contentFrame();
    await inside.locator('#list').click();
    const photo = inside.locator('.sheet canvas').first();
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate(c => c.getContext('2d').getImageData(c.width >> 1, c.height >> 1, 1, 1).data[3])).toBe(255);
    const starts = await Promise.all(files);
    expect(starts.length).toBeGreaterThan(0);
    expect(starts).not.toContain('PNG');
});

test('nothing of the island loads until it is wanted', async ({ page }) => {
    const asked = [];
    page.on('request', request => asked.push(request.url()));
    await page.goto('');
    await page.waitForTimeout(1000);
    expect(asked.filter(url => url.includes('/island/'))).toEqual([]);
});

test('enlarged text keeps the whole menu on screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('');
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    for (const link of await page.locator('nav a:visible').all()) {
        const { x, width } = await link.boundingBox();
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x + width).toBeLessThanOrEqual(390);
    }
});
