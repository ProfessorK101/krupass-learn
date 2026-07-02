/**
 * BlockRenderer
 *
 * Dynamic block renderer that takes a blocks array and renders
 * the appropriate component for each block type.
 *
 * Milestone 14B — Content Block Components
 */
import HeadingBlock from "./HeadingBlock.jsx";
import ParagraphBlock from "./ParagraphBlock.jsx";
import DefinitionBox from "./DefinitionBox.jsx";
import ExampleBox from "./ExampleBox.jsx";
import ImportantNote from "./ImportantNote.jsx";
import WarningBox from "./WarningBox.jsx";
import TeacherTip from "./TeacherTip.jsx";
import SummaryCard from "./SummaryCard.jsx";
import Checklist from "./Checklist.jsx";
import TableBlock from "./TableBlock.jsx";

const BLOCK_MAP = {
  heading: HeadingBlock,
  paragraph: ParagraphBlock,
  definition: DefinitionBox,
  example: ExampleBox,
  important: ImportantNote,
  warning: WarningBox,
  tip: TeacherTip,
  summary: SummaryCard,
  checklist: Checklist,
  table: TableBlock,
};

export default function BlockRenderer({ blocks = [], readingSettings = {} }) {
  if (!blocks || blocks.length === 0) return null;

  const baseStyle = {};
  if (readingSettings.fontSize) baseStyle.fontSize = readingSettings.fontSize;
  if (readingSettings.lineSpacing) baseStyle.lineHeight = readingSettings.lineSpacing;

  return (
    <div style={baseStyle}>
      {blocks.map((block, index) => {
        const Component = BLOCK_MAP[block.type];
        if (!Component) {
          console.warn(`BlockRenderer: unknown block type "${block.type}"`);
          return null;
        }
        return <Component key={index} {...block.props} style={baseStyle} />;
      })}
    </div>
  );
}