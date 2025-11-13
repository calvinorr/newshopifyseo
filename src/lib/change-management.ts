/**
 * Change Management System
 *
 * Handles backup, rollback, and audit logging for SEO changes
 * Uses localStorage for persistence (24-hour window)
 */

// Storage keys
const CHANGE_HISTORY_KEY = 'seo_change_history';
const BACKUP_DATA_KEY = 'seo_backup_data';

// Change expiry: 24 hours
const CHANGE_EXPIRY_MS = 24 * 60 * 60 * 1000;

// Types
export interface ProductBackup {
  productId: string;
  timestamp: Date;
  originalValues: {
    title?: string;
    body_html?: string;
    metaDescription?: string;
  };
  newValues: {
    title?: string;
    body_html?: string;
    metaDescription?: string;
  };
  updatedFields: string[];
  canRollback: boolean;
  expiresAt: Date;
}

export interface ChangeHistoryEntry {
  id: string;
  timestamp: Date;
  changeType: 'meta_description' | 'title' | 'description' | 'bulk_update';
  productsAffected: number;
  backups: ProductBackup[];
  status: 'completed' | 'failed' | 'partial';
  appliedBy: 'user';
}

export interface RollbackResult {
  success: boolean;
  productsRestored: number;
  productsFailed: number;
  errors: string[];
}

/**
 * Generate unique ID for change history entry
 */
function generateChangeId(): string {
  return `change_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get all change history entries from localStorage
 */
export function getChangeHistory(): ChangeHistoryEntry[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(CHANGE_HISTORY_KEY);
    if (!stored) return [];

    const history = JSON.parse(stored) as ChangeHistoryEntry[];

    // Convert string dates back to Date objects
    return history.map((entry: any) => ({
      ...entry,
      timestamp: new Date(entry.timestamp),
      backups: entry.backups.map((backup: any) => ({
        ...backup,
        timestamp: new Date(backup.timestamp),
        expiresAt: new Date(backup.expiresAt),
      })),
    }));
  } catch (error) {
    console.error('Failed to load change history:', error);
    return [];
  }
}

/**
 * Save change history to localStorage
 */
function saveChangeHistory(history: ChangeHistoryEntry[]): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(CHANGE_HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Failed to save change history:', error);
  }
}

/**
 * Clean up expired changes from history
 */
export function cleanupExpiredChanges(): void {
  const history = getChangeHistory();
  const now = new Date();

  const activeHistory = history.filter((entry: any) => {
    const hasValidBackups = entry.backups.some((backup: any) => backup.expiresAt > now);
    return hasValidBackups;
  });

  // Update backups to reflect expiry
  activeHistory.forEach((entry: any) => {
    entry.backups = entry.backups.map((backup: any) => ({
      ...backup,
      canRollback: backup.expiresAt > now,
    }));
  });

  saveChangeHistory(activeHistory);
}

/**
 * Create backup before making changes
 */
export function createBackup(
  productId: string,
  originalValues: {
    title?: string;
    body_html?: string;
    metaDescription?: string;
  },
  newValues: {
    title?: string;
    body_html?: string;
    metaDescription?: string;
  },
  updatedFields: string[]
): ProductBackup {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + CHANGE_EXPIRY_MS);

  return {
    productId,
    timestamp: now,
    originalValues,
    newValues,
    updatedFields,
    canRollback: true,
    expiresAt,
  };
}

/**
 * Record a change in history
 */
export function recordChange(
  changeType: ChangeHistoryEntry['changeType'],
  backups: ProductBackup[],
  status: ChangeHistoryEntry['status'] = 'completed'
): string {
  const changeId = generateChangeId();

  const entry: ChangeHistoryEntry = {
    id: changeId,
    timestamp: new Date(),
    changeType,
    productsAffected: backups.length,
    backups,
    status,
    appliedBy: 'user',
  };

  const history = getChangeHistory();
  history.unshift(entry); // Add to beginning

  // Keep only last 50 changes to avoid localStorage limits
  const trimmedHistory = history.slice(0, 50);

  saveChangeHistory(trimmedHistory);

  return changeId;
}

/**
 * Get a specific change by ID
 */
export function getChangeById(changeId: string): ChangeHistoryEntry | null {
  const history = getChangeHistory();
  return history.find((entry: any) => entry.id === changeId) || null;
}

/**
 * Get all changes that can be rolled back (within 24 hours)
 */
export function getRollbackableChanges(): ChangeHistoryEntry[] {
  cleanupExpiredChanges();
  const history = getChangeHistory();

  return history.filter((entry: any) => {
    return entry.backups.some((backup: any) => backup.canRollback);
  });
}

/**
 * Check if a specific change can be rolled back
 */
export function canRollbackChange(changeId: string): boolean {
  const change = getChangeById(changeId);
  if (!change) return false;

  const now = new Date();
  return change.backups.some((backup: any) => backup.expiresAt > now);
}

/**
 * Get rollback preview for a change
 */
export function getRollbackPreview(changeId: string): {
  productsToRestore: number;
  changes: Array<{
    productId: string;
    currentValues: Record<string, string | undefined>;
    restoredValues: Record<string, string | undefined>;
  }>;
} | null {
  const change = getChangeById(changeId);
  if (!change) return null;

  const now = new Date();
  const rollbackableBackups = change.backups.filter((backup: any) => backup.expiresAt > now);

  return {
    productsToRestore: rollbackableBackups.length,
    changes: rollbackableBackups.map((backup: any) => ({
      productId: backup.productId,
      currentValues: backup.newValues as Record<string, string | undefined>,
      restoredValues: backup.originalValues as Record<string, string | undefined>,
    })),
  };
}

/**
 * Mark a change as rolled back
 */
export function markChangeAsRolledBack(changeId: string): void {
  const history = getChangeHistory();
  const changeIndex = history.findIndex(entry => entry.id === changeId);

  if (changeIndex !== -1) {
    history[changeIndex].backups.forEach((backup: any) => {
      backup.canRollback = false;
    });

    saveChangeHistory(history);
  }
}

/**
 * Get statistics about recent changes
 */
export interface ChangeStats {
  totalChanges: number;
  last24Hours: number;
  last7Days: number;
  byType: Record<string, number>;
  rollbackable: number;
  productsModified: number;
}

export function getChangeStats(): ChangeStats {
  const history = getChangeHistory();
  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const stats: ChangeStats = {
    totalChanges: history.length,
    last24Hours: 0,
    last7Days: 0,
    byType: {},
    rollbackable: 0,
    productsModified: 0,
  };

  const uniqueProducts = new Set<string>();

  history.forEach((entry: any) => {
    // Count by time
    if (entry.timestamp > oneDayAgo) stats.last24Hours++;
    if (entry.timestamp > sevenDaysAgo) stats.last7Days++;

    // Count by type
    stats.byType[entry.changeType] = (stats.byType[entry.changeType] || 0) + 1;

    // Count rollbackable
    if (entry.backups.some((b: any) => b.canRollback)) stats.rollbackable++;

    // Track unique products
    entry.backups.forEach((backup: any) => uniqueProducts.add(backup.productId));
  });

  stats.productsModified = uniqueProducts.size;

  return stats;
}

/**
 * Clear all change history (use with caution!)
 */
export function clearAllHistory(): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(CHANGE_HISTORY_KEY);
    localStorage.removeItem(BACKUP_DATA_KEY);
  } catch (error) {
    console.error('Failed to clear history:', error);
  }
}

/**
 * Export change history as JSON for external backup
 */
export function exportChangeHistory(): string {
  const history = getChangeHistory();
  return JSON.stringify(history, null, 2);
}

/**
 * Get human-readable change summary
 */
export function getChangeSummary(changeId: string): string | null {
  const change = getChangeById(changeId);
  if (!change) return null;

  const typeLabels: Record<string, string> = {
    meta_description: 'Meta Description Updates',
    title: 'Product Title Optimization',
    description: 'Product Description Updates',
    bulk_update: 'Bulk SEO Updates',
  };

  const typeLabel = typeLabels[change.changeType] || change.changeType;
  const timestamp = change.timestamp.toLocaleString();
  const productsCount = change.productsAffected;

  return `${typeLabel} - ${productsCount} product${productsCount !== 1 ? 's' : ''} updated on ${timestamp}`;
}
