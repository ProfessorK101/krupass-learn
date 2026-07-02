"use client";

import ProgressBadge from "@/components/shared/ProgressBadge";

export default function Dashboard({ dashboardStats, onOpenTopic }) {
  return (
    <div className="study-dashboard" aria-label="Study Dashboard">
      <div className="study-dashboard__header">
        <div>
          <div className="study-dashboard__eyebrow">Study Dashboard</div>
          <h2 className="study-dashboard__title">สรุปความคืบหน้าการเรียน</h2>
        </div>
        <div className="study-dashboard__goals">
          <span>Goal 60%</span>
          <span>Finish 100%</span>
        </div>
      </div>

      <div className="study-dashboard__sections">
        {dashboardStats.map((sectionItem) => (
          <div
            key={sectionItem.id}
            className="study-section-card"
            style={{
              "--section-color": sectionItem.color,
              "--section-bg": sectionItem.bg,
              "--section-border": sectionItem.border,
            }}
          >
            <div className="study-section-card__top">
              <div>
                <div className="study-section-card__label">{sectionItem.label}</div>
                <div className="study-section-card__meta">
                  {sectionItem.stats.completed}/{sectionItem.stats.total} หัวข้อย่อย
                </div>
              </div>
              <ProgressBadge percent={sectionItem.stats.percent} size="md" />
            </div>
            <div className="goal-track" aria-hidden="true">
              <div className="goal-track__bar" style={{ width: `${sectionItem.stats.percent}%` }} />
              <span className="goal-track__marker goal-track__marker--pass" />
              <span className="goal-track__marker goal-track__marker--full" />
            </div>
            <div className="study-section-card__goal">
              {sectionItem.stats.percent >= 100
                ? "ครบ 100% แล้ว"
                : sectionItem.stats.percent >= 60
                  ? "ผ่านเป้า 60% แล้ว"
                  : `อีก ${60 - sectionItem.stats.percent}% ถึงเป้า 60%`}
            </div>
          </div>
        ))}
      </div>

      <div className="topic-progress-list">
        {dashboardStats.map((sectionItem) => (
          <div key={sectionItem.id} className="topic-progress-group">
            <div className="topic-progress-group__title" style={{ color: sectionItem.color }}>
              {sectionItem.label} · รายวิชา
            </div>
            {sectionItem.topics.map((topicItem) => (
              <button
                key={topicItem.id}
                className="topic-progress-row"
                onClick={() => onOpenTopic(sectionItem.id, topicItem.id)}
                style={{
                  "--section-color": sectionItem.color,
                  "--section-bg": sectionItem.bg,
                }}
              >
                <span className="topic-progress-row__icon">{topicItem.icon}</span>
                <span className="topic-progress-row__main">
                  <span className="topic-progress-row__title">{topicItem.title}</span>
                  <span className="topic-progress-row__meta">
                    {topicItem.stats.completed}/{topicItem.stats.total} เสร็จแล้ว · {topicItem.score} คะแนน
                  </span>
                </span>
                <span className="topic-progress-row__meter">
                  <span style={{ width: `${topicItem.stats.percent}%` }} />
                </span>
                <ProgressBadge percent={topicItem.stats.percent} />
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}