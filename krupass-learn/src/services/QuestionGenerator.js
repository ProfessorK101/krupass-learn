/**
 * QuestionGenerator
 *
 * Template-based question generator that takes Lesson JSON and produces Question JSON.
 * No AI required — uses lesson structure to create relevant questions.
 *
 * Milestone 15.2 — Question Generator
 */

/**
 * Generate questions from a lesson schema.
 * @param {object} lesson - Lesson schema with blocks
 * @param {object} context - { subject, chapter, topic }
 * @returns {Array} Array of question objects
 */
export function generateQuestions(lesson, context = {}) {
  if (!lesson || !lesson.blocks || lesson.blocks.length === 0) return [];

  const questions = [];
  const subject = context.subject || lesson.subject || "";
  const chapter = context.chapter || lesson.chapter || "";
  const topic = context.topic || lesson.topic || "";

  lesson.blocks.forEach((block) => {
    switch (block.type) {
      case "definition":
        questions.push(...generateFromDefinition(block.props, subject, chapter, topic));
        break;
      case "heading":
        questions.push(...generateFromHeading(block.props, subject, chapter, topic));
        break;
      case "important":
        questions.push(...generateFromImportant(block.props, subject, chapter, topic));
        break;
      case "tip":
        questions.push(...generateFromTip(block.props, subject, chapter, topic));
        break;
      case "paragraph":
        // Only generate from substantial paragraphs
        if (block.props.text && block.props.text.length > 80) {
          questions.push(...generateFromParagraph(block.props, subject, chapter, topic));
        }
        break;
    }
  });

  return questions;
}

function generateFromDefinition(props, subject, chapter, topic) {
  if (!props.term || !props.definition) return [];

  return [
    {
      type: "fill_blank",
      question: `_____ คือ "${props.definition}"`,
      choices: [props.term, "ไม่มีข้อถูก", "ทุกข้อถูก"],
      correctAnswer: props.term,
      difficulty: "easy",
      subject,
      chapter,
      topic,
      references: [props.term],
    },
    {
      type: "single_choice",
      question: `ข้อใดคือความหมายของ "${props.term}"`,
      choices: [
        props.definition,
        "คำจำกัดความที่แตกต่าง",
        "ไม่มีข้อถูก",
        "ทุกข้อถูก",
      ],
      correctAnswer: props.definition,
      difficulty: "medium",
      subject,
      chapter,
      topic,
      references: [props.term],
    },
  ];
}

function generateFromHeading(props, subject, chapter, topic) {
  if (!props.text) return [];
  const headingText = props.text.replace(/^[^\s]+\s/, "").trim(); // Remove emoji prefix
  if (!headingText) return [];

  return [
    {
      type: "true_false",
      question: `"${headingText}" เป็นหัวข้อที่กล่าวถึงในบทเรียนนี้`,
      choices: ["จริง", "เท็จ"],
      correctAnswer: "จริง",
      difficulty: "easy",
      subject,
      chapter,
      topic,
      references: [headingText],
    },
  ];
}

function generateFromImportant(props, subject, chapter, topic) {
  if (!props.text) return [];

  // Create true/false from important note
  const sentences = props.text.split(/[.!?]/).filter(Boolean);
  if (sentences.length === 0) return [];

  return [
    {
      type: "single_choice",
      question: `จากข้อความสำคัญ: "${props.text.substring(0, 80)}..." ข้อใดถูกต้อง?`,
      choices: [
        "เนื้อหาดังกล่าวเป็นประเด็นสำคัญที่ต้องจำ",
        "เนื้อหาดังกล่าวไม่สำคัญ",
        "ไม่มีข้อถูก",
        "ทุกข้อถูก",
      ],
      correctAnswer: "เนื้อหาดังกล่าวเป็นประเด็นสำคัญที่ต้องจำ",
      difficulty: "medium",
      subject,
      chapter,
      topic,
      references: ["จุดสำคัญ"],
    },
  ];
}

function generateFromTip(props, subject, chapter, topic) {
  if (!props.text) return [];

  return [
    {
      type: "essay",
      question: `จงอธิบายเทคนิคการจำ: "${props.text.substring(0, 100)}..."`,
      choices: [],
      correctAnswer: "คำตอบขึ้นอยู่กับผู้เรียน",
      difficulty: "hard",
      subject,
      chapter,
      topic,
      references: ["เทคนิคจำ"],
    },
  ];
}

function generateFromParagraph(props, subject, chapter, topic) {
  if (!props.text) return [];
  // Find key terms (words/phrases that appear to be important)
  const sentences = props.text.split(/[.!?]/).filter((s) => s.trim().length > 20);
  if (sentences.length === 0) return [];

  const questions = [];
  // Pick first substantial sentence for fill-blank
  const firstSentence = sentences[0].trim();
  if (firstSentence.length > 30) {
    const words = firstSentence.split(/\s+/);
    if (words.length > 5) {
      const blankIndex = Math.floor(words.length / 2);
      const blankWord = words[blankIndex];
      words[blankIndex] = "_____";
      questions.push({
        type: "fill_blank",
        question: words.join(" "),
        choices: [blankWord, "คำอื่น", "ไม่มีข้อถูก"],
        correctAnswer: blankWord,
        difficulty: "medium",
        subject,
        chapter,
        topic,
        references: [],
      });
    }
  }

  return questions;
}

/**
 * Generate a full set of questions from a lesson with template variations.
 * @param {object} lesson
 * @param {object} context
 * @param {number} count - Target number of questions
 * @returns {Array}
 */
export function generateQuestionSet(lesson, context = {}, count = 10) {
  let questions = generateQuestions(lesson, context);
  const subject = context.subject || lesson.subject || "";
  const chapter = context.chapter || lesson.chapter || "";
  const topic = context.topic || lesson.topic || "";

  // Add template-based questions
  if (lesson.blocks) {
    const defs = lesson.blocks.filter((b) => b.type === "definition");
    const headings = lesson.blocks.filter((b) => b.type === "heading");

    // Matching question from definitions
    if (defs.length >= 2) {
      questions.push({
        type: "matching",
        question: "จับคู่คำศัพท์กับความหมาย",
        choices: defs.map((d) => d.props.term),
        correctAnswer: defs.map((d) => d.props.definition).join(", "),
        pairs: defs.map((d) => ({ term: d.props.term, definition: d.props.definition })),
        difficulty: "hard",
        subject,
        chapter,
        topic,
        references: ["คำศัพท์"],
      });
    }

    // Multiple choice from headings
    if (headings.length >= 3) {
      const headingTexts = headings.map((h) => h.props.text.replace(/^[^\s]+\s/, "").trim()).filter(Boolean);
      if (headingTexts.length >= 3) {
        questions.push({
          type: "multiple_choice",
          question: "หัวข้อใดต่อไปนี้ถูกกล่าวถึงในบทเรียนนี้ (เลือกทั้งหมดที่ถูก)",
          choices: [...headingTexts.slice(0, 3), "หัวข้อที่ไม่ได้กล่าวถึง"],
          correctAnswer: headingTexts.slice(0, 3),
          difficulty: "medium",
          subject,
          chapter,
          topic,
          references: ["หัวข้อ"],
        });
      }
    }
  }

  // Shuffle and limit
  const shuffled = questions.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}