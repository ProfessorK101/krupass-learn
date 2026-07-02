import { gorData } from "@/lib/data/gor/index.js";
import { khorData } from "@/lib/data/khor/index.js";

export const metadata = { title: "เรียน" };

export function generateStaticParams() {
  const params = [];
  [gorData, khorData].forEach((subject) => {
    subject.topics.forEach((topic) => {
      params.push({ subjectId: subject.id, topicId: topic.id });
    });
  });
  return params;
}

export default function StudyPage({ params }) {
  return (
    <div style={{ maxWidth: 980, margin: "0 auto", padding: "18px 14px" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>
        เรียน - {params.subjectId}/{params.topicId}
      </h1>
    </div>
  );
}