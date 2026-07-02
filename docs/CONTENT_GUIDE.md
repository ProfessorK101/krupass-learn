# Content Style Guide

## Writing Standards

### Language
- Write in **formal Thai** (ภาษาไทยทางการ) suitable for government exam preparation
- Use polite, clear, and precise language
- Avoid colloquialisms, slang, or overly casual expressions
- Define technical terms in Thai first, with English in parentheses when first introduced

### Tone
- **Teacher tone**: Supportive, encouraging, and authoritative
- Use "คุณ" when addressing the learner
- Explain concepts as if teaching a classroom
- Include memory aids (mnemonics) and real-world analogies

### Formatting
- Thai text: Use `Sarabun` or `Noto Sans Thai` font family
- Body text: 16px, line-height 1.9
- Headings: Bold, clear hierarchy (h2 → h3)
- Lists: Use bullet points for unordered, numbers for sequential steps

---

## Lesson Structure

Every lesson follows a **5-difficulty-level structure**:

| Level | Label | Purpose | Length |
|-------|-------|---------|--------|
| Quick | สรุปกระชับ | One-paragraph summary, TL;DR | 1-3 sentences |
| Easy | พื้นฐาน | Foundation knowledge, background | 3-5 paragraphs |
| Medium | มาตราสำคัญ + ออกสอบบ่อย | Exam-focused content, key sections | 5-8 paragraphs |
| Hard | จุดสับสน + ข้อยกเว้น | Tricky points, exceptions, edge cases | 3-5 paragraphs |
| Tip | เทคนิคจำ | Memory techniques, mnemonics | 1-3 short items |

### Writing Order
1. Write **Quick** first (the core takeaway)
2. Write **Easy** (build foundation)
3. Write **Medium** (exam-relevant depth)
4. Write **Hard** (warn about pitfalls)
5. Write **Tip** (memorization help)

---

## Heading Hierarchy

```
Lesson Title (h1) — จาก StudyView
├── 📌 สรุปกระชับ (h2)
├── 🟢 พื้นฐาน (h2)
│   └── หัวข้อย่อย (h3)
├── 🟡 มาตราสำคัญ + ออกสอบบ่อย (h2)
│   ├── มาตรา X (h3)
│   └── มาตรา Y (h3)
├── 🔴 จุดสับสน + ข้อยกเว้น (h2)
│   └── จุดที่ 1 (h3)
└── 💡 เทคนิคจำ (h2)
```

### Rules
- Only one `<h1>` per page (the lesson title)
- Section headers use `<h2>` with emoji prefix
- Subsections use `<h3>` 
- Never skip a heading level (h1 → h3 without h2 is invalid)

---

## Difficulty Rules

### Quick (สรุปกระชับ)
- **What**: The absolute minimum the learner must remember
- **Format**: 1-3 short sentences
- **Example**: "กฎหมายนี้กำหนดว่า ราชการไทยแบ่งเป็น 3 ส่วน คือ ส่วนกลาง ส่วนภูมิภาค และส่วนท้องถิ่น"
- **Do NOT**: Include detailed exceptions or citations

### Easy (พื้นฐาน)
- **What**: Background knowledge needed to understand the topic
- **Format**: 3-5 paragraphs, simple language
- **Example**: "ราชการไทยมีวิวัฒนาการมาจากสมัยสุโขทัย..."
- **Do NOT**: Include obscure details or rarely-tested content

### Medium (ออกสอบบ่อย)
- **What**: The most frequently tested content in exams
- **Format**: 5-8 paragraphs, moderate detail
- **Example**: "มาตรา 10 ว่าด้วยเรื่อง... ซึ่งออกสอบบ่อยในรูปแบบ..."
- **DO**: Include specific article numbers, key phrases
- **DO**: Explain why this content appears frequently in exams

### Hard (จุดสับสน)
- **What**: Points where learners commonly make mistakes
- **Format**: 3-5 paragraphs, contrastive examples
- **Example**: "หลายคนสับสนระหว่างมาตรา 10 และมาตรา 11..."
- **DO**: Show wrong vs. correct comparisons
- **DO**: Explain the reasoning behind common mistakes

### Tip (เทคนิคจำ)
- **What**: Memory aids, mnemonics, shortcuts
- **Format**: Short, actionable items
- **Example**: "จำว่า 'ก ล ท' = กลาง, ภูมิภาค, ท้องถิ่น"
- **DO**: Use rhymes, acronyms, or visual associations
- **DO**: Keep it fun and memorable

---

## Teacher Tone

### DO
- ✅ "คุณควรจำไว้ว่า..."
- ✅ "ที่สำคัญคือ..."
- ✅ "หลายคนอาจสงสัยว่า..."
- ✅ "ข้อควรระวังคือ..."
- ✅ "ลองดูตัวอย่างนี้..."

### DON'T
- ❌ "คุณโง่ถ้าไม่เข้าใจ..."
- ❌ "เรื่องนี้ง่ายมาก..."
- ❌ "ใครๆ ก็รู้ว่า..."
- ❌ ไม่ต้องอธิบายก็เข้าใจ..."

### Encouragement
- "ไม่ต้องกังวลถ้ายังจำไม่ได้ — เทคนิคจำจะช่วยคุณ"
- "ลองทำแบบทดสอบเพื่อวัดความเข้าใจ"
- "คุณทำได้! ค่อยๆ เรียนรู้ทีละขั้น"

---

## Summary Format

Each lesson automatically generates a summary from the **Quick** section. For manual summaries:

- 3-5 bullet points maximum
- Each point: 1 line, key takeaway
- Start with action verbs in Thai (รู้ว่า, เข้าใจว่า, สามารถ...ได้)
- Example:
  ```
  ✅ สรุป
  • รู้ว่าโครงสร้างราชการไทยแบ่งเป็น 3 ส่วน
  • เข้าใจความแตกต่างระหว่างส่วนกลางและส่วนภูมิภาค
  • สามารถแยกแยะอำนาจหน้าที่ของแต่ละส่วนได้
  ```

---

## Block Components Reference

| Component | Type | When to Use |
|-----------|------|-------------|
| `HeadingBlock` | `heading` | Section titles, level 2 or 3 |
| `ParagraphBlock` | `paragraph` | Body text, explanations |
| `DefinitionBox` | `definition` | Key terms with definitions |
| `ExampleBox` | `example` | Worked examples, case studies |
| `ImportantNote` | `important` | Critical information, warnings |
| `WarningBox` | `warning` | Common mistakes to avoid |
| `TeacherTip` | `tip` | Memory techniques, test strategies |
| `SummaryCard` | `summary` | End-of-lesson recap bullet points |
| `Checklist` | `checklist` | Learning objectives checklist |
| `TableBlock` | `table` | Comparative data, structured info |

---

## JSON Schema Example

```json
{
  "title": "พระราชบัญญัติระเบียบบริหารราชการแผ่นดิน",
  "subtitle": "มาตรา 10-15",
  "blocks": [
    {
      "type": "heading",
      "props": { "level": 2, "text": "📌 สรุปกระชับ" }
    },
    {
      "type": "paragraph",
      "props": { "text": "กฎหมายนี้กำหนดโครงสร้าง..." }
    },
    {
      "type": "definition",
      "props": { "term": "ราชการส่วนกลาง", "definition": "..." }
    },
    {
      "type": "important",
      "props": { "text": "มาตรา 10 เป็นมาตราการสำคัญที่สุด..." }
    }
  ],
  "quizRef": {
    "mode": "chapter",
    "subjectId": "gor",
    "chapterId": "g3"
  },
  "references": ["พ.ร.บ. ระเบียบบริหารราชการแผ่นดิน พ.ศ. 2534"],
  "teacherNotes": "เน้นมาตรา 10, 11, 12 เพราะออกสอบบ่อย",
  "aiSummary": null
}
```

---

## Examples

### Good Lesson Example
```
📌 สรุปกระชับ
กฎหมายปกครองคือกฎหมายที่ควบคุมการบริหารราชการแผ่นดิน...

🟢 พื้นฐาน
กฎหมายปกครองมีที่มาจาก...

🟡 มาตราสำคัญ + ออกสอบบ่อย
มาตรา 5 กำหนดว่า...

🔴 จุดสับสน + ข้อยกเว้น
หลายคนสับสนระหว่างมาตรา 5 และมาตรา 6...

💡 เทคนิคจำ
จำว่า "ปกร" = ปกครอง, กระทำ, ราชการ
```

### Bad Lesson Example
```
📌 สรุปกระชับ
(ว่าง — ขาดเนื้อหา)

🟢 พื้นฐาน
เนื้อหาเยอะเกินไป ไม่มีการแบ่งย่อหน้า...

🟡 ออกสอบบ่อย
(ขาด — ข้ามระดับจากพื้นฐานไปยาก)

🔴 จุดสับสน
เนื้อหากำกวม ไม่ชัดเจน...

💡 เทคนิคจำ
ยาวเกินไป จนไม่ใช่เทคนิคจำแล้ว
```

---

## References

- Content schema: `src/services/LessonRenderer.js`
- Block components: `src/components/blocks/`
- Block renderer: `src/components/blocks/BlockRenderer.jsx`
- Reading settings: `src/features/lessons/ReadingMode.jsx`