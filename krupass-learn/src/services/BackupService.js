/**
 * BackupService
 *
 * JSON Export/Import system for all content data.
 * Supports versioned backups with restore capability.
 *
 * Milestone 15.5 — Backup System
 */

const BACKUP_PREFIX = "kp_backup_";

class BackupService {
  /**
   * Export all data as a JSON backup.
   * @param {object} dataProvider - Object with methods to get data
   * @returns {object} Backup object
   */
  async exportBackup(dataProvider = {}) {
    const backup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      appVersion: "1.0.0",
      data: {},
    };

    // Collect data from providers
    const providers = {
      subjects: dataProvider.getSubjects,
      chapters: dataProvider.getChapters,
      lessons: dataProvider.getLessons,
      questions: dataProvider.getQuestions,
      bookmarks: dataProvider.getBookmarks,
      progress: dataProvider.getProgress,
    };

    for (const [key, fn] of Object.entries(providers)) {
      if (typeof fn === "function") {
        try {
          backup.data[key] = await fn();
        } catch (e) {
          console.warn(`BackupService: failed to export ${key}`, e);
          backup.data[key] = [];
        }
      }
    }

    return backup;
  }

  /**
   * Import data from a JSON backup.
   * @param {object} backup - Backup object from exportBackup
   * @param {object} dataImporter - Object with methods to restore data
   * @returns {{ success: boolean, restored: string[], errors: string[] }}
   */
  async importBackup(backup, dataImporter = {}) {
    const result = { success: false, restored: [], errors: [] };

    if (!backup || !backup.data) {
      result.errors.push("Invalid backup format");
      return result;
    }

    const importers = {
      subjects: dataImporter.importSubjects,
      chapters: dataImporter.importChapters,
      lessons: dataImporter.importLessons,
      questions: dataImporter.importQuestions,
      bookmarks: dataImporter.importBookmarks,
      progress: dataImporter.importProgress,
    };

    for (const [key, fn] of Object.entries(importers)) {
      if (backup.data[key] && typeof fn === "function") {
        try {
          await fn(backup.data[key]);
          result.restored.push(key);
        } catch (e) {
          result.errors.push(`Failed to restore ${key}: ${e.message}`);
        }
      }
    }

    result.success = result.errors.length === 0;
    return result;
  }

  /**
   * Save a backup to localStorage with versioning.
   * @param {object} backup
   * @returns {string} Backup ID
   */
  saveBackup(backup) {
    const id = `backup_${Date.now()}`;
    const entry = {
      id,
      backup,
      createdAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(BACKUP_PREFIX + id, JSON.stringify(entry));
    } catch (e) {
      console.warn("BackupService: failed to save backup", e);
    }
    return id;
  }

  /**
   * Load a backup from localStorage.
   * @param {string} id
   * @returns {object|null}
   */
  loadBackup(id) {
    try {
      const raw = localStorage.getItem(BACKUP_PREFIX + id);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  /**
   * Get all saved backups.
   * @returns {Array}
   */
  getBackups() {
    const backups = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(BACKUP_PREFIX)) {
          try {
            const entry = JSON.parse(localStorage.getItem(key));
            backups.push({
              id: entry.id,
              createdAt: entry.createdAt,
              version: entry.backup?.version,
              dataTypes: entry.backup?.data ? Object.keys(entry.backup.data) : [],
            });
          } catch {
            // skip invalid entries
          }
        }
      }
    } catch (e) {
      console.warn("BackupService: failed to list backups", e);
    }
    return backups.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  /**
   * Delete a backup.
   * @param {string} id
   */
  deleteBackup(id) {
    try {
      localStorage.removeItem(BACKUP_PREFIX + id);
    } catch (e) {
      console.warn("BackupService: failed to delete backup", e);
    }
  }

  /**
   * Download backup as JSON file.
   * @param {object} backup
   */
  downloadBackup(backup) {
    const json = JSON.stringify(backup, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `krupass-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
}

// Singleton instance
const backupService = new BackupService();
export default backupService;