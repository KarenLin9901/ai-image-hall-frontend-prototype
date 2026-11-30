import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4271/ai-image-hall-frontend-prototype/';
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  for (const [business, id] of [['hall', 'campus'], ['bespoke', 'city']]) {
    await page.goto(base + '#/' + business);
    await page.getByRole('button', { name: '场景启发' }).click();
    const card = page.getByTestId('product-case-' + id);
    const cardHeight = await card.evaluate(element => element.clientHeight);
    assert.ok(cardHeight < 240, 'Scene entries should fit multiple use cases on a phone');
    for (const mode of ['browser', 'page']) {
      await card.click();
      await page.locator('.case-story h1').waitFor();
      if (mode === 'browser') await page.goBack();
      else await page.getByRole('link', { name: business === 'hall' ? '返回AI影像馆' : '返回AI高定影像', exact: true }).first().click();
      await page.waitForFunction(caseId => document.activeElement?.id === 'scene-card-' + caseId, id);
      const bounds = await card.boundingBox();
      assert.ok(bounds.y >= 110 && bounds.y + bounds.height <= 775, 'The original case should be visible between the two navigation bars');
    }
    console.log(business, 'mobile case height', cardHeight, 'both return modes passed');
  }
  await page.goto(base + '#/category/team');
  await page.getByRole('button', { name: '体验这个主题' }).click();
  await page.getByRole('button', { name: '去填写入职年份' }).click();
  const year = page.getByRole('textbox', { name: '入职年份' });
  assert.ok(await year.evaluate(element => element === document.activeElement));
  await year.fill('2018');
  await page.getByRole('button', { name: '去填写岗位角色' }).click();
  assert.ok(await page.getByRole('button', { name: '技术研发', exact: true }).evaluate(element => element === document.activeElement));
} finally {
  await browser.close();
}
