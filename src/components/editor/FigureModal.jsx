import React, { useState, useRef } from 'react';

export default function FigureModal({ isOpen, onClose, onInsert, existingFig }) {
  const [fig, setFig] = useState(existingFig || { caption: '', source: '', alt: '', dataUrl: null });
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [scale, setScale] = useState(100);
  const fileRef = useRef();

  if (!isOpen) return null;

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setFig(p => ({ ...p, dataUrl: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleInsert = () => {
    onInsert({ ...fig, brightness, contrast, scale });
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-panel large-modal">
        <div className="modal-header">
          <div className="modal-title">
            <span className="material-symbols-outlined">image</span>
            Figure & Image Creator
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="modal-body two-col">
          {/* Left: Upload & Preview */}
          <div className="modal-col">
            <div className="modal-section-label">IMAGE UPLOAD</div>
            <div
              className="fig-upload-zone"
              onClick={() => fileRef.current.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { const reader = new FileReader(); reader.onload = ev => setFig(p => ({ ...p, dataUrl: ev.target.result })); reader.readAsDataURL(f); } }}
            >
              {fig.dataUrl ? (
                <img
                  src={fig.dataUrl}
                  alt="preview"
                  style={{ filter: `brightness(${brightness}%) contrast(${contrast}%)`, maxWidth: '100%', maxHeight: '240px', objectFit: 'contain' }}
                />
              ) : (
                <>
                  <span className="material-symbols-outlined fig-upload-icon">upload_file</span>
                  <span>Click or drag & drop to upload</span>
                  <span className="fig-upload-hint">PNG, JPG, SVG, TIFF supported</span>
                </>
              )}
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
            </div>

            {fig.dataUrl && (
              <div className="fig-adjustments">
                <div className="modal-section-label">IMAGE ADJUSTMENTS</div>
                <div className="adjust-row">
                  <label>Brightness ({brightness}%)</label>
                  <input type="range" min="20" max="200" value={brightness} onChange={e => setBrightness(+e.target.value)} className="accent-yellow" />
                </div>
                <div className="adjust-row">
                  <label>Contrast ({contrast}%)</label>
                  <input type="range" min="20" max="200" value={contrast} onChange={e => setContrast(+e.target.value)} className="accent-yellow" />
                </div>
                <div className="adjust-row">
                  <label>Scale ({scale}%)</label>
                  <input type="range" min="25" max="100" value={scale} onChange={e => setScale(+e.target.value)} className="accent-yellow" />
                </div>
              </div>
            )}
          </div>

          {/* Right: Metadata */}
          <div className="modal-col">
            <div className="modal-section-label">IEEE FIGURE METADATA</div>
            <div className="modal-rule-note">
              <span className="material-symbols-outlined">info</span>
              Captions appear <strong>below</strong> figures per IEEE standard.
            </div>

            <div className="modal-field">
              <label className="modal-label">Figure Caption *</label>
              <textarea
                value={fig.caption}
                onChange={e => setFig(p => ({ ...p, caption: e.target.value }))}
                placeholder="Detailed description of what the figure shows..."
                className="input-glass modal-textarea"
                rows={3}
              />
            </div>

            <div className="modal-field">
              <label className="modal-label">Source / Credit Line</label>
              <input
                type="text"
                value={fig.source}
                onChange={e => setFig(p => ({ ...p, source: e.target.value }))}
                placeholder="e.g., Reproduced from [3] with permission."
                className="input-glass modal-input"
              />
            </div>

            <div className="modal-field">
              <label className="modal-label">Alt Text (Accessibility)</label>
              <input
                type="text"
                value={fig.alt}
                onChange={e => setFig(p => ({ ...p, alt: e.target.value }))}
                placeholder="Brief description for screen readers"
                className="input-glass modal-input"
              />
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-glass modal-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-primary modal-insert" onClick={handleInsert} disabled={!fig.dataUrl && !fig.caption}>
            <span className="material-symbols-outlined">add_photo_alternate</span>
            Insert Figure
          </button>
        </div>
      </div>
    </div>
  );
}
