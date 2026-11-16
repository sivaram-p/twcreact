import React, { useState, useEffect } from 'react';

const GREEK = ['α','β','γ','δ','ε','ζ','η','θ','ι','κ','λ','μ','ν','ξ','π','ρ','σ','τ','υ','φ','χ','ψ','ω','Α','Β','Γ','Δ','Θ','Λ','Π','Σ','Φ','Ψ','Ω'];
const OPERATORS = ['∑','∏','∫','∬','∂','∇','∞','√','∛','±','×','÷','≤','≥','≠','≈','∈','∉','⊂','⊃','∪','∩','→','⟹','⟺'];
const STRUCTURES = [
  { label: 'Fraction', display: 'a/b', insert: 'a/b' },
  { label: 'Square Root', display: '√x', insert: '√x' },
  { label: 'Superscript', display: 'xⁿ', insert: 'x^n' },
  { label: 'Subscript', display: 'xᵢ', insert: 'x_i' },
  { label: 'Integral', display: '∫ₐᵇ f(x)dx', insert: '∫_a^b f(x) dx' },
  { label: 'Sum', display: 'Σᵢ₌₁ⁿ xᵢ', insert: 'Σ_{i=1}^{n} x_i' },
  { label: 'Limit', display: 'lim_{x→0}', insert: 'lim_{x→0}' },
  { label: 'Matrix 2×2', display: '[a b; c d]', insert: '[a b; c d]' },
  { label: 'Norm', display: '‖x‖', insert: '‖x‖' },
  { label: 'Partial', display: '∂f/∂x', insert: '∂f/∂x' },
];

function renderLatexPreview(latex) {
  // Simple text preview - in production this would use KaTeX/MathJax
  return latex || '(empty)';
}

export default function EquationModal({ isOpen, onClose, onInsert }) {
  const [mode, setMode] = useState('visual'); // 'visual' | 'latex'
  const [latex, setLatex] = useState('');
  const [label, setLabel] = useState('');

  if (!isOpen) return null;

  const insertSymbol = (sym) => setLatex(p => p + sym);
  const insertStructure = (struct) => setLatex(p => p + struct.insert);

  const handleInsert = () => {
    onInsert({ latex, label });
    onClose();
    setLatex('');
    setLabel('');
  };

  return (
    <div className="modal-overlay">
      <div className="modal-panel eq-modal">
        <div className="modal-header">
          <div className="modal-title">
            <span className="material-symbols-outlined">functions</span>
            Mathematical Equation Editor
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="modal-body">
          {/* Mode Toggle */}
          <div className="eq-mode-toggle">
            <button className={`eq-mode-btn ${mode === 'visual' ? 'active' : ''}`} onClick={() => setMode('visual')}>
              <span className="material-symbols-outlined">palette</span>
              Visual Symbol Picker
            </button>
            <button className={`eq-mode-btn ${mode === 'latex' ? 'active' : ''}`} onClick={() => setMode('latex')}>
              <span className="material-symbols-outlined">code</span>
              Raw LaTeX Mode
            </button>
          </div>

          {/* LaTeX Input */}
          <div className="eq-latex-row">
            <div className="modal-field" style={{ flex: 1 }}>
              <label className="modal-label">LaTeX Expression</label>
              <input
                type="text"
                value={latex}
                onChange={e => setLatex(e.target.value)}
                placeholder="e.g., \frac{d}{dx} \int_a^x f(t) dt = f(x)"
                className="input-glass modal-input latex-input"
                spellCheck={false}
              />
            </div>
            <div className="modal-field" style={{ width: '120px' }}>
              <label className="modal-label">EQ LABEL</label>
              <input
                type="text"
                value={label}
                onChange={e => setLabel(e.target.value)}
                placeholder="(1)"
                className="input-glass modal-input"
              />
            </div>
          </div>

          {/* Live Preview */}
          <div className="eq-preview-box">
            <div className="modal-section-label">LIVE PREVIEW</div>
            <div className="eq-preview">
              {latex ? (
                <span className="eq-rendered">{latex}</span>
              ) : (
                <span className="eq-empty">Enter a LaTeX expression above to preview</span>
              )}
              {label && <span className="eq-label-preview">{label}</span>}
            </div>
          </div>

          {mode === 'visual' && (
            <>
              {/* Symbol Picker */}
              <div className="eq-section">
                <div className="modal-section-label">STRUCTURES & OPERATIONS</div>
                <div className="eq-structures">
                  {STRUCTURES.map(s => (
                    <button key={s.label} className="eq-struct-btn" onClick={() => insertStructure(s)} title={s.label}>
                      <span style={{ fontSize: '15px', display: 'block' }}>{s.display}</span>
                      <span style={{ fontSize: '9px', opacity: 0.6, display: 'block', marginTop: '2px' }}>{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="eq-section">
                <div className="modal-section-label">GREEK LETTERS</div>
                <div className="eq-symbols">
                  {GREEK.map(sym => (
                    <button key={sym} className="eq-sym-btn" onClick={() => insertSymbol(sym)}>
                      {sym}
                    </button>
                  ))}
                </div>
              </div>

              <div className="eq-section">
                <div className="modal-section-label">OPERATORS & RELATIONS</div>
                <div className="eq-symbols">
                  {OPERATORS.map(sym => (
                    <button key={sym} className="eq-sym-btn" onClick={() => insertSymbol(sym)}>
                      {sym}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {mode === 'latex' && (
            <div className="eq-section">
              <div className="modal-section-label">RAW LATEX EDITOR</div>
              <textarea
                value={latex}
                onChange={e => setLatex(e.target.value)}
                placeholder={"Enter raw LaTeX...\nExample:\n\\frac{\\partial L}{\\partial \\theta} = -\\sum_{i=1}^{N} \\log p(y_i | x_i)"}
                className="input-glass data-textarea"
                rows={5}
                spellCheck={false}
              />
              <div className="latex-hint">
                IEEE standard: Display equations are centered, numbered with (1), (2), etc. on the right margin.
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-glass modal-cancel" onClick={() => { setLatex(''); onClose(); }}>Cancel</button>
          <button className="btn-primary modal-insert" onClick={handleInsert} disabled={!latex.trim()}>
            <span className="material-symbols-outlined">functions</span>
            Insert Equation
          </button>
        </div>
      </div>
    </div>
  );
}
