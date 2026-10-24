import React, { useState } from 'react';

function toRoman(num) {
  const vals = [10, 9, 5, 4, 1];
  const syms = ['X', 'IX', 'V', 'IV', 'I'];
  let res = '';
  for (let i = 0; i < vals.length; i++) {
    while (num >= vals[i]) { res += syms[i]; num -= vals[i]; }
  }
  return res;
}

const EMPTY_REF = { id: null, authors: '', title: '', journal: '', year: '', doi: '', volume: '', pages: '' };

export default function ReferencesBlock({ references, usedCitations, onChange }) {
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);

  const uncitedRefs = references.filter(r => !usedCitations.includes(r.id));

  const addReference = () => {
    const newRef = {
      ...EMPTY_REF,
      id: Date.now(),
      index: references.length + 1,
    };
    onChange([...references, newRef]);
    setEditingId(newRef.id);
    setEditDraft({ ...newRef });
  };

  const startEdit = (ref) => {
    setEditingId(ref.id);
    setEditDraft({ ...ref });
  };

  const saveEdit = () => {
    onChange(references.map(r => r.id === editingId ? { ...editDraft, index: r.index } : r));
    setEditingId(null);
    setEditDraft(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft(null);
  };

  const deleteRef = (id) => {
    const updated = references.filter(r => r.id !== id).map((r, i) => ({ ...r, index: i + 1 }));
    onChange(updated);
  };

  const formatRef = (ref) => {
    const parts = [];
    if (ref.authors) parts.push(ref.authors);
    if (ref.title) parts.push(`"${ref.title}"`);
    if (ref.journal) parts.push(`*${ref.journal}*`);
    if (ref.volume) parts.push(`vol. ${ref.volume}`);
    if (ref.pages) parts.push(`pp. ${ref.pages}`);
    if (ref.year) parts.push(`${ref.year}`);
    if (ref.doi) parts.push(`doi: ${ref.doi}`);
    return parts.join(', ');
  };

  return (
    <div className="editor-block references-block">
      <div className="block-header">
        <div className="block-label">
          <span className="material-symbols-outlined">lock</span>
          REFERENCES · CENTRAL REFERENCE BANK
        </div>
        <div className="block-badge">NON-DELETABLE</div>
      </div>

      {uncitedRefs.length > 0 && (
        <div className="uncited-warning">
          <span className="material-symbols-outlined">warning</span>
          <span>
            <strong>{uncitedRefs.length} uncited reference{uncitedRefs.length > 1 ? 's' : ''}:</strong>{' '}
            {uncitedRefs.map(r => `[${r.index}]`).join(', ')} — must be cited before export
          </span>
        </div>
      )}

      <div className="references-list">
        {references.length === 0 && (
          <div className="refs-empty">
            <span className="material-symbols-outlined">menu_book</span>
            <span>No references added yet. Click "Add Reference" to build your bibliography.</span>
          </div>
        )}

        {references.map((ref, idx) => (
          <div key={ref.id} className={`ref-item ${!usedCitations.includes(ref.id) ? 'ref-uncited' : ''}`}>
            {editingId === ref.id && editDraft ? (
              <div className="ref-editor">
                <div className="ref-edit-num">[{ref.index}]</div>
                <div className="ref-edit-fields">
                  <div className="ref-edit-row">
                    <input className="input-glass ref-input" placeholder="Authors (e.g., J. Smith, A. Lee)" value={editDraft.authors} onChange={e => setEditDraft(p => ({ ...p, authors: e.target.value }))} />
                    <input className="input-glass ref-input" placeholder="Year" value={editDraft.year} onChange={e => setEditDraft(p => ({ ...p, year: e.target.value }))} style={{ width: '80px' }} />
                  </div>
                  <input className="input-glass ref-input" placeholder="Paper/Book Title" value={editDraft.title} onChange={e => setEditDraft(p => ({ ...p, title: e.target.value }))} />
                  <div className="ref-edit-row">
                    <input className="input-glass ref-input" placeholder="Journal/Conference" value={editDraft.journal} onChange={e => setEditDraft(p => ({ ...p, journal: e.target.value }))} />
                    <input className="input-glass ref-input" placeholder="Volume" value={editDraft.volume} onChange={e => setEditDraft(p => ({ ...p, volume: e.target.value }))} style={{ width: '80px' }} />
                    <input className="input-glass ref-input" placeholder="Pages" value={editDraft.pages} onChange={e => setEditDraft(p => ({ ...p, pages: e.target.value }))} style={{ width: '100px' }} />
                  </div>
                  <input className="input-glass ref-input" placeholder="DOI (e.g., 10.1109/...)" value={editDraft.doi} onChange={e => setEditDraft(p => ({ ...p, doi: e.target.value }))} />
                  <div className="ref-edit-actions">
                    <button className="btn-primary ref-save-btn" onClick={saveEdit}>Save</button>
                    <button className="btn-glass ref-cancel-btn" onClick={cancelEdit}>Cancel</button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="ref-display">
                <div className="ref-num">[{ref.index}]</div>
                <div className="ref-text">{formatRef(ref) || <span className="ref-empty-hint">Empty reference — click Edit to fill in details</span>}</div>
                <div className="ref-actions">
                  {!usedCitations.includes(ref.id) && <span className="uncited-badge" title="Not cited in text">UNCITED</span>}
                  <button className="ref-btn" onClick={() => startEdit(ref)} title="Edit">
                    <span className="material-symbols-outlined">edit</span>
                  </button>
                  <button className="ref-btn danger" onClick={() => deleteRef(ref.id)} title="Delete">
                    <span className="material-symbols-outlined">delete</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="refs-footer">
        <button className="add-item-btn large" onClick={addReference}>
          <span className="material-symbols-outlined">add</span>
          Add Reference
        </button>
      </div>
    </div>
  );
}
