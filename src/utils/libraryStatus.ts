import { LibraryResource } from '../types';

export interface ResourceDownloadStatusInfo {
  status: 'cached' | 'requires_download';
  label: 'Cached Offline' | 'Requires Download';
  actionLabel: 'Saved Offline' | 'Download Offline';
  modalActionLabel: 'In Offline Cache' | 'Download for Offline';
}

export function getResourceDownloadStatus(isCachedOffline: boolean): ResourceDownloadStatusInfo {
  if (isCachedOffline) {
    return {
      status: 'cached',
      label: 'Cached Offline',
      actionLabel: 'Saved Offline',
      modalActionLabel: 'In Offline Cache',
    };
  }

  return {
    status: 'requires_download',
    label: 'Requires Download',
    actionLabel: 'Download Offline',
    modalActionLabel: 'Download for Offline',
  };
}

export interface LibraryCacheSummary {
  totalCount: number;
  cachedCount: number;
  pendingCount: number;
}

export function summarizeLibraryCache(resources: readonly LibraryResource[]): LibraryCacheSummary {
  const cachedCount = resources.filter((item) => item.isCachedOffline).length;
  return {
    totalCount: resources.length,
    cachedCount,
    pendingCount: resources.length - cachedCount,
  };
}
