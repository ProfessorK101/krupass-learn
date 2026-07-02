"use client";

import SectionTab from "../shared/SectionTab";

export default function NavigationBar({ sections, activeView, activeSection, onDashboard, onSelectSection }) {
  return (
    <div style={{ background: "white", borderBottom: "1px solid #e5e7eb" }}>
      <div style={{ maxWidth: 900, margin: "0 auto", display: "flex" }}>
        <button
          className={`section-tab app-nav-dashboard ${activeView === "dashboard" ? "section-tab--active" : ""}`}
          onClick={onDashboard}
          aria-pressed={activeView === "dashboard"}
          style={{ "--section-color": "#0f766e" }}
        >
          <span className="section-tab__text">Dashboard</span>
        </button>
        {sections.map((s) => (
          <SectionTab key={s.id} section={s} isActive={activeView === "study" && activeSection === s.id} onSelect={onSelectSection} />
        ))}
      </div>
    </div>
  );
}