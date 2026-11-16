import React, { useState, useRef, useEffect } from 'react';

const CHART_TYPES = [
  { id: 'bar', label: 'Bar Chart', icon: 'bar_chart' },
  { id: 'line', label: 'Line Graph', icon: 'show_chart' },
  { id: 'scatter', label: 'Scatter Plot', icon: 'scatter_plot' },
];

const SAMPLE_DATA = `X,Y
1,4.2
2,7.8
3,5.1
4,9.3
5,6.7
6,11.2
7,8.5`;

function parseCSV(raw) {
  const lines = raw.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  return {
    headers,
    rows: lines.slice(1).map(l => {
      const parts = l.split(',').map(p => p.trim());
      return headers.reduce((obj, h, i) => ({ ...obj, [h]: isNaN(parts[i]) ? parts[i] : +parts[i] }), {});
    }),
  };
}

function MiniChart({ type, data, xLabel, yLabel, color }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data?.rows?.length) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const pad = { top: 20, right: 20, bottom: 40, left: 50 };

    ctx.clearRect(0, 0, w, h);

    const xKey = data.headers[0];
    const yKey = data.headers[1];
    const xs = data.rows.map(r => r[xKey]);
    const ys = data.rows.map(r => r[yKey]);
    const xMin = Math.min(...xs), xMax = Math.max(...xs);
    const yMin = 0, yMax = Math.max(...ys) * 1.1;

    const toCanvasX = v => pad.left + ((v - xMin) / (xMax - xMin || 1)) * (w - pad.left - pad.right);
    const toCanvasY = v => h - pad.bottom - ((v - yMin) / (yMax - yMin || 1)) * (h - pad.top - pad.bottom);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (i / 4) * (h - pad.top - pad.bottom);
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(pad.left, pad.top); ctx.lineTo(pad.left, h - pad.bottom); ctx.lineTo(w - pad.right, h - pad.bottom); ctx.stroke();

    // Y axis labels
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '10px JetBrains Mono, monospace';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const v = yMin + (i / 4) * (yMax - yMin);
      const y = toCanvasY(v);
      ctx.fillText(v.toFixed(1), pad.left - 6, y + 3);
    }

    // X axis labels — use index-based positions for bar chart
    ctx.textAlign = 'center';
    if (type === 'bar') {
      const count2 = data.rows.length;
      const availW2 = w - pad.left - pad.right;
      const slotW2 = availW2 / count2;
      xs.forEach((x, i) => {
        const cx = pad.left + slotW2 * i + slotW2 / 2;
        ctx.fillText(x, cx, h - pad.bottom + 14);
      });
    } else {
      xs.forEach(x => ctx.fillText(x, toCanvasX(x), h - pad.bottom + 14));
    }

    const accentColor = color || '#FBFF00';

    if (type === 'bar') {
      const count = data.rows.length;
      const availW = w - pad.left - pad.right;
      const slotW = availW / count;
      const barW = Math.max(4, slotW * 0.6);
      data.rows.forEach((row, i) => {
        const cx = pad.left + slotW * i + slotW / 2;
        const cy = toCanvasY(row[yKey]);
        const barH = (h - pad.bottom) - cy;
        ctx.fillStyle = accentColor + '99';
        ctx.fillRect(cx - barW / 2, cy, barW, barH);
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - barW / 2, cy, barW, barH);
      });
    } else if (type === 'line') {
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      data.rows.forEach((row, i) => {
        const x = toCanvasX(row[xKey]), y = toCanvasY(row[yKey]);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = accentColor;
      data.rows.forEach(row => {
        ctx.beginPath();
        ctx.arc(toCanvasX(row[xKey]), toCanvasY(row[yKey]), 4, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (type === 'scatter') {
      ctx.fillStyle = accentColor;
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = 10;
      data.rows.forEach(row => {
        ctx.beginPath();
        ctx.arc(toCanvasX(row[xKey]), toCanvasY(row[yKey]), 5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.shadowBlur = 0;
    }

    // Axis labels
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '11px Space Grotesk, sans-serif';
    ctx.textAlign = 'center';
    if (xLabel) ctx.fillText(xLabel, (pad.left + w - pad.right) / 2, h - 4);
    if (yLabel) {
      ctx.save();
      ctx.translate(12, (pad.top + h - pad.bottom) / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(yLabel, 0, 0);
      ctx.restore();
    }
  }, [type, data, xLabel, yLabel, color]);

  return <canvas ref={canvasRef} width={480} height={240} className="graph-canvas" />;
}

export default function GraphModal({ isOpen, onClose, onInsert }) {
  const [chartType, setChartType] = useState('bar');
  const [rawData, setRawData] = useState(SAMPLE_DATA);
  const [xLabel, setXLabel] = useState('X Axis');
  const [yLabel, setYLabel] = useState('Y Axis');
  const [caption, setCaption] = useState('');
  const [parseError, setParseError] = useState(null);
  const [parsedData, setParsedData] = useState(() => parseCSV(SAMPLE_DATA));

  if (!isOpen) return null;

  const handleDataChange = (val) => {
    setRawData(val);
    try {
      setParsedData(parseCSV(val));
      setParseError(null);
    } catch (e) {
      setParseError('Invalid CSV format. Use comma-separated values with a header row.');
    }
  };

  const handleInsert = () => {
    onInsert({ type: chartType, data: parsedData, xLabel, yLabel, caption, rawData });
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-panel large-modal">
        <div className="modal-header">
          <div className="modal-title">
            <span className="material-symbols-outlined">bar_chart</span>
            Graph & Data Visualization Generator
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="modal-body two-col">
          {/* Left: Data Input */}
          <div className="modal-col">
            <div className="modal-section-label">CHART TYPE</div>
            <div className="chart-type-selector">
              {CHART_TYPES.map(ct => (
                <button
                  key={ct.id}
                  className={`chart-type-btn ${chartType === ct.id ? 'active' : ''}`}
                  onClick={() => setChartType(ct.id)}
                >
                  <span className="material-symbols-outlined">{ct.icon}</span>
                  {ct.label}
                </button>
              ))}
            </div>

            <div className="modal-section-label" style={{ marginTop: '16px' }}>DATA (CSV FORMAT)</div>
            <div className="csv-hint">First row = headers. Each subsequent row = data point.</div>
            <textarea
              value={rawData}
              onChange={e => handleDataChange(e.target.value)}
              className="input-glass data-textarea"
              rows={8}
              spellCheck={false}
              placeholder="X,Y&#10;1,4.2&#10;2,7.8"
            />
            {parseError && <div className="parse-error">{parseError}</div>}

            <div className="axis-labels-row">
              <div className="modal-field">
                <label className="modal-label">X AXIS LABEL</label>
                <input type="text" value={xLabel} onChange={e => setXLabel(e.target.value)} className="input-glass modal-input" />
              </div>
              <div className="modal-field">
                <label className="modal-label">Y AXIS LABEL</label>
                <input type="text" value={yLabel} onChange={e => setYLabel(e.target.value)} className="input-glass modal-input" />
              </div>
            </div>

            <div className="modal-field">
              <label className="modal-label">FIGURE CAPTION</label>
              <input type="text" value={caption} onChange={e => setCaption(e.target.value)} placeholder="e.g., Fig. 2. Performance comparison across models." className="input-glass modal-input" />
            </div>
          </div>

          {/* Right: Live Preview */}
          <div className="modal-col">
            <div className="modal-section-label">LIVE PREVIEW</div>
            <div className="graph-preview-box">
              {parsedData && !parseError ? (
                <MiniChart type={chartType} data={parsedData} xLabel={xLabel} yLabel={yLabel} color="#FBFF00" />
              ) : (
                <div className="graph-preview-empty">
                  <span className="material-symbols-outlined">error_outline</span>
                  Fix data format to see preview
                </div>
              )}
              {caption && <div className="graph-caption-preview">{caption}</div>}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-glass modal-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-primary modal-insert" onClick={handleInsert} disabled={!!parseError}>
            <span className="material-symbols-outlined">insert_chart</span>
            Insert Graph
          </button>
        </div>
      </div>
    </div>
  );
}
