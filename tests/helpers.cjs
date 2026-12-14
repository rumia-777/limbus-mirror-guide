'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const html = path.join(root, 'dist', '镜牢手册.html');
const qaDir = path.join(root, 'qa');

function fixture(key) {
  const bytes = fs.readFileSync(path.join(root, 'data', 'images.json'), 'utf8');
  const picture = JSON.parse(bytes.replace(/^\uFEFF/, ''))[key];
  assert(picture, '缺少识图样本 ' + key);
  return { name: key + '.webp', mimeType: 'image/webp', buffer: Buffer.from(picture, 'base64') };
}

async function launch() {
  const requested = process.env.MD_BROWSER;
  if (requested && !['msedge', 'chromium'].includes(requested)) {
    throw new Error('MD_BROWSER 可选 msedge 或 chromium');
  }
  const choices = requested ? [requested] : ['msedge', 'chromium'];
  let lastError;
  for (const browser of choices) {
    try {
      return await chromium.launch(browser === 'msedge' ?
        { channel: 'msedge', headless: true } : { headless: true });
    } catch (e) {
      lastError = e;
    }
  }
  throw new Error('无法启动测试浏览器。请安装 Edge 或运行 npx playwright install chromium。', { cause: lastError });
}

async function run(test, { webview = false } = {}) {
  assert(fs.existsSync(html), '请先运行 python build.py 生成 dist/镜牢手册.html');
  fs.mkdirSync(qaDir, { recursive: true });
  const browser = await launch();
  try {
    const context = await browser.newContext({
      offline: true, viewport: { width: 1364, height: 841 }, reducedMotion: 'reduce'
    });
    const p = await context.newPage();
    const log = [], badURLs = [];
    p.setDefaultTimeout(8000);
    p.on('pageerror', error => { console.error(error); log.push(error.message); });
    p.on('console', m => { if (m.type() === 'error') console.error(m.text().slice(0, 200)); });
    context.on('request', request => {
      if (/^https?:/i.test(request.url())) badURLs.push(request.url());
    });
    if (webview) {
      await p.addInitScript(() => {
        window.chrome ??= {};
        window.chrome.webview = { postMessage() {}, addEventListener() {} };
      });
    }
    await p.goto(pathToFileURL(html).href);
    await p.waitForSelector('.pc');
    const click = a => p.locator('[data-a="' + a + '"]').first().click();
    const shot = name => p.screenshot({ path: path.join(qaDir, name + '.png') });
    const ev = fn => p.evaluate(fn);
    const sz = (width, height) => p.setViewportSize({ width, height });
    await test({ p, click, shot, ev, sz, badURLs });
    assert.deepEqual(badURLs, [], '检测到页面对外请求');
    assert.deepEqual(log, [], '页面发生脚本错误');
  } finally {
    await browser.close();
  }
}

function save(name, report) {
  const text = JSON.stringify(report, null, 2);
  fs.writeFileSync(path.join(qaDir, name + '.json'), text + '\n');
  console.log(text);
}

module.exports = { run, fixture, save };
