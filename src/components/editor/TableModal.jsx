import React, { useState } from 'react';

const DEFAULT_ROWS = 3;
const DEFAULT_COLS = 4;

function makeGrid(rows, cols) {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({ value: r === 0 ? `Header ${c + 1}` : '', isHeader: r === 0 }))
  );
}

export default function TableModal({ isOpen, onClose, onInsert }) {
  const [rows, setRows] = useState(DEFAULT_ROWS);
  const [cols, setCols] = useState(DEFAULT_COLS);
  const [grid, setGrid] = useState(() => makeGrid(DEFAULT_ROWS, DEFAULT_COLS));
  const [caption, setCaption] = useState('');

  if (!isOpen) return null;

  const rebuildGrid = (newRows, newCols) => {
    setGrid(prev => {
      const built = makeGrid(newRows, newCols);
      for (let r = 0; r < Math.min(prev.length, newRows); r++) {
        for (let c = 0; c < Math.min(prev[r].length, newCols); c++) {
          built[r][c].value = prev[r][c].value;
        }
      }
      return built;
    });
  };

  const handleRowChange = (v) => {
    const n = Math.max(1, Math.min(20, +v));
    setRows(n); rebuildGrid(n, cols);
  };
  const handleColChange = (v) => {
    const n = Math.max(1, Math.min(10, +v));
    setCols(n); rebuildGrid(rows, n);
  };

  const updateCell = (r, c, val) => {
    setGrid(prev => prev.map((row, ri) => ri === r ? row.map((cell, ci) => ci === c ? { ...cell, value: val } : cell) : row));
  };

  const handleCSVImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const lines = ev.target.result.trim().split('\n').map(l => l.split(','));
      const newRows = lines.length;
      const newCols = Math.max(...lines.map(l => l.length));
      setRows(newRows); setCols(newCols);
      setGrid(lines.map((line, ri) =>
        Array.from({ length: newCols }, (_, ci) => ({ value: line[ci]?.trim() || '', isHeader: ri === 0 }))
      ));
    };
    reader.readAsText(file);
  };

  const handleInsert = () => {
    onInsert({ grid, rows, cols, caption });
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-panel large-modal">
        <div className="modal-header">
          <div className="modal-title">
            <span className="material-symbols-outlined">table_chart</span>
            Interactive Table Builder
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="modal-body">
          <div className="modal-rule-note">
            <span className="material-symbols-outlined">info</span>
            IEEE Standard: Table captions appear <strong>above</strong> the table. Tables numbered as TABLE I, TABLE II, etc.
          </div>

          <div className="table-controls">
            <div className="table-dim-control">
              <label className="modal-label">CAPTION (above table)</label>
              <input
                type="text"
                value={caption}
                onChange={e => setCaption(e.target.value)}
                placeholder="TABLE I. Comparison of Model Architectures"
                className="input-glass modal-input"
              />
            </div>
            <div className="table-dim-row">
              <div className="table-dim-control">
                <label className="modal-label">ROWS</label>
                <input type="number" min="1" max="20" value={rows} onChange={e => handleRowChange(e.target.value)} className="input-glass dim-input" />
              </div>
              <div className="table-dim-control">
                <label className="modal-label">COLUMNS</label>
                <input type="number" min="1" max="10" value={cols} onChange={e => handleColChange(e.target.value)} className="input-glass dim-input" />
              </div>
              <div className="table-dim-control">
                <label className="modal-label">IMPORT CSV</label>
                <label className="csv-import-btn">
                  <span className="material-symbols-outlined">upload_file</span>
                  Upload CSV
                  <input type="file" accept=".csv" style={{ display: 'none' }} onChange={handleCSVImport} />
                </label>
              </div>
            </div>
          </div>

          <div className="table-editor-wrap">
            <table className="builder-table">
              <tbody>
                {grid.map((row, ri) => (
                  <tr key={ri} className={ri === 0 ? 'table-header-row' : ''}>
                    <td className="row-num">{ri === 0 ? 'H' : ri}</td>
                    {row.map((cell, ci) => (
                      <td key={ci} className={`table-cell ${cell.isHeader ? 'header-cell' : ''}`}>
                        <input
                          type="text"
                          value={cell.value}
                          onChange={e => updateCell(ri, ci, e.target.value)}
                          className="cell-input"
                          placeholder={cell.isHeader ? `Col ${ci + 1}` : ''}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-glass modal-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-primary modal-insert" onClick={handleInsert}>
            <span className="material-symbols-outlined">table_chart</span>
            Insert Table
          </button>
        </div>
      </div>
    </div>
  );
}
