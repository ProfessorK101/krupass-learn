/**
 * LessonRenderer
 *
 * Converts existing lesson data (quick/easy/medium/hard/tip text fields)
 * into a JSON block schema for use with BlockRenderer.
 *
 * Supports both legacy format (text fields) and new format (blocks array).
 * Existing lessons remain fully compatible.
 *
 * Milestone 14D — Lesson Template System
 */

/**
 * Convert a legacy lesson object into a block schema.
 * @param {object} lesson - Lesson with quick/easy/medium/hard/tip fields
 * @returns {object} Lesson schema with blocks array
 */
export function lessonToBlocks(lesson) {
  if (!lesson) return { title: "", subtitle: "", blocks: [] };

  // If lesson already has blocks, use them directly
  if (lesson.blocks && Array.isArray(lesson.blocks)) {
    return {
      title: lesson.title || "",
      subtitle: lesson.subtitle || "",
      blocks: lesson.blocks,
      quizRef: lesson.quizRef || null,
      references: lesson.references || [],
      teacherNotes: lesson.teacherNotes || "",
      aiSummary: lesson.aiSummary || null,
    };
  }

  // Convert legacy format to blocks
  const blocks = [];

  // Quick summary
  if (lesson.quick && lesson.quick.trim()) {
    blocks.push({ type: "heading", props: { level: 2, text: "📌 สรุปกระชับ" } });
    blocks.push({ type: "paragraph", props: { text: lesson.quick } });
  }

  // Easy - foundation
  if (lesson.easy && lesson.easy.trim()) {
    blocks.push({ type: "heading", props: { level: 2, text: "🟢 พื้นฐาน" } });
    blocks.push({ type: "paragraph", props: { text: lesson.easy } });
  }

  // Medium - exam focus
  if (lesson.medium && lesson.medium.trim()) {
    blocks.push({ type: "heading", props: { level: 2, text: "🟡 มาตราสำคัญ + ออกสอบบ่อย" } });
    blocks.push({ type: "paragraph", props: { text: lesson.medium } });
  }

  // Hard - tricky points
  if (lesson.hard && lesson.hard.trim()) {
    blocks.push({ type: "heading", props: { level: 2, text: "🔴 จุดสับสน + ข้อยกเว้น" } });
    blocks.push({ type: "paragraph", props: { text: lesson.hard } });
  }

  // Tip - memory techniques
  if (lesson.tip && lesson.tip.trim()) {
    blocks.push({ type: "heading", props: { level: 2, text: "💡 เทคนิคจำ" } });
    blocks.push({ type: "tip", props: { text: lesson.tip } });
  }

  return {
    title: lesson.title || "",
    subtitle: "",
    blocks,
    quizRef: lesson.quizRef || null,
    references: [],
    teacherNotes: "",
    aiSummary: null,
  };
}

/**
 * Get a summary of the lesson structure.
 * @param {object} lessonSchema
 * @returns {object} Summary with block count and types
 */
export function getLessonSummary(lessonSchema) {
  if (!lessonSchema || !lessonSchema.blocks) {
    return { blockCount: 0, types: [], hasQuiz: false, hasReferences: false };
  }

  const types = [...new Set(lessonSchema.blocks.map((b) => b.type))];

  return {
    blockCount: lessonSchema.blocks.length,
    types,
    hasQuiz: !!lessonSchema.quizRef,
    hasReferences: lessonSchema.references && lessonSchema.references.length > 0,
    hasTeacherNotes: !!lessonSchema.teacherNotes,
    hasAiSummary: !!lessonSchema.aiSummary,
  };
}