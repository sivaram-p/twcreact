import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

export default function BodySection({ section, references, onChange, onDelete, onMoveUp, onMoveDown, isFirst, isLast, onInsertCitation, figures, tables, equations }) {
  const [showCitationPicker, setShowCitationPicker] = useState(false);
  const [citationSearch, setCitationSearch] = useState('');
  const [cursorPos, setCursorPos] = useState(null);
  const [pickerPos, setPickerPos] = useState({ top: 0, left: 0, width: 520 });
  const textareaRef = useRef(null);
  const pickerRef = useRef(null);
  const citeBtnRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.max(200, textareaRef.current.scrollHeight) + 'px';
    }
  }, [section.content]);

  // Close picker on outside click
  useEffect(() => {
    if (!showCitationPicker) return;
    const handler = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target) &&
          citeBtnRef.current && !citeBtnRef.current.contains(e.target)) {
        setShowCitationPicker(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showCitationPicker]);

  const computePickerPos = (anchorEl) => {
    const el = anchorEl || citeBtnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pickerH = 290;
    const pickerW = Math.min(520, window.innerWidth - 16);
    const spaceBelow = window.innerHeight - rect.bottom - 8;
    const top = spaceBelow >= pickerH ? rect.bottom + 6 : rect.top - pickerH - 6;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - pickerW - 8));
    setPickerPos({ top, left, width: pickerW });
  };

  const openPicker = (anchorEl) => {
    setCursorPos(textareaRef.current?.selectionStart ?? section.content.length);
    computePickerPos(anchorEl);
    setShowCitationPicker(true);
    setCitationSearch('');
  };

  const handleKeyDown = (e) => {
    if (e.key === '@') {
      e.preventDefault();
      openPicker(textareaRef.current);
    }
  };

  const insertCitation = (ref) => {
    const tag = `[${ref.index}]`;
    const pos = cursorPos ?? section.content.length;
    const newContent = section.content.slice(0, pos) + tag + section.content.slice(pos);
    onChange({ ...section, content: newContent });
    setShowCitationPicker(false);
    onInsertCitation(ref.id);
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(pos + tag.length, pos + tag.length);
      }
    }, 50);
  };

  const filteredRefs = references.filter(r =>
    !citationSearch ||
    r.authors?.toLowerCase().includes(citationSearch.toLowerCase()) ||
    r.title?.toLowerCase().includes(citationSearch.toLowerCase()) ||
    r.year?.toString().includes(citationSearch)
  );

  const assetButtons = [
    { icon: 'image',       label: 'Figure',   action: () => onChange({ ...section, content: section.content + `\n\n[FIG_PLACEHOLDER: Fig. ${(figures?.length || 0) + 1}]` }) },
    { icon: 'table_chart', label: 'Table',    action: () => onChange({ ...section, content: section.content + `\n\n[TABLE_PLACEHOLDER: TABLE ${toRoman((tables?.length || 0) + 1)}]` }) },
    { icon: 'bar_chart',   label: 'Graph',    action: () => onChange({ ...section, content: section.content + `\n\n[GRAPH_PLACEHOLDER: Graph ${(figures?.length || 0) + 1}]` }) },
    { icon: 'functions',   label: 'Equation', action: () => onChange({ ...section, content: section.content + `\n\n[EQ_PLACEHOLDER: Eq. ${(equations?.length || 0) + 1}]` }) },
  ];

  // Citation picker rendered via portal to escape backdrop-filter/overflow:hidden stacking context
  const citationPickerPortal = showCitationPicker && createPortal(
    <div
      ref={pickerRef}
      className="citation-picker"
      style={{
        position: 'fixed',
        top: `${pickerPos.top}px`,
        left: `${pickerPos.left}px`,
        width: `${pickerPos.width}px`,
        zIndex: 9999,
      }}
    >
      <div className="citation-picker-header">
        <span className="material-symbols-outlined">search</span>
        <input
          autoFocus
          type="text"
          value={citationSearch}
          onChange={e => setCitationSearch(e.target.value)}
          placeholder={references.length === 0 ? 'No references added yet…' : 'Search by author, title, or year…'}
          className="citation-search-input"
        />
        <button onClick={() => setShowCitationPicker(false)} className="citation-close-btn">
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>
      <div className="citation-list">
        {references.length === 0 ? (
          <div className="citation-empty">
            Add references in the References block first, then cite them here with @
          </div>
        ) : filteredRefs.length === 0 ? (
          <div className="citation-empty">No matches — try a different search term</div>
        ) : (
          filteredRefs.map(ref => (
            <button key={ref.id} className="citation-item" onClick={() => insertCitation(ref)}>
              <span className="citation-num">[{ref.index}]</span>
              <div className="citation-meta">
                <div className="citation-authors">{ref.authors || '—'}</div>
                <div className="citation-title">"{ref.title || 'Untitled'}"</div>
                <div className="citation-year">{[ref.journal, ref.year].filter(Boolean).join(' · ')}</div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>,
    document.body
  );

  return (
    <div className="editor-block body-section" id={`section-${section.id}`}>
      <div className="block-header">
        <div className="block-label">
          <span className="material-symbols-outlined">subject</span>
          <input
            type="text"
            value={section.title}
            onChange={e => onChange({ ...section, title: e.target.value })}
            className="section-title-input"
            placeholder="Section Title (e.g., Introduction)"
          />
        </div>
        <div className="section-controls">
          <button className="section-ctrl-btn" onClick={onMoveUp} disabled={isFirst} title="Move Up">
            <span className="material-symbols-outlined">arrow_upward</span>
          </button>
          <button className="section-ctrl-btn" onClick={onMoveDown} disabled={isLast} title="Move Down">
            <span className="material-symbols-outlined">arrow_downward</span>
          </button>
          <button className="section-ctrl-btn danger" onClick={onDelete} title="Delete Section">
            <span className="material-symbols-outlined">delete</span>
          </button>
        </div>
      </div>

      <div className="section-toolbar">
        <div className="section-tools-left">
          {assetButtons.map(btn => (
            <button key={btn.label} className="asset-tool-btn" onClick={btn.action} title={`Insert ${btn.label}`}>
              <span className="material-symbols-outlined">{btn.icon}</span>
              <span>{btn.label}</span>
            </button>
          ))}
        </div>
        <button
          ref={citeBtnRef}
          className="cite-btn"
          onClick={() => openPicker(citeBtnRef.current)}
        >
          <span className="material-symbols-outlined">format_quote</span>
          Add Citation <kbd>@</kbd>
        </button>
      </div>

      <div className="section-editor-wrap">
        <textarea
          ref={textareaRef}
          value={section.content}
          onChange={e => onChange({ ...section, content: e.target.value })}
          onKeyDown={handleKeyDown}
          placeholder={`Write content for "${section.title}"...\n\nType @ to insert a citation from your reference bank.`}
          className="section-textarea"
        />
      </div>

      {citationPickerPortal}
    </div>
  );
}

function toRoman(num) {
  const vals = [10, 9, 5, 4, 1];
  const syms = ['X', 'IX', 'V', 'IV', 'I'];
  let res = '';
  for (let i = 0; i < vals.length; i++) {
    while (num >= vals[i]) { res += syms[i]; num -= vals[i]; }
  }
  return res;
}
