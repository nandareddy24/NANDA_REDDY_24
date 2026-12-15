"use client";

import { useRef } from "react";
import { Heading2, Heading3, List, Link as LinkIcon, Bold } from "lucide-react";

interface RichTextHelperProps {
  value: string;
  onChange: (val: string) => void;
  rows?: number;
  placeholder?: string;
}

export function RichTextHelper({
  value,
  onChange,
  rows = 6,
  placeholder,
}: RichTextHelperProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const insertSnippet = (prefix: string, suffix = "") => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || "text";
    const next = value.slice(0, start) + prefix + selected + suffix + value.slice(end);
    onChange(next);
    setTimeout(() => {
      el.focus();
    }, 0);
  };

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 border-b border-[var(--border)] px-2.5 py-1.5 bg-[var(--surface)]">
        <button
          type="button"
          onClick={() => insertSnippet("\n## ", "")}
          title="Heading 2"
          className="p-1.5 rounded-lg hover:bg-[var(--bg)] text-xs text-[var(--text-secondary)] hover:text-[var(--accent)]"
        >
          <Heading2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => insertSnippet("\n### ", "")}
          title="Heading 3"
          className="p-1.5 rounded-lg hover:bg-[var(--bg)] text-xs text-[var(--text-secondary)] hover:text-[var(--accent)]"
        >
          <Heading3 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => insertSnippet("**", "**")}
          title="Bold"
          className="p-1.5 rounded-lg hover:bg-[var(--bg)] text-xs text-[var(--text-secondary)] hover:text-[var(--accent)]"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => insertSnippet("\n1. ", "")}
          title="Numbered List"
          className="p-1.5 rounded-lg hover:bg-[var(--bg)] text-xs text-[var(--text-secondary)] hover:text-[var(--accent)]"
        >
          <List className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => insertSnippet("[", "](https://)")}
          title="Link"
          className="p-1.5 rounded-lg hover:bg-[var(--bg)] text-xs text-[var(--text-secondary)] hover:text-[var(--accent)]"
        >
          <LinkIcon className="w-3.5 h-3.5" />
        </button>
      </div>
      <textarea
        ref={ref}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent px-3.5 py-2.5 text-sm outline-none resize-y"
      />
    </div>
  );
}
