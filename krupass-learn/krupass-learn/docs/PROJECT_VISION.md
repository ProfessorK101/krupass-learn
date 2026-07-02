# KruPass — Project Vision

> **Document version:** 1.0  
> **Status:** Active Development  
> **Target audience:** Developers, maintainers, stakeholders

---

## Project Vision

**Empower every Thai teacher to pass the professional teaching licensure exam with confidence, using an intelligent, personalized, and scalable learning platform.**

KruPass is not just a study app — it is a **knowledge management system** designed to help teachers master the content they need while building a reusable educational content library for the future.

---

## Long-term Goals

| Goal | Timeframe | Success Metric |
|------|-----------|----------------|
| 1. **Complete exam content coverage** | v1.0 | All gor (ภาค ก) and khor (ภาค ข) topics covered with 25+ lessons |
| 2. **Personalized study plans** | v1.5 | AI-generated weekly study plans based on learner progress |
| 3. **Cloud synchronization** | v2.0 | Cross-device progress sync, bookmarks, and study history |
| 4. **AI-powered learning tools** | v2.0 | Auto-generated summaries, flashcards, and quiz questions |
| 5. **Content marketplace** | v3.0 | Community-contributed lessons with quality validation |
| 6. **Multi-exam support** | v3.0 | Expand beyond teacher exam to other professional certifications |
| 7. **Offline-first experience** | v3.0 | Full functionality without internet connection |
| 8. **10,000+ daily active users** | v3.0 | Platform sustainably serving a large user base |

---

## Target Users

### Primary
- **Thai teachers** preparing for the professional teaching licensure exam (ครูผู้ช่วย / ใบประกอบวิชาชีพครู)
- Age range: 22–45
- Technical comfort: Varies — from smartphone-only to computer-savvy
- Pain point: Too much content, no structured study plan, hard to track progress

### Secondary
- **Education students** (นักศึกษาครุศาสตร์/ศึกษาศาสตร์) preparing for exams
- **Tutors and training centers** looking for structured content
- **Self-learners** interested in Thai education law and teaching methodology

---

## Core Features

| Feature | Priority | Status |
|---------|----------|--------|
| Structured lesson content (quick/easy/medium/hard/tip) | P0 | ✅ Live |
| Study progress tracking | P0 | ✅ Live |
| Bookmarks | P0 | ✅ Live |
| Full-text search | P0 | ✅ Live |
| Study planner | P0 | ✅ Live |
| Flashcard study mode | P1 | ✅ Live |
| Dark mode | P1 | ✅ Live |
| Service Layer architecture | P0 | ✅ Live |
| **User authentication** | P1 | 🚧 Planned (M3) |
| **Cloud sync (progress + bookmarks)** | P1 | 🚧 Planned (M3) |
| **AI summaries & quiz generation** | P2 | 🧪 Planned (M4) |
| **Admin content management** | P2 | 🧪 Planned (M3+) |
| **Community content contributions** | P3 | 💡 Future |
| **Offline mode** | P3 | 💡 Future |
| **Mobile app** | P3 | 💡 Future |

---

## Business Model

| Model | Description | Timeline |
|-------|-------------|----------|
| **Free** | All core content and study tools free for all users | v1.0 |
| **Premium** | AI-powered features (smart summaries, adaptive quizzes) | v2.0 |
| **Institutional** | Bulk licenses for universities and training centers | v2.0+ |
| **Content marketplace** | Revenue sharing for premium community content | v3.0 |

**Core philosophy:** The platform's educational content will always remain free. Monetization comes from enhanced AI features, institutional partnerships, and premium convenience tools.

---

## Success Metrics

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Content coverage | 100% of exam topics | Manual audit |
| User progress | 60%+ of users complete >50% of content | Analytics |
| Exam pass rate | Users report 25%+ improvement | User surveys |
| Engagement | 3+ sessions per week per user | Analytics |
| Content accuracy | 0 factual errors | Community reporting + review |
| Performance | Page load < 2s, search < 500ms | Lighthouse, monitoring |

---

## Development Principles

1. **Data-driven architecture** — Every feature starts with the data model, not the UI
2. **Backward compatibility** — No breaking changes without migration path
3. **Documentation-first** — Architecture docs before implementation
4. **Placeholder over hack** — Use placeholder components for future features instead of workarounds
5. **Progressive enhancement** — Core features work offline; AI features require connectivity
6. **Accessibility** — Thai language optimized UI, readable fonts, proper contrast
7. **Performance budget** — Bundle size under 500KB (gzipped), Time to Interactive < 3s

---

## Technical Principles

1. **React + Vite** — Modern, fast frontend stack
2. **Service Layer** — All business logic in services, not components
3. **API-first** — Frontend communicates with backend through defined API contracts
4. **Feature flags** — Gradual rollout and kill switches for all features
5. **Singleton services** — Shared state and logic through service singletons
6. **localStorage for MVP** — Simple persistence until cloud sync is ready
7. **Supabase-ready** — Architecture designed for seamless Supabase integration
8. **No heavy UI frameworks** — Custom CSS with minimal dependencies

---

## AI Roadmap

| Phase | Feature | Technology | Timeline |
|-------|---------|-----------|----------|
| 1 | Content summarization | OpenAI API / local LLM | M4 |
| 2 | Auto-generated quiz questions | LLM + structured output | M4 |
| 3 | Smart flashcard creation | NLP keyword extraction | M4+ |
| 4 | Personalized study recommendations | Collaborative filtering | v2.0 |
| 5 | AI tutor / chatbot | RAG (Retrieval-Augmented Generation) | v2.0 |
| 6 | Content quality validation | LLM-based fact-checking | v2.0+ |

---

## Release Plan

### v1.0 — "Foundation" (Current)
- ✅ Complete lesson content for gor + khor (25 lessons)
- ✅ Study progress tracking with localStorage
- ✅ Bookmark system
- ✅ Full-text search with fuzzy matching
- ✅ Study planner with custom items
- ✅ Flashcard study mode
- ✅ Dark mode
- ✅ Service Layer architecture
- ✅ Content Architecture documentation
- ✅ Lesson Schema standardization

### v1.5 — "Personalization" (Next — Milestone 3)
- 🔲 User authentication (Supabase)
- 🔲 Cloud sync (progress + bookmarks)
- 🔲 User profile and settings
- 🔲 Personalized study plan recommendations
- 🔲 Quiz feature (multiple choice, True/False)
- 🔲 Admin content management interface

### v2.0 — "Intelligence"
- 🔲 AI-powered content summarization
- 🔲 Auto-generated quiz questions from lesson content
- 🔲 Smart flashcard generation
- 🔲 Study streak tracking and gamification
- 🔲 Performance analytics dashboard
- 🔲 Mobile-responsive design optimization

### v3.0 — "Ecosystem"
- 🔲 Multi-exam content support
- 🔲 Community content contributions with review system
- 🔲 Offline-first architecture with PWA
- 🔲 Content marketplace
- 🔲 Institutional accounts and team features
- 🔲 API for third-party integrations

---

## Architecture Overview (as of v1.0)

```
src/
├── api/            ← API layer (future backend communication)
├── auth/           ← Authentication (placeholder)
├── components/     ← Reusable UI components
├── config/         ← App configuration and feature flags
├── data/           ← Content data files (JS modules)
├── features/       ← Feature-specific page components
├── hooks/          ← Custom React hooks
├── layouts/        ← Page layout components
├── lib/            ← Utility libraries (httpClient)
├── pages/          ← Full page components (placeholder)
├── services/       ← Business logic (ContentService, SearchService, etc.)
├── utils/          ← Small utility functions
├── App.jsx         ← Root application component
└── main.jsx        ← Entry point
```

---

## Final Word

KruPass started as a simple study aid. With the architecture, documentation, and vision established in these first phases, it is positioned to grow into a **sustainable, scalable educational platform** that can serve thousands of Thai teachers for years to come.

Every line of code is written with the understanding that someone else — possibly years from now — will need to understand, extend, and improve it. That is the standard we hold ourselves to.