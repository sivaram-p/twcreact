import React, { useState } from 'react';

export default function MetadataBlock({ metadata, onChange }) {
  const [expandedAuthor, setExpandedAuthor] = useState(null);

  const addAuthor = () => {
    const newAuthor = { id: Date.now(), name: '', affiliation: '', email: '' };
    onChange({ ...metadata, authors: [...metadata.authors, newAuthor] });
  };

  const updateAuthor = (id, field, value) => {
    onChange({
      ...metadata,
      authors: metadata.authors.map(a => a.id === id ? { ...a, [field]: value } : a),
    });
  };

  const removeAuthor = (id) => {
    if (metadata.authors.length <= 1) return;
    onChange({ ...metadata, authors: metadata.authors.filter(a => a.id !== id) });
  };

  return (
    <div className="editor-block metadata-block">
      <div className="block-header">
        <div className="block-label">
          <span className="material-symbols-outlined">lock</span>
          METADATA BLOCK · IEEE REQUIRED
        </div>
        <div className="block-badge">NON-DELETABLE</div>
      </div>

      <div className="metadata-content">
        {/* Paper Title */}
        <div className="metadata-field">
          <label className="field-label">PAPER TITLE</label>
          <input
            type="text"
            value={metadata.title}
            onChange={e => onChange({ ...metadata, title: e.target.value })}
            placeholder="Enter paper title..."
            className="metadata-title-input"
          />
        </div>

        {/* Authors Grid */}
        <div className="metadata-field">
          <div className="field-label-row">
            <label className="field-label">AUTHORS</label>
            <button className="add-item-btn" onClick={addAuthor}>
              <span className="material-symbols-outlined">person_add</span>
              Add Author
            </button>
          </div>
          <div className="authors-grid">
            {metadata.authors.map((author, idx) => (
              <div key={author.id} className="author-card">
                <div className="author-card-header" onClick={() => setExpandedAuthor(expandedAuthor === author.id ? null : author.id)}>
                  <div className="author-index">Author {idx + 1}</div>
                  <div className="author-name-preview">{author.name || 'Unnamed Author'}</div>
                  <div className="author-controls">
                    <span className="material-symbols-outlined expand-icon">
                      {expandedAuthor === author.id ? 'expand_less' : 'expand_more'}
                    </span>
                    {metadata.authors.length > 1 && (
                      <button className="remove-btn" onClick={e => { e.stopPropagation(); removeAuthor(author.id); }}>
                        <span className="material-symbols-outlined">close</span>
                      </button>
                    )}
                  </div>
                </div>
                {expandedAuthor === author.id && (
                  <div className="author-fields">
                    <input type="text" value={author.name} onChange={e => updateAuthor(author.id, 'name', e.target.value)} placeholder="Full Name (e.g., John A. Smith)" className="input-glass author-input" />
                    <input type="text" value={author.affiliation} onChange={e => updateAuthor(author.id, 'affiliation', e.target.value)} placeholder="Affiliation (e.g., MIT CSAIL, Cambridge, MA 02139)" className="input-glass author-input" />
                    <input type="email" value={author.email} onChange={e => updateAuthor(author.id, 'email', e.target.value)} placeholder="Email (e.g., jsmith@mit.edu)" className="input-glass author-input" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Keywords */}
        <div className="metadata-field">
          <label className="field-label">INDEX TERMS / KEYWORDS</label>
          <div className="keywords-hint">Separate with commas. IEEE recommends 4–6 terms.</div>
          <input
            type="text"
            value={metadata.keywords}
            onChange={e => onChange({ ...metadata, keywords: e.target.value })}
            placeholder="e.g., deep learning, neural networks, computer vision, transformer"
            className="input-glass keyword-input"
          />
          <div className="keyword-tags">
            {metadata.keywords.split(',').filter(k => k.trim()).map((kw, i) => (
              <span key={i} className="keyword-tag">{kw.trim()}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
