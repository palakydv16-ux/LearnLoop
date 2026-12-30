import { useMemo, useRef } from 'react';

const KEYWORDS = {
  javascript: /\b(const|let|var|function|return|if|else|for|while|break|continue|class|new|true|false|null|undefined|async|await|try|catch|throw|import|export|of|in)\b/g,
  python: /\b(def|return|if|elif|else|for|while|break|continue|class|import|from|as|True|False|None|and|or|not|in|is|try|except|pass|lambda|with|yield)\b/g,
  cpp: /\b(int|long|double|float|char|bool|void|string|vector|map|unordered_map|set|queue|stack|auto|const|return|if|else|for|while|class|struct|public|private|using|namespace|std|true|false|nullptr|include)\b/g,
  java: /\b(public|private|protected|class|static|void|int|long|double|float|boolean|char|String|new|return|if|else|for|while|break|continue|import|try|catch|true|false|null|final|extends|implements)\b/g,
};

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightCode(code = '', language = 'python') {
  const escaped = escapeHtml(code);
  const kw = KEYWORDS[language] || KEYWORDS.python;
  // Single-pass tokenizer-style regex for comments, strings, numbers, and keywords
  const commentPat = language === 'python' ? '(#[^\\n]*)' : '(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)';
  const master = new RegExp(`${commentPat}|("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*')|(\\b\\d+\\b)|(${kw.source})`, 'g');

  return escaped.replace(master, (match, comment, str, num, keyword) => {
    if (comment) return `<span style="color:#A391BF;font-style:italic">${comment}</span>`;
    if (str) return `<span style="color:#7FD1B9">${str}</span>`;
    if (num) return `<span style="color:#E7B874">${num}</span>`;
    if (keyword) return `<span style="color:#D6BFFF;font-weight:600">${keyword}</span>`;
    return match;
  });
}

export function CodeEditor({ value = '', onChange, language = 'python', height = 340 }) {
  const preRef = useRef(null);
  const lineRef = useRef(null);

  const lines = useMemo(() => Math.max(1, value.split('\n').length), [value]);
  const highlighted = useMemo(() => highlightCode(value, language), [value, language]);

  const handleScroll = (e) => {
    if (preRef.current) {
      preRef.current.scrollTop = e.target.scrollTop;
      preRef.current.scrollLeft = e.target.scrollLeft;
    }
    if (lineRef.current) {
      lineRef.current.scrollTop = e.target.scrollTop;
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart, selectionEnd } = e.target;
      const indent = language === 'python' ? '    ' : '  ';
      const next = value.slice(0, selectionStart) + indent + value.slice(selectionEnd);
      onChange?.(next);
      requestAnimationFrame(() => {
        e.target.selectionStart = e.target.selectionEnd = selectionStart + indent.length;
      });
    }
  };

  return (
    <div className="rounded-xl overflow-hidden border border-[#382451] bg-[#1E1133]">
      <div className="flex items-center justify-between px-4 py-2 bg-[#24143D] border-b border-white/10 text-[11px] font-medium text-white/75">
        <span className="uppercase tracking-wider">{language}</span>
        <span>Tab to indent · Monospace editor</span>
      </div>

      <div className="relative flex font-mono text-[13px] leading-6" style={{ height }}>
        {/* Line numbers */}
        <div
          ref={lineRef}
          aria-hidden="true"
          className="w-11 shrink-0 py-3 pr-2.5 text-right select-none overflow-hidden bg-[#180D29] text-[#8C7CA6] border-r border-white/5"
        >
          {Array.from({ length: lines }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        {/* Highlighted underlay + transparent textarea */}
        <div className="relative flex-1 overflow-hidden">
          <pre
            ref={preRef}
            aria-hidden="true"
            className="absolute inset-0 m-0 p-3 whitespace-pre overflow-hidden pointer-events-none text-[#F5F1FA]"
            dangerouslySetInnerHTML={{ __html: highlighted + '\n' }}
          />
          <textarea
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            placeholder={`// Write your ${language.toUpperCase()} solution here...`}
            className="absolute inset-0 w-full h-full p-3 bg-transparent text-transparent caret-white resize-none outline-none whitespace-pre overflow-auto selection:bg-[#6941A5]/40"
          />
        </div>
      </div>
    </div>
  );
}
