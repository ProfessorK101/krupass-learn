/**
 * MarkdownPipeline
 *
 * Converts Markdown text into Lesson JSON blocks.
 * Validates output against LessonRenderer schema.
 *
 * Milestone 15.1 — Content Import Pipeline
 */
/**
 * Parse Markdown text into a lesson schema.
 * @param {string} markdown - Raw Markdown text
 * @param {object} meta - { title, subtitle, subjectId, chapterId }
 * @returns {object} Lesson schema with blocks array
 */
export function parseMarkdown(markdown, meta = {}) {
  if (!markdown || !markdown.trim()) {
    return { title: meta.title || "", subtitle: meta.subtitle || "", blocks: [], errors: ["No content"] };
  }

  const lines = markdown.split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    // Skip empty lines
    if (!line) { i++; continue; }

    // Quiz reference: [quiz:mode=chapter&subject=gor&chapter=g3]
    const quizMatch = line.match(/^\[quiz:(.+)\]$/);
    if (quizMatch) {
      const params = new URLSearchParams(quizMatch[1]);
      blocks.push({
        type: "quizRef",
        props: {
          mode: params.get("mode") || "chapter",
          subjectId: params.get("subject") || "",
          chapterId: params.get("chapter") || null,
        },
      });
      i++;
      continue;
    }

    // Headings: ## or ###
    const headingMatch = line.match(/^(#{2,3})\s+(.+)/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      blocks.push({ type: "heading", props: { level, text: headingMatch[2] } });
      i++;
      continue;
    }

    // Definition: > **Term:** definition
    const defMatch = line.match(/^>\s+\*\*(.+?)\*\*:\s*(.+)/);
    if (defMatch) {
      blocks.push({ type: "definition", props: { term: defMatch[1], definition: defMatch[2] } });
      i++;
      continue;
    }

    // Teacher Tip: > 💡 or > **Tip:**
    const tipMatch = line.match(/^>\s*(?:💡|\*\*Tip:\*\*)\s*(.+)/);
    if (tipMatch) {
      blocks.push({ type: "tip", props: { text: tipMatch[1] } });
      i++;
      continue;
    }

    // Important: > ⚠️ or > **Important:**
    const importantMatch = line.match(/^>\s*(?:⚠️|\*\*Important:\*\*)\s*(.+)/);
    if (importantMatch) {
      blocks.push({ type: "important", props: { text: importantMatch[1] } });
      i++;
      continue;
    }

    // Warning: > ⚠️ ข้อควรระวัง or > **Warning:**
    const warningMatch = line.match(/^>\s*(?:⚠️\s*ข้อควรระวัง|\*\*Warning:\*\*)\s*(.+)/);
    if (warningMatch) {
      blocks.push({ type: "warning", props: { text: warningMatch[1] } });
      i++;
      continue;
    }

    // Summary: > ✅ or > **Summary:**
    const summaryMatch = line.match(/^>\s*(?:✅|\*\*Summary:\*\*)\s*(.+)/);
    if (summaryMatch) {
      blocks.push({ type: "summary", props: { items: [summaryMatch[1]] } });
      i++;
      continue;
    }

    // Checklist: - [ ] or - [x]
    const checklistMatch = line.match(/^-\s*\[( |x)\]\s*(.+)/);
    if (checklistMatch) {
      blocks.push({
        type: "checklist",
        props: { items: [{ text: checklistMatch[2], checked: checklistMatch[1] === "x" }] },
      });
      i++;
      continue;
    }

    // Table: | header1 | header2 |
    if (line.startsWith("|") && line.endsWith("|")) {
      const tableResult = parseTable(lines, i);
      if (tableResult) {
        blocks.push({ type: "table", props: { headers: tableResult.headers, rows: tableResult.rows } });
        i = tableResult.nextIndex;
        continue;
      }
    }

    // Bullet list: - or *
    if (line.startsWith("- ") || line.startsWith("* ")) {
      const listItems = [];
      while (i < lines.length) {
        const l = lines[i].trim();
        if (l.startsWith("- ") || l.startsWith("* ")) {
          listItems.push(l.replace(/^[-*]\s+/, ""));
          i++;
        } else if (l === "") {
          i++;
          break;
        } else {
          break;
        }
      }
      blocks.push({ type: "paragraph", props: { text: listItems.map((item) => `• ${item}`).join("\n") } });
      continue;
    }

    // Regular paragraph
    const paragraphLines = [];
    while (i < lines.length) {
      const l = lines[i].trim();
      if (l === "" || l.startsWith("#") || l.startsWith("|") || l.startsWith("[") || l.startsWith(">") || l.startsWith("- ") || l.startsWith("* ")) {
        break;
      }
      paragraphLines.push(l);
      i++;
    }
    if (paragraphLines.length > 0) {
      blocks.push({ type: "paragraph", props: { text: paragraphLines.join("\n") } });
    } else {
      i++;
    }
  }

  // Build lesson schema
  const lesson = {
    title: meta.title || "",
    subtitle: meta.subtitle || "",
    blocks,
    quizRef: blocks.find((b) => b.type === "quizRef")?.props || null,
    references: meta.references || [],
    teacherNotes: meta.teacherNotes || "",
    aiSummary: null,
  };

  // Remove quizRef from blocks (it's metadata)
  lesson.blocks = lesson.blocks.filter((b) => b.type !== "quizRef");

  // Validate
  const validation = validateSchema(lesson);

  return { ...lesson, errors: validation.errors, warnings: validation.warnings };
}

/**
 * Parse a Markdown table.
 */
function parseTable(lines, startIndex) {
  const headerLine = lines[startIndex].trim();
  const headers = headerLine.split("|").filter(Boolean).map((h) => h.trim());
  if (headers.length === 0) return null;

  // Skip separator line (|---|---|)
  let i = startIndex + 1;
  if (i < lines.length && lines[i].trim().match(/^[\s|:-]+$/)) {
    i++;
  }

  const rows = [];
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line.startsWith("|")) break;
    const cells = line.split("|").filter(Boolean).map((c) => c.trim());
    if (cells.length > 0) {
      rows.push(cells);
    }
    i++;
  }

  return { headers, rows, nextIndex: i };
}

/**
 * Validate lesson schema against LessonRenderer expectations.
 * @param {object} lesson
 * @returns {{ valid: boolean, errors: string[], warnings: string[] }}
 */
export function validateSchema(lesson) {
  const errors = [];
  const warnings = [];
  const validTypes = ["heading", "paragraph", "definition", "example", "important", "warning", "tip", "summary", "checklist", "table"];

  if (!lesson.title) {
    warnings.push("Lesson has no title");
  }

  if (!lesson.blocks || lesson.blocks.length === 0) {
    errors.push("Lesson has no content blocks");
    return { valid: false, errors, warnings };
  }

  lesson.blocks.forEach((block, i) => {
    if (!block.type) {
      errors.push(`Block ${i}: missing type`);
      return;
    }
    if (!validTypes.includes(block.type)) {
      errors.push(`Block ${i}: unknown type "${block.type}"`);
    }
    if (!block.props || Object.keys(block.props).length === 0) {
      warnings.push(`Block ${i} (${block.type}): no props`);
    }
  });

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Convert a lesson schema back to Markdown (for export).
 * @param {object} lesson
 * @returns {string}
 */
export function schemaToMarkdown(lesson) {
  if (!lesson || !lesson.blocks) return "";

  const lines = [];

  if (lesson.title) {
    lines.push(`# ${lesson.title}`);
    lines.push("");
  }
  if (lesson.subtitle) {
    lines.push(`> ${lesson.subtitle}`);
    lines.push("");
  }

  lesson.blocks.forEach((block) => {
    switch (block.type) {
      case "heading":
        lines.push(`${"#".repeat(block.props.level)} ${block.props.text}`);
        lines.push("");
        break;
      case "paragraph":
        lines.push(block.props.text);
        lines.push("");
        break;
      case "definition":
        lines.push(`> **${block.props.term}:** ${block.props.definition}`);
        lines.push("");
        break;
      case "tip":
        lines.push(`> 💡 ${block.props.text}`);
        lines.push("");
        break;
      case "important":
        lines.push(`> ⚠️ ${block.props.text}`);
        lines.push("");
        break;
      case "warning":
        lines.push(`> ⚠️ ข้อควรระวัง ${block.props.text}`);
        lines.push("");
        break;
      case "summary":
        if (block.props.items) {
          block.props.items.forEach((item) => {
            lines.push(`> ✅ ${item}`);
          });
        }
        lines.push("");
        break;
      case "checklist":
        if (block.props.items) {
          block.props.items.forEach((item) => {
            lines.push(`- [${item.checked ? "x" : " "}] ${item.text}`);
          });
        }
        lines.push("");
        break;
      case "table":
        if (block.props.headers) {
          lines.push(`| ${block.props.headers.join(" | ")} |`);
          lines.push(`| ${block.props.headers.map(() => "---").join(" | ")} |`);
          if (block.props.rows) {
            block.props.rows.forEach((row) => {
              lines.push(`| ${row.join(" | ")} |`);
            });
          }
          lines.push("");
        }
        break;
      case "example":
        lines.push(`> 📝 ${block.props.title || "ตัวอย่าง"}`);
        lines.push(`> ${block.props.content}`);
        lines.push("");
        break;
    }
  });

  if (lesson.quizRef) {
    const params = new URLSearchParams();
    if (lesson.quizRef.mode) params.set("mode", lesson.quizRef.mode);
    if (lesson.quizRef.subjectId) params.set("subject", lesson.quizRef.subjectId);
    if (lesson.quizRef.chapterId) params.set("chapter", lesson.quizRef.chapterId);
    lines.push(`[quiz:${params.toString()}]`);
    lines.push("");
  }

  return lines.join("\n");
}