import React from 'react';
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Table as TableIcon,
  FileCode,
  Sparkles
} from 'lucide-react';

interface RichTextEditorToolbarProps {
  value: string;
  onChange: (newValue: string) => void;
  targetCategory?: string;
}

export const RichTextEditorToolbar: React.FC<RichTextEditorToolbarProps> = ({
  value,
  onChange,
  targetCategory = 'Product'
}) => {
  const insertText = (prefix: string, suffix: string = '', placeholder: string = '') => {
    // Basic Markdown insertion
    const current = value || '';
    const newText = current + (current.endsWith('\n') || current === '' ? '' : '\n\n') + prefix + placeholder + suffix;
    onChange(newText);
  };

  const insertSpecTemplate = () => {
    const template = `\n### Key Highlights & Features
- **Premium Build Quality**: Engineered with high-grade durable materials.
- **High Performance**: Optimized for efficiency and reliability.
- **Certified & Safe**: Fully inspected with 100% genuine quality assurance.

### Package Includes
1. 1x Primary Item
2. 1x User Manual & Quick Start Guide
3. 1x Warranty Card & Accessories\n`;
    onChange((value || '') + template);
  };

  const insertTable = () => {
    const tableTemplate = `\n| Specification | Details |
| :--- | :--- |
| Category | ${targetCategory} |
| Standard Grade | Verified Authentic |
| Warranty Coverage | Included |\n`;
    onChange((value || '') + tableTemplate);
  };

  return (
    <div className="flex items-center flex-wrap gap-1 p-2 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-t-xl text-xs text-slate-700 dark:text-slate-300">
      <button
        type="button"
        title="Bold"
        onClick={() => insertText('**', '**', 'Bold text')}
        className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer transition-colors"
      >
        <Bold className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        title="Italic"
        onClick={() => insertText('*', '*', 'Italic text')}
        className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer transition-colors"
      >
        <Italic className="w-3.5 h-3.5" />
      </button>

      <span className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1" />

      <button
        type="button"
        title="Heading 2"
        onClick={() => insertText('## ', '\n', 'Section Heading')}
        className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer transition-colors"
      >
        <Heading2 className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        title="Heading 3"
        onClick={() => insertText('### ', '\n', 'Sub-heading')}
        className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer transition-colors"
      >
        <Heading3 className="w-3.5 h-3.5" />
      </button>

      <span className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1" />

      <button
        type="button"
        title="Bullet List"
        onClick={() => insertText('- ', '\n', 'Feature item')}
        className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer transition-colors"
      >
        <List className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        title="Numbered List"
        onClick={() => insertText('1. ', '\n', 'Step item')}
        className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer transition-colors"
      >
        <ListOrdered className="w-3.5 h-3.5" />
      </button>

      <span className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1" />

      <button
        type="button"
        title="Insert Markdown Table"
        onClick={insertTable}
        className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer transition-colors flex items-center gap-1 text-[11px] font-bold"
      >
        <TableIcon className="w-3.5 h-3.5 text-amber-500" />
        <span>Table</span>
      </button>

      <button
        type="button"
        title="Insert Feature & Package Template"
        onClick={insertSpecTemplate}
        className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer transition-colors flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 ml-auto"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Insert Template</span>
      </button>
    </div>
  );
};
