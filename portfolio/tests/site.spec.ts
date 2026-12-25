import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { Life } from '../src/lib/life';
import { BEAD, World, type Point } from '../src/lib/shapes';

const pages = ['/', '/projects/asyncflow', '/404'];

for (const [path, theme] of pages.flatMap((path) => [[path, 'dark'], [path, 'light']])) {
  test(`${path} in ${theme} mode is accessible, fits the screen and has metadata`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
    // Reduced motion shows the finished text, so axe does not read colours half-way through a transition.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /.{50,}/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' | ')}`)).toEqual([]);
  });
}

test('the light mode switch works, is remembered and reaches the canvas', async ({ page }) => {
  const html = page.locator('html');
  const firstPaint = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  await page.goto('/');
  await expect(html).toHaveClass('dark');
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();

  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(html).not.toHaveClass('dark');
  await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', 'rgb(248, 250, 252)');
  await expect(page.locator('#terminal')).toHaveCSS('background-color', 'rgb(15, 23, 42)');
  // Nothing white is left on the light page.
  const whitePixels = () =>
    page.locator('canvas.shapes').evaluate((element) => {
      const canvas = element as HTMLCanvasElement;
      const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
      return data.some((_, i) => i % 4 === 0 && data[i + 3] === 255 && data[i] + data[i + 1] + data[i + 2] === 765);
    });
  await expect.poll(whitePixels).toBe(false);

  await page.goto('/projects/asyncflow', { waitUntil: 'commit' });
  await expect.poll(firstPaint).toBe('rgb(248, 250, 252)');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(html).toHaveClass('dark');
  await page.reload();
  await expect(html).toHaveClass('dark');

  // Another tab switches to light.
  await page.evaluate(() => {
    localStorage.setItem('theme', 'light');
    dispatchEvent(new StorageEvent('storage', { key: 'theme' }));
  });
  await expect(page.getByRole('button', { name: 'Switch to dark mode' })).toBeVisible();
});

test('every internal link and anchor resolves', async ({ page, request }) => {
  for (const path of pages) {
    await page.goto(path);
    const hrefs = await page.locator('a[href^="/"], a[href^="#"]').evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href));
    for (const href of new Set(hrefs)) {
      const { pathname, hash } = new URL(href);
      const response = await request.get(pathname);
      if (pathname !== '/404') expect(response.status(), href).toBe(200);
      if (hash) expect(await response.text(), href).toContain(`id="${hash.slice(1)}"`);
    }
  }
});

test('the four projects are shown, without placeholder links', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#projects article')).toHaveCount(4);
  expect(await page.content()).not.toMatch(/yourusername|example\.com|herokuapp/);
});

test('the terminal runs commands', async ({ page }) => {
  await page.goto('/');
  const input = page.getByLabel('Command');
  const screen = page.getByRole('log');

  await input.fill('skills');
  await input.press('Enter');
  await expect(screen).toContainText('PostgreSQL, Redis');

  await input.fill('<img src=x>');
  await input.press('Enter');
  await expect(screen).toContainText('Command not found: <img');
  await expect(screen.locator('img')).toHaveCount(0);

  await input.press('ArrowUp');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('skills');

  await input.fill('clear');
  await input.press('Enter');
  await expect(screen).toBeEmpty();

  await input.fill('open asyncflow');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/projects\/asyncflow/);
});

test('the content is there without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://localhost:4331/');
  await expect(page.locator('#typed')).toBeVisible();
  await expect(page.locator('#terminal-form')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Send message' })).toBeDisabled();
  await context.close();
});

test('the mobile menu opens, closes on Escape and on a choice', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('/');
  const menu = page.locator('#mobile-menu');
  await menu.locator('summary').click();
  await expect(menu.getByRole('link', { name: 'Skills' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).not.toHaveAttribute('open');
  await menu.locator('summary').click();
  await menu.getByRole('link', { name: 'Skills' }).click();
  await expect(menu).not.toHaveAttribute('open');
  await expect(page).toHaveURL(/#skills$/);
});

test('the contact form sends, and recovers from a failure', async ({ page }) => {
  let status = 500;
  let sent: Record<string, unknown> = {};
  await page.route('https://api.emailjs.com/**', async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({ status, body: status === 200 ? 'OK' : 'Failed' });
  });

  await page.goto('/#contact');
  await page.getByLabel('Name').fill('Ada');
  await page.getByLabel('Email', { exact: false }).and(page.locator('input')).fill('ada@test.dev');
  await page.getByLabel('Subject').fill('Hello');
  await page.getByLabel('Message', { exact: false }).and(page.locator('textarea')).fill('A role');
  await page.locator('form button[type=submit]').click();
  await expect(page.getByRole('alert')).toContainText('was not sent');
  await expect(page.getByLabel('Name')).toHaveValue('Ada');

  status = 200;
  await page.locator('form button[type=submit]').click();
  await expect(page.locator('form button[type=submit]')).toContainText('Message sent');
  await expect(page.getByLabel('Name')).toHaveValue('');
  expect(sent.template_params).toMatchObject({
    from_name: 'Ada',
    from_email: 'ada@test.dev',
    email: 'ada@test.dev',
    subject: 'Hello',
    message: 'A role',
  });
});

test('cells follow the rules of Life, keep off the text and inherit colour', () => {
  const life = new Life(7, 7);
  for (const column of [2, 3, 4]) life.birth(column, 3, 2);
  expect(life.step()).toBe(3);
  // A row of three turns into a column of three, and the new cells keep the colour.
  for (const row of [2, 3, 4]) expect([life.alive[row * 7 + 3], life.ink[row * 7 + 3]]).toEqual([1, 2]);

  life.blocked[2 * 7 + 3] = 1;
  life.step();
  life.birth(3, 2);
  expect(life.alive[2 * 7 + 3]).toBe(0);
  expect(() => life.birth(-1, 99)).not.toThrow();
});

const square = (x: number, y: number, size = 60): Point[] => [
  { x, y },
  { x: x + size, y },
  { x: x + size, y: y + size },
  { x, y: y + size },
  { x, y },
];

test('drawings land on the page, stack without sinking in, and come to rest', () => {
  const world = new World();
  world.boxes = [{ left: 0, right: 400, top: 500, bottom: 540 }];
  world.width = 800;
  world.floor = 1000;
  expect(world.add([{ x: 5, y: 5 }, { x: 6, y: 5 }])).toBeUndefined();
  let splashes = 0;
  world.onSplash = () => splashes++;

  const first = world.add(square(100, 200))!;
  const second = world.add(square(104, 130))!;
  const missed = world.add(square(600, 200))!;
  for (let i = 0; i < 1500; i++) world.step();

  const lowest = (shape: typeof first) => Math.max(...shape.beads.map(({ y }) => y));
  expect(lowest(first)).toBeGreaterThan(500 - BEAD - 3);
  expect(lowest(first)).toBeLessThanOrEqual(500 - BEAD + 1);
  // The second one stays on top of the first.
  expect(first.y - second.y).toBeGreaterThan(60);
  expect(lowest(missed)).toBeCloseTo(1000 - BEAD, 0);
  expect(world.resting).toBe(true);
  expect(splashes).toBeGreaterThanOrEqual(2);

  // Shapes drawn on top of each other push apart.
  const inside = world.add(square(620, 930, 40))!;
  for (let i = 0; i < 1500; i++) world.step();
  expect(Math.hypot(inside.x - missed.x, inside.y - missed.y)).toBeGreaterThan(45);
});

test('visitors can draw, clear and pause, and text still selects', async ({ page, isMobile }) => {
  await page.goto('/');
  const pause = page.getByRole('button', { name: 'Pause' });
  await expect(pause).toBeVisible();
  const painted = () =>
    page.locator('canvas.shapes').evaluate((element) => {
      const canvas = element as HTMLCanvasElement;
      return canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data.some((value) => value > 0);
    });
  await expect.poll(painted).toBe(true);
  await page.waitForTimeout(isMobile ? 2500 : 3800);
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect.poll(painted).toBe(false);

  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  if (isMobile) {
    await page.touchscreen.tap(180, 130);
  } else {
    await page.mouse.move(500, 150);
    await page.mouse.down();
    await page.mouse.move(600, 150, { steps: 8 });
    await page.mouse.move(600, 230, { steps: 8 });
    await page.mouse.up();
  }
  await expect.poll(painted).toBe(true);

  await pause.click();
  await page.getByRole('button', { name: 'Play' }).click();
  await expect(pause).toBeVisible();

  if (!isMobile) {
    const intro = (await page.locator('h1 + p').boundingBox())!;
    await page.mouse.move(intro.x + 2, intro.y + 12);
    await page.mouse.down();
    await page.mouse.move(intro.x + 200, intro.y + 12, { steps: 8 });
    await page.mouse.up();
    expect(await page.evaluate(() => getSelection()!.toString().length)).toBeGreaterThan(5);
  }
});

test('reduced motion leaves the background plain', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForTimeout(500);
  await expect(page.locator('[data-controls]')).toBeHidden();
  expect(await page.locator('canvas.cells').evaluate((canvas) => canvas.clientHeight)).toBe(0);
});
