import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NAV_TAB_ORDER,
  NAV_SECTION_GROUPS,
  getTabIndex,
  getTabTransitionDirection,
  viewTransitionVariants,
} from './navigationMotion';

test('getTabIndex returns deterministic order positions for all navigation tabs', () => {
  assert.equal(getTabIndex('home'), 0);
  assert.equal(getTabIndex('portal'), 1);
  assert.equal(getTabIndex('contact'), NAV_TAB_ORDER.length - 1);
});

test('getTabTransitionDirection returns 1 for forward or same-tab and -1 for backward navigation', () => {
  assert.equal(getTabTransitionDirection('home', 'portal'), 1);
  assert.equal(getTabTransitionDirection('portal', 'settings'), 1);
  assert.equal(getTabTransitionDirection('chat', 'home'), -1);
  assert.equal(getTabTransitionDirection('settings', 'ecz'), -1);
  assert.equal(getTabTransitionDirection('ecz', 'ecz'), 1);
});

test('viewTransitionVariants produce directional x offsets and settled center state', () => {
  const forwardEnter = viewTransitionVariants.enter(1);
  const backwardEnter = viewTransitionVariants.enter(-1);
  assert.ok(forwardEnter.x > 0);
  assert.ok(backwardEnter.x < 0);
  assert.equal(forwardEnter.opacity, 0);
  assert.equal(viewTransitionVariants.center.x, 0);
  assert.equal(viewTransitionVariants.center.opacity, 1);
});

test('NAV_SECTION_GROUPS covers every tab in NAV_TAB_ORDER exactly once', () => {
  const groupedTabs = NAV_SECTION_GROUPS.flatMap((group) => group.tabs);
  assert.equal(groupedTabs.length, NAV_TAB_ORDER.length);
  for (const tab of NAV_TAB_ORDER) {
    assert.ok(groupedTabs.includes(tab), `Missing tab ${tab} from NAV_SECTION_GROUPS`);
  }
});
