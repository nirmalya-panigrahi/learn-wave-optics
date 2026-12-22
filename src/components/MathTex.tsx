import katex from 'katex';
import {useMemo} from 'react';

interface MathTexProps {
  latex: string;
  display?: boolean;
  className?: string;
}

/**
 * Renders a LaTeX expression safely with KaTeX.
 * Uses throwOnError: false so any malformed expression falls back cleanly.
 */
export function MathTex({latex, display = false, className = ''}: MathTexProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return null;
    }
  }, [latex, display]);

  if (html === null) {
    return <span className={`font-mono text-sm ${className}`}>{latex}</span>;
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{__html: html}}
    />
  );
}

/**
 * Parses short prose strings containing inline $...$ LaTeX segments into
 * crisp mixed text and rendered KaTeX spans.
 */
export function RichMathText({text, className = ''}: {text: string; className?: string}) {
  const segments = useMemo(() => {
    const parts: {type: 'text' | 'math'; value: string}[] = [];
    const regex = /\$([^$]+)\$/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push({type: 'text', value: text.slice(lastIndex, match.index)});
      }
      parts.push({type: 'math', value: match[1]});
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) {
      parts.push({type: 'text', value: text.slice(lastIndex)});
    }
    return parts;
  }, [text]);

  return (
    <span className={className}>
      {segments.map((seg, i) =>
        seg.type === 'math' ? (
          <MathTex key={i} latex={seg.value} />
        ) : (
          <span key={i}>{seg.value}</span>
        )
      )}
    </span>
  );
}
