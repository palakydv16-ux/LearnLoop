import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Code,
  Heading3,
  Italic,
  List,
  ListOrdered,
  RemoveFormatting,
  Underline,
} from 'lucide-react';

export function RichTextEditor({
  value = '',
  onChange,
  placeholder = 'Structure your answer clearly with definitions, reasoning, and examples...',
  minHeight = 190,
}) {
  const editorRef = useRef(null);
  const [wordCount, setWordCount] = useState(0);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== value) {
      el.innerHTML = value;
    }
    const plain = (el.innerText || '').trim();
    setWordCount(plain ? plain.split(/\s+/).length : 0);
  }, [value]);

  const exec = (cmd, arg = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    const html = editorRef.current?.innerHTML || '';
    const plain = (editorRef.current?.innerText || '').trim();
    setWordCount(plain ? plain.split(/\s+/).length : 0);
    onChange?.(html, plain);
  };

  const handleInput = () => {
    const el = editorRef.current;
    const html = el?.innerHTML || '';
    const plain = (el?.innerText || '').trim();
    setWordCount(plain ? plain.split(/\s+/).length : 0);
    onChange?.(html, plain);
  };

  const tools = [
    { icon: Bold, label: 'Bold', action: () => exec('bold') },
    { icon: Italic, label: 'Italic', action: () => exec('italic') },
    { icon: Underline, label: 'Underline', action: () => exec('underline') },
    { icon: Heading3, label: 'Heading', action: () => exec('formatBlock', '<h3>') },
    { icon: List, label: 'Bullet list', action: () => exec('insertUnorderedList') },
    { icon: ListOrdered, label: 'Numbered list', action: () => exec('insertOrderedList') },
    { icon: Code, label: 'Code / Pseudocode block', action: () => exec('formatBlock', '<pre>') },
    { icon: RemoveFormatting, label: 'Clear formatting', action: () => exec('removeFormat') },
  ];

  return (
    <div className="rounded-xl border border-[#DFD4F0] bg-white overflow-hidden focus-within:border-[#6941A5] focus-within:ring-2 focus-within:ring-[#6941A5]/15 transition">
      <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 bg-[#F5F1FA] border-b border-[#EAE1F7]">
        <div className="flex flex-wrap items-center gap-0.5">
          {tools.map(({ icon: Icon, label, action }) => (
            <button
              key={label}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                action();
              }}
              title={label}
              aria-label={label}
              className="p-1.5 rounded-md text-[#382451] hover:bg-[#D6BFFF] hover:text-[#24143D] transition"
            >
              <Icon className="w-4 h-4" />
            </button>
          ))}
        </div>
        <span className="text-[11px] font-medium text-[#5A467A] pr-1">
          {wordCount} {wordCount === 1 ? 'word' : 'words'}
        </span>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        data-placeholder={placeholder}
        style={{ minHeight }}
        className="ll-rte-content px-4 py-3 text-sm text-[#24143D] leading-relaxed outline-none overflow-y-auto max-h-96"
      />
    </div>
  );
}
