import test from 'node:test';
import assert from 'node:assert/strict';
import { getResourceDownloadStatus, summarizeLibraryCache } from './libraryStatus';
import type { LibraryResource } from '../types';

test('getResourceDownloadStatus identifies cached vs requires_download resources clearly', () => {
  const cached = getResourceDownloadStatus(true);
  assert.equal(cached.status, 'cached');
  assert.equal(cached.label, 'Cached Offline');
  assert.equal(cached.actionLabel, 'Saved Offline');

  const pending = getResourceDownloadStatus(false);
  assert.equal(pending.status, 'requires_download');
  assert.equal(pending.label, 'Requires Download');
  assert.equal(pending.actionLabel, 'Download Offline');
});

test('summarizeLibraryCache counts total, cached, and pending download resources', () => {
  const sample = [
    { id: '1', isCachedOffline: true },
    { id: '2', isCachedOffline: false },
    { id: '3', isCachedOffline: true },
  ] as unknown as LibraryResource[];

  const summary = summarizeLibraryCache(sample);
  assert.deepEqual(summary, {
    totalCount: 3,
    cachedCount: 2,
    pendingCount: 1,
  });
});
