import { useState, useEffect, useMemo, useCallback, lazy, Suspense } from "react";
import contentService from "./services/ContentService";
import searchService from "./services/SearchService";
import progressService from "./services/ProgressService";
import bookmarkService from "./services/BookmarkService";
import AuthProvider from "./auth/AuthProvider.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import authService from "./auth/authService.js";
import Planner from "./features/planner/Planner";
import Header from "./components/layout/Header";
import NavigationBar from "./components/layout/NavigationBar";
import SearchArea from "./features/search/SearchArea";
import Dashboard from "./features/lessons/Dashboard";
import StudyView from "./features/lessons/StudyView";
import { trackEvent } from "./utils/analytics";
import { initDarkMode } from "./utils/darkMode";
import RequireAdmin from "./auth/RequireAdmin.jsx";
import ErrorBoundary from "./components/shared/ErrorBoundary.jsx";
import "./App.css";

// Lazy-loaded page components
const DashboardPage = lazy(() => import("./features/dashboard/DashboardPage"));
const QuizPage = lazy(() => import("./features/quiz/QuizPage"));
const MockExamPage = lazy(() => import("./features/mock-exam/MockExamPage"));
const AdminDashboard = lazy(() => import("./features/admin/AdminDashboard"));
const RecommendationDashboard = lazy(() => import("./features/recommendation/RecommendationDashboard"));

// Loading fallback for lazy-loaded pages
function PageLoader() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#f5f6fa",
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
    }}>
      <div style={{ fontSize: 14, color: "#6b7280" }}>กำลังโหลด...</div>
    </div>
  );
}

const SECTIONS = contentService.getSubjects();
searchService.buildIndex();

function StudyApp({ onLogout }) {
  const [activeView, setActiveView] = useState("dashboard");
  const [activeSection, setActiveSection] = useState("gor");
  const [activeTopic, setActiveTopic] = useState(null);
  const [activeSub, setActiveSub] = useState(null);
  const [page, setPage] = useState("learn");
  const [, setProgress] = useState(() => progressService.getProgress());
  const [, setBookmarks] = useState(() => bookmarkService.getBookmarks());
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [studyMode, setStudyMode] = useState("normal");
  const [revealedCards, setRevealedCards] = useState({});

  const handlePageChange = (targetPage) => {
    if (targetPage === "learn") {
      window.location.hash = "#/dashboard";
    } else if (targetPage === "planner") {
      window.location.hash = "#/planner";
    } else if (targetPage === "dashboard_analysis") {
      window.location.hash = "#/dashboard-analysis";
    } else if (targetPage === "quiz") {
      window.location.hash = "#/quiz";
    } else if (targetPage === "mock-exam") {
      window.location.hash = "#/mock-exam";
    } else if (targetPage === "admin") {
      window.location.hash = "#/admin";
    } else if (targetPage === "recommendation") {
      window.location.hash = "#/recommendation";
    }
  };

  const parseQuizConfig = () => {
    const hash = window.location.hash || "";
    if (hash.startsWith("#/quiz") && hash.includes("?")) {
      const queryStr = hash.split("?")[1];
      const params = new URLSearchParams(queryStr);
      return {
        mode: params.get("mode"),
        subjectId: params.get("subject"),
        chapterId: params.get("chapter") || null
      };
    }
    return null;
  };

  useEffect(() => {
    initDarkMode();

    const handleHashChange = () => {
      const hash = window.location.hash || "";
      if (hash.startsWith("#/study/")) {
        const parts = hash.replace("#/study/", "").split("/");
        setPage("learn");
        setActiveView("study");
        if (parts[0]) setActiveSection(parts[0]);
        if (parts[1]) setActiveTopic(parts[1]);
        if (parts[2]) setActiveSub(parts[2]);
      } else if (hash.startsWith("#/quiz")) {
        setPage("quiz");
      } else if (hash === "#/mock-exam") {
        setPage("mock-exam");
      } else if (hash === "#/dashboard-analysis") {
        setPage("dashboard_analysis");
      } else if (hash === "#/planner") {
        setPage("planner");
      } else if (hash === "#/admin") {
        setPage("admin");
      } else if (hash === "#/recommendation") {
        setPage("recommendation");
      } else if (hash === "#/dashboard" || hash === "#/learn" || hash === "") {
        setPage("learn");
        setActiveView("dashboard");
      }
    };

    handleHashChange();
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const toggleComplete = (sectionId, topicId, subId) => {
    progressService.toggleCompleted(sectionId, topicId, subId);
    setProgress(progressService.getProgress());
  };

  const isCompleted = (sectionId, topicId, subId) => progressService.isCompleted(sectionId, topicId, subId);

  const getTopicStats = useCallback((sectionId, topicItem) => progressService.getChapterStats(sectionId, topicItem), []);

  const dashboardStats = useMemo(() => SECTIONS.map((sectionItem) => {
    const topics = sectionItem.topics.map((topicItem) => ({
      ...topicItem,
      stats: getTopicStats(sectionItem.id, topicItem),
    }));
    const stats = progressService.getSubjectStats(sectionItem);
    return { ...sectionItem, topics, stats };
  }), [getTopicStats]);

  const toggleBookmarkFn = (sectionId, topicId, subId) => {
    const next = bookmarkService.toggleBookmark(sectionId, topicId, subId);
    setBookmarks(next);
    trackEvent("bookmark_toggle", { section: sectionId, topic: topicId, sub: subId });
  };

  const section = contentService.getSubjectById(activeSection);
  const topic = section?.topics.find((t) => t.id === activeTopic);
  const sub = topic?.subtopics.find((s) => s.id === activeSub);
  const currentTopicStats = topic ? progressService.getChapterStats(activeSection, topic) : null;
  const searchResults = useMemo(() => searchService.search(searchQuery), [searchQuery]);

  const handleSearchResult = (result) => {
    setActiveView("study");
    setActiveSection(result.sectionId);
    setActiveTopic(result.topicId);
    setActiveSub(result.subId);
    setRevealedCards({});
    setShowSearch(false);
    setSearchQuery("");
    trackEvent("search_select", { section: result.sectionId, topic: result.topicId, sub: result.subId });
  };

  const selectSection = (id) => {
    setActiveView("study");
    setActiveSection(id);
    setActiveTopic(null);
    setActiveSub(null);
    trackEvent("switch_section", { section: id });
  };

  const openTopicFromDashboard = (sectionId, topicId) => {
    setActiveView("study");
    setActiveSection(sectionId);
    setActiveTopic(topicId);
    setActiveSub(null);
    trackEvent("dashboard_topic_open", { section: sectionId, topic: topicId });
  };

  const setMode = (mode) => {
    setStudyMode(mode);
    trackEvent("study_mode_switch", { mode });
  };

  const openDashboard = () => {
    setActiveView("dashboard");
    setActiveTopic(null);
    setActiveSub(null);
    trackEvent("dashboard_open");
  };

  const toggleReveal = (cardId) => {
    setRevealedCards((current) => ({ ...current, [cardId]: !current[cardId] }));
  };

  if (page === "planner") {
    return <Planner onBack={() => handlePageChange("learn")} />;
  }

  if (page === "dashboard_analysis") {
    return (
      <Suspense fallback={<PageLoader />}>
        <DashboardPage onBack={() => handlePageChange("learn")} />
      </Suspense>
    );
  }

  if (page === "quiz") {
    return (
      <Suspense fallback={<PageLoader />}>
        <QuizPage onBack={() => handlePageChange("learn")} initialConfig={parseQuizConfig()} />
      </Suspense>
    );
  }

  if (page === "mock-exam") {
    return (
      <Suspense fallback={<PageLoader />}>
        <MockExamPage onBack={() => handlePageChange("learn")} />
      </Suspense>
    );
  }

  if (page === "admin") {
    return (
      <RequireAdmin>
        <Suspense fallback={<PageLoader />}>
          <AdminDashboard onBack={() => handlePageChange("learn")} />
        </Suspense>
      </RequireAdmin>
    );
  }

  if (page === "recommendation") {
    return (
      <Suspense fallback={<PageLoader />}>
        <RecommendationDashboard
          onBack={() => handlePageChange("learn")}
          onNavigate={(rec) => {
            if (rec.action === "study" && rec.data) {
              window.location.hash = `#/study/${rec.data.sectionId}/${rec.data.topicId}/${rec.data.subId || ""}`;
            } else if (rec.action === "quiz" && rec.data) {
              const params = new URLSearchParams();
              params.set("mode", rec.data.mode || "chapter");
              params.set("subject", rec.data.subjectId || "gor");
              if (rec.data.chapterId) params.set("chapter", rec.data.chapterId);
              window.location.hash = `#/quiz?${params.toString()}`;
            } else if (rec.action === "mock-exam") {
              window.location.hash = "#/mock-exam";
            } else if (rec.action === "review" && rec.data) {
              window.location.hash = "#/quiz";
            }
          }}
        />
      </Suspense>
    );
  }

  return (
    <div style={{ fontFamily: "'Sarabun','Noto Sans Thai',sans-serif", background: "#f5f6fa", minHeight: "100vh", color: "#1a1a2e" }}>
      <Header activePage={page} onPageChange={handlePageChange} onSearchToggle={() => setShowSearch(!showSearch)} onLogout={onLogout} />
      <NavigationBar sections={SECTIONS} activeView={activeView} activeSection={activeSection} onDashboard={openDashboard} onSelectSection={selectSection} />
      {showSearch && <SearchArea onSearch={setSearchQuery} onClose={() => setShowSearch(false)} results={searchResults} onSelectResult={handleSearchResult} />}
      <div style={{ maxWidth: activeView === "study" ? 980 : 900, margin: "0 auto", padding: "18px 14px" }}>
        {activeView === "dashboard" && <Dashboard dashboardStats={dashboardStats} onOpenTopic={openTopicFromDashboard} />}
        {activeView === "study" && (
          <StudyView section={section} topic={topic} sub={sub} activeTopic={activeTopic} activeSub={activeSub} isCompleted={isCompleted} currentTopicStats={currentTopicStats} studyMode={studyMode} revealedCards={revealedCards} onBackToTopics={(topicId) => { setActiveTopic(topicId); setActiveSub(null); setRevealedCards({}); }} onBackToSubtopic={() => setActiveSub(null)} onSelectSubTopic={(subId) => { setActiveSub(subId); setRevealedCards({}); }} onSetMode={setMode} onToggleReveal={toggleReveal} onToggleComplete={toggleComplete} onToggleBookmark={toggleBookmarkFn} onTrackEvent={trackEvent} />
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginError, setLoginError] = useState(null);
  const [authPage, setAuthPage] = useState("login"); // "login" | "register"

  useEffect(() => {
    authService.getSession().then(({ user, session }) => {
      setIsAuthenticated(!!user && !!session);
      setAuthLoading(false);
    });
  }, []);

  const handleLogin = async (email, password) => {
    setLoginError(null);
    const result = await authService.login(email, password);
    if (result.error) {
      setLoginError(result.error.message || "Login failed");
      return false;
    }
    setIsAuthenticated(true);
    return true;
  };

  const handleRegister = async (email, password) => {
    setLoginError(null);
    const result = await authService.register(email, password);
    if (result.error) {
      setLoginError(result.error.message || "Register failed");
      return false;
    }
    // After successful register, auto-login
    setIsAuthenticated(true);
    return true;
  };

  const handleLogout = async () => {
    await authService.logout();
    setIsAuthenticated(false);
  };

  if (authLoading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f5f6fa", fontFamily: "'Sarabun','Noto Sans Thai',sans-serif" }}>
        <div style={{ fontSize: 14, color: "#6b7280" }}>กำลังโหลด...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (authPage === "register") {
      return <RegisterPage onRegister={handleRegister} onSwitchToLogin={() => setAuthPage("login")} />;
    }
    return <LoginPage onLogin={handleLogin} error={loginError} onSwitchToRegister={() => setAuthPage("register")} />;
  }

  return (
    <AuthProvider>
      <ErrorBoundary fullPage>
        <StudyApp onLogout={handleLogout} />
      </ErrorBoundary>
    </AuthProvider>
  );
}