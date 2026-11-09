import React, { useState, useEffect, useCallback, useRef } from 'react';
import MetadataBlock from '../components/editor/MetadataBlock';
import AbstractBlock from '../components/editor/AbstractBlock';
import BodySection from '../components/editor/BodySection';
import ReferencesBlock from '../components/editor/ReferencesBlock';
import FigureModal from '../components/editor/FigureModal';
import TableModal from '../components/editor/TableModal';
import GraphModal from '../components/editor/GraphModal';
import EquationModal from '../components/editor/EquationModal';

// ─── Initial State ───────────────────────────────────────────────────────────
const INITIAL_METADATA = {
  title: '',
  authors: [{ id: 1, name: '', affiliation: '', email: '' }],
  keywords: '',
};

const INITIAL_SECTIONS = [
  { id: 1, title: 'Introduction', content: '' },
  { id: 2, title: 'Methodology', content: '' },
  { id: 3, title: 'Results', content: '' },
  { id: 4, title: 'Conclusion', content: '' },
];

const SECTION_TEMPLATES = ['Introduction', 'Related Work', 'Methodology', 'Results', 'Discussion', 'Conclusion', 'Acknowledgments', 'Custom Section'];

// ─── Utility ─────────────────────────────────────────────────────────────────
function toRoman(num) {
  const vals = [10, 9, 5, 4, 1];
  const syms = ['X', 'IX', 'V', 'IV', 'I'];
  let res = '';
  for (let i = 0; i < vals.length; i++) {
    while (num >= vals[i]) { res += syms[i]; num -= vals[i]; }
  }
  return res;
}

export default function DocumentEditor() {
  const [metadata, setMetadata] = useState(INITIAL_METADATA);
  const [abstract, setAbstract] = useState('');
  const [sections, setSections] = useState(INITIAL_SECTIONS);
  const [references, setReferences] = useState([]);
  const [usedCitations, setUsedCitations] = useState([]);
  const [savingStatus, setSavingStatus] = useState('All changes saved');
  const [toast, setToast] = useState(null);
  const [activeBlock, setActiveBlock] = useState('block-metadata');

  // Modal states
  const [figureModal, setFigureModal] = useState({ open: false });
  const [tableModal, setTableModal] = useState({ open: false });
  const [graphModal, setGraphModal] = useState({ open: false });
  const [equationModal, setEquationModal] = useState({ open: false });
  const [activeWarning, setActiveWarning] = useState(null);

  // Export panel
  const [showExportPanel, setShowExportPanel] = useState(false);
  const [exportMode, setExportMode] = useState(null); // 'web' | 'pdf'

  // Add section panel
  const [showAddSection, setShowAddSection] = useState(false);

  // ─── Autosave ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const timer = setTimeout(() => {
      setSavingStatus('Saving...');
      setTimeout(() => setSavingStatus(`Saved at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`), 800);
    }, 3000);
    return () => clearTimeout(timer);
  }, [metadata, abstract, sections, references]);

  // ─── Citation Tracking ────────────────────────────────────────────────────
  useEffect(() => {
    const allText = sections.map(s => s.content).join(' ');
    const cited = references.filter(ref => {
      return allText.includes(`[${ref.index}]`);
    }).map(r => r.id);
    setUsedCitations(cited);
  }, [sections, references]);

  // ─── Scroll-spy ─────────────────────────────────────────────────────────
  // rootMargin: top=-116px hides everything above the sticky headers;
  // bottom=-50% means only the block in the top half of the remaining space is active.
  useEffect(() => {
    const ids = ['block-metadata', 'block-abstract', ...sections.map(s => `section-${s.id}`), 'block-references'];
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) setActiveBlock(visible[0].target.id);
      },
      { root: null, rootMargin: '-120px 0px -45% 0px', threshold: 0 }
    );
    const t = setTimeout(() => {
      ids.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el); });
    }, 150);
    return () => { obs.disconnect(); clearTimeout(t); };
  }, [sections]);

  // ─── Scroll-to (scroll-margin-top CSS handles sticky header offset) ──────
  const scrollToBlock = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    // scrollIntoView respects scroll-margin-top set on the element in CSS
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ─── Section Ops ─────────────────────────────────────────────────────────
  const addSection = (title) => {
    setSections(prev => [...prev, { id: Date.now(), title, content: '' }]);
    setShowAddSection(false);
  };

  const updateSection = (updated) => {
    setSections(prev => prev.map(s => s.id === updated.id ? updated : s));
  };

  const deleteSection = (id) => {
    if (sections.length <= 1) { showToast('Must have at least one body section.', 'warn'); return; }
    setSections(prev => prev.filter(s => s.id !== id));
  };

  const moveSection = (id, dir) => {
    setSections(prev => {
      const idx = prev.findIndex(s => s.id === id);
      const newIdx = idx + dir;
      if (newIdx < 0 || newIdx >= prev.length) return prev;
      const arr = [...prev];
      [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
      return arr;
    });
  };

  // ─── References Ops ───────────────────────────────────────────────────────
  const handleReferencesChange = (updated) => {
    setReferences(updated);
    // Reindex references in text
    const oldRefs = references;
    setSections(prev => prev.map(s => {
      let content = s.content;
      updated.forEach((ref, i) => {
        const old = oldRefs.find(r => r.id === ref.id);
        if (old && old.index !== ref.index) {
          content = content.replaceAll(`[${old.index}]`, `[${ref.index}]`);
        }
      });
      return { ...s, content };
    }));
  };

  // ─── Toast ────────────────────────────────────────────────────────────────
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ─── Export ───────────────────────────────────────────────────────────────
  const handleExport = (mode) => {
    const uncited = references.filter(r => !usedCitations.includes(r.id));
    if (uncited.length > 0) {
      showToast(`⚠ ${uncited.length} uncited reference(s). Resolve before export.`, 'warn');
    }
    setExportMode(mode);
    setShowExportPanel(true);
  };

  // ─── Word counts ──────────────────────────────────────────────────────────
  const totalWords = [abstract, ...sections.map(s => s.content)]
    .join(' ').trim().split(/\s+/).filter(Boolean).length;

  const uncitedCount = references.filter(r => !usedCitations.includes(r.id)).length;

  return (
    <div className="ieee-editor-root">
      {/* ── Toast ── */}
      {toast && (
        <div className={`editor-toast ${toast.type}`}>
          <span className="material-symbols-outlined">
            {toast.type === 'warn' ? 'warning' : 'check_circle'}
          </span>
          {toast.msg}
        </div>
      )}

      {/* ── Warning Banner (for abstract rule violations) ── */}
      {activeWarning && (
        <div className="ieee-warning-banner">
          <span className="material-symbols-outlined">gavel</span>
          <span>{activeWarning}</span>
          <button onClick={() => setActiveWarning(null)}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      )}

      {/* ── Top Toolbar ── */}
      <div className="editor-topbar">
        <div className="topbar-left">
          <div className="topbar-logo">
            <span className="material-symbols-outlined">description</span>
            <span>IEEE Paper Editor</span>
          </div>
          <div className="topbar-status">
            <span className="status-dot" />
            <span>{savingStatus}</span>
          </div>
        </div>
        <div className="topbar-stats">
          <div className="stat-chip">
            <span className="material-symbols-outlined">text_fields</span>
            {totalWords.toLocaleString()} words
          </div>
          <div className="stat-chip">
            <span className="material-symbols-outlined">menu_book</span>
            {references.length} refs
          </div>
          {uncitedCount > 0 && (
            <div className="stat-chip warn">
              <span className="material-symbols-outlined">warning</span>
              {uncitedCount} uncited
            </div>
          )}
        </div>
        <div className="topbar-actions">
          {/* Sidebar Tool Tray triggers */}
          <button className="tray-trigger-btn" onClick={() => setFigureModal({ open: true })} title="Insert Figure">
            <span className="material-symbols-outlined">image</span>
            <span>Figure</span>
          </button>
          <button className="tray-trigger-btn" onClick={() => setTableModal({ open: true })} title="Insert Table">
            <span className="material-symbols-outlined">table_chart</span>
            <span>Table</span>
          </button>
          <button className="tray-trigger-btn" onClick={() => setGraphModal({ open: true })} title="Insert Graph">
            <span className="material-symbols-outlined">bar_chart</span>
            <span>Graph</span>
          </button>
          <button className="tray-trigger-btn" onClick={() => setEquationModal({ open: true })} title="Insert Equation">
            <span className="material-symbols-outlined">functions</span>
            <span>Equation</span>
          </button>

          <div className="topbar-divider" />

          <button className="topbar-btn draft" onClick={() => showToast('Draft saved successfully!')}>
            <span className="material-symbols-outlined">save</span>
            Save Draft
          </button>
          <button className="topbar-btn web" onClick={() => handleExport('web')}>
            <span className="material-symbols-outlined">language</span>
            Web Article
          </button>
          <button className="topbar-btn pdf" onClick={() => handleExport('pdf')}>
            <span className="material-symbols-outlined">picture_as_pdf</span>
            IEEE PDF
          </button>
        </div>
      </div>

      {/* ── Main Layout ── */}
      <div className="editor-layout">
        {/* ── Left Nav: Document Outline ── */}
        <aside className="editor-outline">
          <div className="outline-title">DOCUMENT OUTLINE</div>
          <nav className="outline-nav">
            <div
              className={`outline-node fixed-node ${activeBlock === 'block-metadata' ? 'outline-active' : ''}`}
              onClick={() => scrollToBlock('block-metadata')}
            >
              <span className="material-symbols-outlined">lock</span>
              <span>Metadata Block</span>
            </div>
            <div
              className={`outline-node fixed-node ${activeBlock === 'block-abstract' ? 'outline-active' : ''}`}
              onClick={() => scrollToBlock('block-abstract')}
            >
              <span className="material-symbols-outlined">lock</span>
              <span>Abstract</span>
            </div>
            <div className="outline-separator">── MAIN BODY ──</div>
            {sections.map((s, i) => (
              <div
                key={s.id}
                className={`outline-node section-node ${activeBlock === `section-${s.id}` ? 'outline-active' : ''}`}
                onClick={() => scrollToBlock(`section-${s.id}`)}
              >
                <span className="outline-num">{i + 1}.</span>
                <span>{s.title || 'Untitled Section'}</span>
              </div>
            ))}
            <div
              className={`outline-node fixed-node ${activeBlock === 'block-references' ? 'outline-active' : ''}`}
              onClick={() => scrollToBlock('block-references')}
            >
              <span className="material-symbols-outlined">lock</span>
              <span>References</span>
            </div>
          </nav>

          {/* IEEE Compliance Panel */}
          <div className="compliance-panel">
            <div className="compliance-title">IEEE COMPLIANCE</div>
            <div className={`compliance-item ${metadata.title ? 'ok' : 'err'}`}>
              <span className="material-symbols-outlined">{metadata.title ? 'check_circle' : 'radio_button_unchecked'}</span>
              Paper title
            </div>
            <div className={`compliance-item ${metadata.authors.some(a => a.name) ? 'ok' : 'err'}`}>
              <span className="material-symbols-outlined">{metadata.authors.some(a => a.name) ? 'check_circle' : 'radio_button_unchecked'}</span>
              Author(s) defined
            </div>
            <div className={`compliance-item ${abstract.trim().split(/\s+/).filter(Boolean).length >= 150 && abstract.trim().split(/\s+/).filter(Boolean).length <= 250 ? 'ok' : 'err'}`}>
              <span className="material-symbols-outlined">{abstract.trim().split(/\s+/).filter(Boolean).length >= 150 && abstract.trim().split(/\s+/).filter(Boolean).length <= 250 ? 'check_circle' : 'radio_button_unchecked'}</span>
              Abstract (150–250w)
            </div>
            <div className={`compliance-item ${sections.length >= 2 ? 'ok' : 'err'}`}>
              <span className="material-symbols-outlined">{sections.length >= 2 ? 'check_circle' : 'radio_button_unchecked'}</span>
              Body sections (≥2)
            </div>
            <div className={`compliance-item ${references.length >= 1 ? 'ok' : 'err'}`}>
              <span className="material-symbols-outlined">{references.length >= 1 ? 'check_circle' : 'radio_button_unchecked'}</span>
              References present
            </div>
            <div className={`compliance-item ${uncitedCount === 0 ? 'ok' : 'warn'}`}>
              <span className="material-symbols-outlined">{uncitedCount === 0 ? 'check_circle' : 'warning'}</span>
              No orphan refs {uncitedCount > 0 && `(${uncitedCount})`}
            </div>
            <div className={`compliance-item ${metadata.keywords ? 'ok' : 'err'}`}>
              <span className="material-symbols-outlined">{metadata.keywords ? 'check_circle' : 'radio_button_unchecked'}</span>
              Index terms
            </div>
          </div>
        </aside>

        {/* ── Document Canvas ── */}
        <main className="editor-canvas">
          {/* Block 1: Metadata */}
          <div id="block-metadata"><MetadataBlock metadata={metadata} onChange={setMetadata} /></div>

          {/* Block 2: Abstract */}
          <div id="block-abstract" style={{ marginTop: '20px' }}><AbstractBlock content={abstract} onChange={setAbstract} onWarning={setActiveWarning} /></div>

          {/* Block 3: Main Body Sections */}
          <div className="body-sections-wrapper">
            <div className="body-sections-label">
              <span className="material-symbols-outlined">article</span>
              MAIN BODY — IMRaD STRUCTURE
              <span className="body-flex-badge">FLEXIBLE</span>
            </div>
            {sections.map((section, idx) => (
              <BodySection
                key={section.id}
                section={section}
                references={references}
                onChange={updateSection}
                onDelete={() => deleteSection(section.id)}
                onMoveUp={() => moveSection(section.id, -1)}
                onMoveDown={() => moveSection(section.id, 1)}
                isFirst={idx === 0}
                isLast={idx === sections.length - 1}
                onInsertCitation={(refId) => setUsedCitations(prev => [...new Set([...prev, refId])])}
                figures={[]}
                tables={[]}
                equations={[]}
              />
            ))}

            {/* Add Section Button */}
            <div className="add-section-area">
              {showAddSection ? (
                <div className="add-section-picker">
                  <div className="add-section-label">SELECT SECTION TYPE</div>
                  <div className="section-template-grid">
                    {SECTION_TEMPLATES.map(t => (
                      <button key={t} className="section-template-btn" onClick={() => addSection(t)}>
                        {t}
                      </button>
                    ))}
                  </div>
                  <button className="add-section-cancel" onClick={() => setShowAddSection(false)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <button className="add-section-btn" onClick={() => setShowAddSection(true)}>
                  <span className="material-symbols-outlined">add_circle</span>
                  Add Body Section
                </button>
              )}
            </div>
          </div>

          {/* Block 4: References */}
          <div id="block-references" style={{ marginTop: '20px' }}>
            <ReferencesBlock
              references={references}
              usedCitations={usedCitations}
              onChange={handleReferencesChange}
            />
          </div>
        </main>
      </div>

      {/* ── Modals ── */}
      <FigureModal
        isOpen={figureModal.open}
        onClose={() => setFigureModal({ open: false })}
        onInsert={(fig) => showToast('Figure configured — paste [FIG] tag in your section to embed.', 'success')}
      />
      <TableModal
        isOpen={tableModal.open}
        onClose={() => setTableModal({ open: false })}
        onInsert={(table) => showToast('Table built — paste [TABLE] tag in your section to embed.', 'success')}
      />
      <GraphModal
        isOpen={graphModal.open}
        onClose={() => setGraphModal({ open: false })}
        onInsert={(graph) => showToast('Graph configured — paste [GRAPH] tag in your section to embed.', 'success')}
      />
      <EquationModal
        isOpen={equationModal.open}
        onClose={() => setEquationModal({ open: false })}
        onInsert={(eq) => showToast('Equation added — paste [EQ] tag in your section to embed.', 'success')}
      />

      {/* ── Export Panel ── */}
      {showExportPanel && (
        <div className="modal-overlay" onClick={() => setShowExportPanel(false)}>
          <div className="modal-panel export-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <span className="material-symbols-outlined">
                  {exportMode === 'pdf' ? 'picture_as_pdf' : 'language'}
                </span>
                {exportMode === 'pdf' ? 'IEEE PDF Export' : 'Interactive Web Article'}
              </div>
              <button className="modal-close-btn" onClick={() => setShowExportPanel(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="modal-body">
              {exportMode === 'pdf' ? (
                <div className="export-info">
                  <div className="export-spec-list">
                    <div className="export-spec">
                      <span className="material-symbols-outlined">check</span>Two-column IEEE layout
                    </div>
                    <div className="export-spec">
                      <span className="material-symbols-outlined">check</span>Times New Roman serif typography
                    </div>
                    <div className="export-spec">
                      <span className="material-symbols-outlined">check</span>Exact IEEE margins (1" top, 0.75" sides)
                    </div>
                    <div className="export-spec">
                      <span className="material-symbols-outlined">check</span>Automatic page numbers and headers
                    </div>
                    <div className="export-spec">
                      <span className="material-symbols-outlined">check</span>Figures numbered as Fig. 1, TABLE I etc.
                    </div>
                    {uncitedCount > 0 && (
                      <div className="export-spec warn">
                        <span className="material-symbols-outlined">warning</span>
                        {uncitedCount} uncited reference(s) — resolve before final export
                      </div>
                    )}
                  </div>
                  <button className="btn-primary export-action-btn" onClick={() => { showToast('PDF export initiated — rendering IEEE layout...', 'success'); setShowExportPanel(false); }}>
                    <span className="material-symbols-outlined">download</span>
                    Download IEEE PDF
                  </button>
                </div>
              ) : (
                <div className="export-info">
                  <div className="export-spec-list">
                    <div className="export-spec">
                      <span className="material-symbols-outlined">check</span>Responsive web layout
                    </div>
                    <div className="export-spec">
                      <span className="material-symbols-outlined">check</span>Citation hover preview cards [1]
                    </div>
                    <div className="export-spec">
                      <span className="material-symbols-outlined">check</span>Interactive graphs (zoom, tooltip)
                    </div>
                    <div className="export-spec">
                      <span className="material-symbols-outlined">check</span>Click-to-zoom figure lightbox
                    </div>
                    <div className="export-spec">
                      <span className="material-symbols-outlined">check</span>DOI / link resolution
                    </div>
                  </div>
                  <button className="btn-primary export-action-btn" onClick={() => { showToast('Web article published — generating shareable link...', 'success'); setShowExportPanel(false); }}>
                    <span className="material-symbols-outlined">open_in_new</span>
                    Publish Web Article
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
