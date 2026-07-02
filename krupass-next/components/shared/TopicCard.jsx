"use client";

import ProgressBadge from "./ProgressBadge";

export default function TopicCard({ topic, section, isCompleted, onClick }) {
  const completedCount = topic.subtopics.filter((st) => isCompleted(st.id)).length;
  const percent = Math.round((completedCount / Math.max(1, topic.subtopics.length)) * 100);

  return (
    <button
      className="topic-card"
      onClick={onClick}
      style={{ "--topic-color": section.color, "--topic-bg": section.bg }}
    >
      <div className="topic-card__icon">{topic.icon}</div>
      <div className="topic-card__content">
        <div className="topic-card__title">{topic.title}</div>
        <div className="topic-card__subtitle">{topic.subtopics.length} หัวข้อย่อย</div>
      </div>
      <ProgressBadge percent={percent} size="md" />
      <div className="topic-card__score">
        {topic.score}
        <div className="topic-card__score-label">คะแนน</div>
      </div>
    </button>
  );
}
