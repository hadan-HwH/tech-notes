// 화면 캡처: 폰(390) · 넓은 화면(1440). 사용: node scripts/shots.mjs [baseUrl] [outDir]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require('playwright');
} catch {
  console.error('playwright 가 없다: npm i -D playwright');
  process.exit(1);
}

const base = process.argv[2] ?? 'http://127.0.0.1:4321';
const out = process.argv[3] ?? 'shots';
await mkdir(out, { recursive: true });

// 시스템 크롬(그래픽 가속 있음)으로 찍어야 3D 가 보인다
const browser = await playwright.chromium.launch({ channel: 'chrome' });

const shots = [
  { name: 'phone-home', w: 390, h: 844, dpr: 3, path: '/', full: false, wait: 5000 },
  { name: 'phone-home-full', w: 390, h: 844, dpr: 2, path: '/', full: true, wait: 5000 },
  { name: 'phone-post', w: 390, h: 844, dpr: 2, path: '/posts/wevolley-open-map/', full: true, wait: 500 },
  { name: 'wide-home', w: 1440, h: 900, dpr: 2, path: '/', full: false, wait: 5000 },
];

for (const s of shots) {
  const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr, locale: 'ko-KR' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' || m.type() === 'warning' ? errors.push(m.text()) : null);
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(base + s.path, { waitUntil: 'load' });
  await page.waitForTimeout(s.wait);
  const ready = await page.evaluate(() => document.querySelector('.hero-canvas')?.classList.contains('is-ready') ?? null);
  await page.screenshot({ path: `${out}/${s.name}.png`, fullPage: s.full });
  console.log(s.name, '3D ready:', ready, errors.length ? `errors: ${errors.join(' | ').slice(0, 400)}` : '');
  await ctx.close();
}
await browser.close();
