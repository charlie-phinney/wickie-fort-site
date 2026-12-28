import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseViewText, guardDrops } from './stat-guards.mjs';

test('parseViewText reads every label YouTube uses', () => {
  assert.equal(parseViewText('22K views'), 22000);
  assert.equal(parseViewText('1.2M views'), 1200000);
  assert.equal(parseViewText('Get Graded in Culinary School, 38 million views - play Short'), 38000000);
  assert.equal(parseViewText('x, 703 thousand views - play Short'), 703000);
  assert.equal(parseViewText('1,234 views'), 1234);
  assert.equal(parseViewText('1 view'), 1);
  assert.equal(parseViewText('No views'), 0);
  assert.ok(Number.isNaN(parseViewText('')));
});

test('the 12/10 YouTube collapse is held at the last good value', () => {
  const prev = { ytTopViews: 36000000, ytOver1M: 2 };
  const { values, held } = guardDrops(prev, { ytTopViews: 562, ytOver1M: 0 });
  assert.deepEqual(values, prev);
  assert.deepEqual(held.sort(), ['ytOver1M', 'ytTopViews']);
});

test('the 12/14 Instagram half-read is held', () => {
  const prev = { igViews: 78789817, igReels1M: 8, igReelReach: 52707902 };
  const { values, held } = guardDrops(prev, { igViews: 31757885, igReels1M: 3, igReelReach: 14436784 });
  assert.deepEqual(values, prev);
  assert.equal(held.length, 3);
});

test('normal days pass through: growth, small dips, one deleted video, recovery', () => {
  const prev = { igViews: 100, ttOver1M: 4, ytTopViews: 592, ytOver1M: 0 };
  const next = { igViews: 95, ttOver1M: 3, ytTopViews: 38000000, ytOver1M: 2 };
  const { values, held } = guardDrops(prev, next);
  assert.deepEqual(values, next);
  assert.deepEqual(held, []);
});
