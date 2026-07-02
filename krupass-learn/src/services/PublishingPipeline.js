/**
 * PublishingPipeline
 *
 * Manages the publishing workflow: Draft → Review → Approved → Published → Archived.
 * Each publish generates version, changelog, publish date, author, and rollback point.
 *
 * Milestone 15.3 — Publishing Pipeline
 */

const STORAGE_KEY = "kp_publish_versions";
const CHANGELOG_KEY = "kp_changelog";

const WORKFLOW = ["draft", "review", "approved", "published", "archived"];

class PublishingPipeline {
  constructor() {
    this._versions = this._loadVersions();
    this._changelog = this._loadChangelog();
  }

  // ──────────────────────────────────────────────
  //  Version Management
  // ──────────────────────────────────────────────

  _loadVersions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  _saveVersions() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._versions));
    } catch (e) {
      console.warn("PublishingPipeline: failed to save versions", e);
    }
  }

  _loadChangelog() {
    try {
      const raw = localStorage.getItem(CHANGELOG_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  _saveChangelog() {
    try {
      localStorage.setItem(CHANGELOG_KEY, JSON.stringify(this._changelog));
    } catch (e) {
      console.warn("PublishingPipeline: failed to save changelog", e);
    }
  }

  /**
   * Get next version number for an entity.
   * @param {string} entityId
   * @returns {number}
   */
  getNextVersion(entityId) {
    const versions = this._versions[entityId];
    if (!versions || versions.length === 0) return 1;
    return versions.length + 1;
  }

  /**
   * Publish an entity with version tracking.
   * @param {object} params - { entityId, type, title, data, author, status }
   * @returns {object} Publish record
   */
  publish(params) {
    const { entityId, type, title, data, author, status = "published" } = params;
    const version = this.getNextVersion(entityId);

    const record = {
      id: `pub_${Date.now()}`,
      entityId,
      type,
      title,
      version,
      author: author || "unknown",
      status,
      data: JSON.parse(JSON.stringify(data)), // deep clone for rollback
      publishedAt: new Date().toISOString(),
      previousVersion: this.getCurrentVersion(entityId),
    };

    // Save version history
    if (!this._versions[entityId]) {
      this._versions[entityId] = [];
    }
    this._versions[entityId].push(record);
    this._saveVersions();

    // Add to changelog
    this._changelog.unshift({
      id: record.id,
      entityId,
      type,
      title,
      version,
      author: record.author,
      status,
      publishedAt: record.publishedAt,
      summary: `v${version}: ${title} (${status})`,
    });
    this._saveChangelog();

    return record;
  }

  /**
   * Get current published version for an entity.
   * @param {string} entityId
   * @returns {object|null}
   */
  getCurrentVersion(entityId) {
    const versions = this._versions[entityId];
    if (!versions || versions.length === 0) return null;
    return versions[versions.length - 1];
  }

  /**
   * Get all versions for an entity.
   * @param {string} entityId
   * @returns {Array}
   */
  getVersionHistory(entityId) {
    return this._versions[entityId] || [];
  }

  /**
   * Rollback to a specific version.
   * @param {string} entityId
   * @param {number} version
   * @returns {object|null} The restored version data
   */
  rollback(entityId, version) {
    const versions = this._versions[entityId];
    if (!versions) return null;

    const target = versions.find((v) => v.version === version);
    if (!target) return null;

    // Create a rollback publish record
    const rollbackRecord = {
      id: `rollback_${Date.now()}`,
      entityId,
      type: target.type,
      title: target.title,
      version: this.getNextVersion(entityId),
      author: "system (rollback)",
      status: target.status,
      data: JSON.parse(JSON.stringify(target.data)),
      publishedAt: new Date().toISOString(),
      previousVersion: this.getCurrentVersion(entityId),
      rollbackFrom: version,
    };

    this._versions[entityId].push(rollbackRecord);
    this._saveVersions();

    return rollbackRecord;
  }

  /**
   * Advance an entity through the workflow.
   * @param {object} params
   * @returns {object}
   */
  advanceWorkflow(params) {
    const { entityId, type, title, data, author, currentStatus } = params;
    const currentIndex = WORKFLOW.indexOf(currentStatus);
    if (currentIndex < 0 || currentIndex >= WORKFLOW.length - 1) {
      throw new Error(`Cannot advance from status "${currentStatus}"`);
    }
    const nextStatus = WORKFLOW[currentIndex + 1];
    return this.publish({ entityId, type, title, data, author, status: nextStatus });
  }

  /**
   * Get full changelog.
   * @param {number} limit
   * @returns {Array}
   */
  getChangelog(limit = 50) {
    return this._changelog.slice(0, limit);
  }

  /**
   * Get changelog for a specific entity.
   * @param {string} entityId
   * @returns {Array}
   */
  getEntityChangelog(entityId) {
    return this._changelog.filter((entry) => entry.entityId === entityId);
  }
}

// Singleton instance
const publishingPipeline = new PublishingPipeline();
export default publishingPipeline;