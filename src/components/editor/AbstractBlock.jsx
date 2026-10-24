import React, { useEffect, useRef } from 'react';

const ABSTRACT_MIN = 150;
const ABSTRACT_MAX = 250;

export default function AbstractBlock({ content, onChange, onWarning }) {
  const textareaRef = useRef(null);
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [content]);

  const handleKeyDown = (e) => {
    if (e.key === '@') {
      e.preventDefault();
      onWarning('Citations are not allowed in the Abstract per IEEE standards. Place cursor in the body sections to add citations.');
    }
  };

  const getWordCountColor = () => {
    if (wordCount < ABSTRACT_MIN) return '#ff6b6b';
    if (wordCount > ABSTRACT_MAX) return '#ff9f43';
    return '#FBFF00';
  };

  const getStatus = () => {
    if (wordCount < ABSTRACT_MIN) return `${ABSTRACT_MIN - wordCount} words short`;
    if (wordCount > ABSTRACT_MAX) return `${wordCount - ABSTRACT_MAX} words over limit`;
    return 'Within IEEE limits ✓';
  };

  return (
    <div className="editor-block abstract-block">
      <div className="block-header">
        <div className="block-label">
          <span className="material-symbols-outlined">lock</span>
          ABSTRACT · IEEE REQUIRED
        </div>
        <div className="block-badge">NON-DELETABLE</div>
      </div>

      <div className="abstract-content">
        <div className="abstract-rules-banner">
          <span className="material-symbols-outlined text-sm">info</span>
          <span>IEEE Rule: Abstract must be self-contained, 150–250 words. No citations, footnotes, or figure references allowed.</span>
        </div>

        <textarea
          ref={textareaRef}
          value={content}
          onChange={e => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a concise, self-contained abstract summarizing the paper's objectives, methods, results, and conclusions..."
          className="abstract-textarea"
          rows={6}
        />

        <div className="abstract-footer">
          <div className="word-count-bar">
            <div className="word-count-track">
              <div
                className="word-count-fill"
                style={{
                  width: `${Math.min((wordCount / ABSTRACT_MAX) * 100, 100)}%`,
                  backgroundColor: getWordCountColor(),
                }}
              />
              <div className="word-count-min-marker" style={{ left: `${(ABSTRACT_MIN / ABSTRACT_MAX) * 100}%` }} />
            </div>
          </div>
          <div className="word-count-info" style={{ color: getWordCountColor() }}>
            <span className="word-count-num">{wordCount}</span>
            <span className="word-count-label">/ {ABSTRACT_MAX} words · {getStatus()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
