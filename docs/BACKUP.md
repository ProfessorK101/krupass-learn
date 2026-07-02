# Backup System

## Overview

The BackupService provides JSON export/import for all content data with versioned backups and restore capability.

## Supported Data Types

| Type | Source | Description |
|------|--------|-------------|
| `subjects` | AdminService | Subject groups and metadata |
| `chapters` | AdminService | Chapter/topic data |
| `lessons` | AdminService | Lesson content with blocks |
| `questions` | QuestionAdminService | Question bank |
| `bookmarks` | BookmarkService | User bookmarks |
| `progress` | ProgressService | Learning progress |

## API

### Export Backup

```js
import backupService from "../services/BackupService.js";

const backup = await backupService.exportBackup({
  getSubjects: () => adminService.getSubjects(),
  getChapters: () => adminService.getChapters(),
  getLessons: () => adminService.getLessons(),
  getQuestions: () => questionAdminService.getQuestions(),
  getBookmarks: () => bookmarkService.getAll(),
  getProgress: () => progressService.getProgress(),
});
```

### Import Backup

```js
const result = await backupService.importBackup(backup, {
  importSubjects: (data) => { /* restore logic */ },
  importChapters: (data) => { /* restore logic */ },
  // ... etc
});
```

### Save to localStorage

```js
const id = backupService.saveBackup(backup);
```

### List Backups

```js
const backups = backupService.getBackups();
// [{ id, createdAt, version, dataTypes }]
```

### Load Backup

```js
const entry = backupService.loadBackup(id);
```

### Delete Backup

```js
backupService.deleteBackup(id);
```

### Download as JSON File

```js
backupService.downloadBackup(backup);
// Triggers browser download
```

## Backup Format

```json
{
  "version": 1,
  "exportedAt": "2026-07-01T12:00:00.000Z",
  "appVersion": "1.0.0",
  "data": {
    "subjects": [...],
    "chapters": [...],
    "lessons": [...],
    "questions": [...],
    "bookmarks": [...],
    "progress": [...]
  }
}
```

## Storage

- Backups stored in localStorage under `kp_backup_` prefix
- Each backup is versioned with timestamp
- No size limit enforcement (browser localStorage ~5MB limit)
- For large datasets, use JSON file download instead