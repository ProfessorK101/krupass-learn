# Changelog

## v1.0.0 — Initial Release

### Added
- Content Management System (CMS) for subjects, chapters, lessons
- Question bank with CRUD operations
- Quiz engine with multiple modes (subject, chapter, random)
- Mock exam system with presets and timer
- Dashboard with progress tracking and analytics
- Study streak tracking
- Bookmark system
- Search with fuse.js
- Dark mode support
- Authentication with Supabase
- Admin route protection with role-based access
- Publishing workflow (Draft → Validation → Review → Approved → Published → Archived)
- Content validation with severity-graded rules
- Recommendation engine with personalized study plans
- Daily study plan generation
- Reading mode with adjustable font size, line spacing, dark/light theme
- Content block components (Heading, Paragraph, Definition, Example, etc.)
- Lesson template system with JSON schema
- Markdown import pipeline
- Question generator from lesson content
- Search index builder
- Backup/restore system
- SEO meta tags and Open Graph support
- Accessibility with aria-labels
- Performance optimization with code splitting
- Error boundary and error handling
- Responsive layout

### Technical
- React 19 with Vite 8
- Supabase for backend
- localStorage for offline/demo mode
- Code-split into 16 chunks (initial JS: 211 KB)
- Zero build errors