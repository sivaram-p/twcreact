import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import { apiService } from '../services/api';

export default function DocumentEditor() {
  const [title, setTitle] = useState('Analysis of Deep Neural Topologies');
  const [content, setContent] = useState(`1. Introduction to Topology
The intersection of topological data analysis (TDA) and deep neural networks presents a fertile ground for understanding complex representation spaces. Recent empirical studies suggest that the latent spaces of over-parameterized models often exhibit lower-dimensional manifold structures.

In this report, we evaluate the persistence homology of activation patterns across multiple layers during the training phase. The objective is to identify robust topological features that correlate with generalization capabilities, mitigating the risk of structural collapse.

2. Methodology and Metrics
We utilize the Vietoris-Rips complex to construct filtrations on the set of activation vectors. The Betti numbers (β₀, β₁) are tracked continuously across epochs. Below is the primary dataset visualization representing the phase transition.`);
  
  const [activeFormats, setActiveFormats] = useState({ bold: true, italic: false, underline: false });
  const [isChartEditorOpen, setIsChartEditorOpen] = useState(false);
  const [chartMetric, setChartMetric] = useState('betti_homology');
  const [chartOpacity, setChartOpacity] = useState(85);
  const [savingStatus, setSavingStatus] = useState('Draft saved 2m ago');
  const [toastMessage, setToastMessage] = useState('');

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const charCount = content.length;

  useEffect(() => {
    const timer = setInterval(() => {
      setSavingStatus('Autosaving...');
      setTimeout(() => {
        setSavingStatus(`Draft saved at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
      }, 1200);
    }, 20000);
    return () => clearInterval(timer);
  }, []);

  const toggleFormat = (formatKey) => {
    setActiveFormats(prev => ({ ...prev, [formatKey]: !prev[formatKey] }));
  };

  const handleSave = async (statusType) => {
    setSavingStatus('Saving to server...');
    try {
      await apiService.saveDocument({ title, content, status: statusType });
      setSavingStatus(`${statusType === 'publish' ? 'Published' : 'Draft saved'} at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
      setToastMessage(`Document successfully ${statusType === 'publish' ? 'published' : 'saved'}!`);
      setTimeout(() => setToastMessage(''), 3000);
    } catch (err) {
      console.error('Failed to save document:', err);
    }
  };

  return (
    <main className="flex-grow flex flex-col w-full max-w-[1440px] mx-auto px-4 md:px-12 py-6 md:py-10 gap-8 relative">
      {/* Notification Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#FBFF00] text-[#1c1d00] font-['JetBrains_Mono'] text-xs uppercase px-4 py-3 rounded shadow-[0_0_20px_rgba(251,255,0,0.5)] flex items-center gap-2 animate-bounce">
          <span className="material-symbols-outlined text-sm">check_circle</span>
          {toastMessage}
        </div>
      )}

      {/* Header Section: Title & Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 w-full">
        <div className="flex-grow w-full max-w-4xl">
          <div className="relative w-full">
            <label className="font-['JetBrains_Mono'] text-xs text-[#FBFF00] absolute -top-5 left-0 tracking-wider">
              DOCUMENT TITLE
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-glass w-full font-['Space_Grotesk'] text-2xl md:text-3xl font-bold text-white py-2 px-1 focus:border-[#FBFF00] transition-colors"
              placeholder="Enter document title..."
            />
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <button
            onClick={() => handleSave('draft')}
            className="btn-glass px-6 py-3 text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">save</span>
            Save Draft
          </button>

          <button
            onClick={() => handleSave('publish')}
            className="btn-primary px-6 py-3 text-xs uppercase tracking-wider font-bold flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">publish</span>
            Publish
          </button>
        </div>
      </div>

      {/* Editor Container Panel */}
      <div className="glass-panel w-full flex flex-col rounded-lg h-[620px] shadow-[0_8px_32px_rgba(0,0,0,0.6)] overflow-hidden">
        {/* Formatting Toolbar */}
        <div className="w-full border-b border-white/15 px-4 py-2.5 flex flex-wrap items-center justify-between gap-4 bg-black/40">
          <div className="flex items-center gap-1">
            <button
              onClick={() => toggleFormat('bold')}
              className={`p-2 rounded hover:bg-white/10 transition-colors ${activeFormats.bold ? 'text-[#FBFF00] bg-[#FBFF00]/10 border border-[#FBFF00]/30' : 'text-gray-300'}`}
              title="Bold"
            >
              <span className="material-symbols-outlined text-lg">format_bold</span>
            </button>
            <button
              onClick={() => toggleFormat('italic')}
              className={`p-2 rounded hover:bg-white/10 transition-colors ${activeFormats.italic ? 'text-[#FBFF00] bg-[#FBFF00]/10 border border-[#FBFF00]/30' : 'text-gray-300'}`}
              title="Italic"
            >
              <span className="material-symbols-outlined text-lg">format_italic</span>
            </button>
            <button
              onClick={() => toggleFormat('underline')}
              className={`p-2 rounded hover:bg-white/10 transition-colors ${activeFormats.underline ? 'text-[#FBFF00] bg-[#FBFF00]/10 border border-[#FBFF00]/30' : 'text-gray-300'}`}
              title="Underline"
            >
              <span className="material-symbols-outlined text-lg">format_underlined</span>
            </button>

            <div className="w-px h-5 bg-white/20 mx-2"></div>

            <button
              onClick={() => setContent(prev => prev + '\n\n### New Section')}
              className="p-2 rounded hover:bg-white/10 text-gray-300 transition-colors"
              title="Heading 1"
            >
              <span className="material-symbols-outlined text-lg">format_h1</span>
            </button>
            <button
              onClick={() => setContent(prev => prev + '\n\n#### Subsection')}
              className="p-2 rounded hover:bg-white/10 text-gray-300 transition-colors"
              title="Heading 2"
            >
              <span className="material-symbols-outlined text-lg">format_h2</span>
            </button>

            <div className="w-px h-5 bg-white/20 mx-2"></div>

            <button
              onClick={() => setIsChartEditorOpen(true)}
              className="p-2 rounded hover:bg-white/10 text-gray-300 hover:text-[#FBFF00] transition-colors flex items-center gap-1.5 px-3 bg-white/5 border border-white/15"
              title="Insert 3D Manifold Chart"
            >
              <span className="material-symbols-outlined text-lg text-[#FBFF00]">bar_chart</span>
              <span className="font-['JetBrains_Mono'] text-xs uppercase hidden sm:inline">3D Chart</span>
            </button>
          </div>

          <div className="flex items-center gap-3 font-['JetBrains_Mono'] text-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FBFF00] animate-pulse"></span>
            <span className="text-[#FBFF00]">{savingStatus}</span>
          </div>
        </div>

        {/* Content Workspace Area */}
        <div className="p-6 md:p-10 w-full flex-grow overflow-y-auto font-['Geist'] text-gray-200 leading-relaxed">
          {/* Main Editable Text */}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full min-h-[160px] bg-transparent border-none outline-none resize-none font-['Geist'] text-gray-200 text-base leading-relaxed"
          />

          {/* Research Note Callout */}
          <div className="glass-panel p-4 my-6 border-l-4 border-l-[#FBFF00] rounded-r bg-white/5">
            <p className="font-['JetBrains_Mono'] text-xs text-gray-400 mb-1 uppercase tracking-wider">
              Research Note
            </p>
            <p className="text-white italic text-sm">
              "The stability of persistence diagrams provides a theoretical guarantee against small perturbations in the input space, making them ideal descriptors for adversarial robustness." —{' '}
              <span className="text-[#FBFF00] font-semibold">Dr. H. Chen, 2024</span>
            </p>
          </div>

          {/* Topological Chart Interactive Box */}
          <div className="w-full my-6 rounded border border-white/20 overflow-hidden relative group bg-black/40">
            <div className="h-64 w-full flex flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-[#131314] via-[#1a1c1e] to-black p-6">
              {/* Synthetic Grid & 3D Topological Wireframe SVG */}
              <svg className="absolute inset-0 w-full h-full opacity-30" width="100%" height="100%">
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>

              <svg className="w-full h-48 relative z-10" viewBox="0 0 600 200">
                <path
                  d="M 20 150 Q 150 20 300 120 T 580 60"
                  fill="none"
                  stroke="#FBFF00"
                  strokeWidth="3"
                  className="drop-shadow-[0_0_10px_rgba(251,255,0,0.8)] animate-pulse"
                />
                <path
                  d="M 20 170 Q 180 50 320 140 T 580 90"
                  fill="none"
                  stroke="rgba(255,255,255,0.4)"
                  strokeWidth="2"
                  strokeDasharray="4,4"
                />
                <circle cx="150" cy="58" r="6" fill="#FBFF00" />
                <circle cx="300" cy="120" r="6" fill="#FBFF00" />
                <circle cx="450" cy="80" r="6" fill="#FBFF00" />
              </svg>

              <div className="absolute bottom-3 left-4 font-['JetBrains_Mono'] text-xs text-[#FBFF00]">
                Topology Metric: {chartMetric.toUpperCase()} (Opacity: {chartOpacity}%)
              </div>
            </div>

            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300 backdrop-blur-sm">
              <button
                onClick={() => setIsChartEditorOpen(true)}
                className="btn-glass px-5 py-2 text-xs flex items-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">edit</span>
                Edit Chart Data
              </button>
            </div>
          </div>
        </div>

        {/* Footer Statistics */}
        <div className="w-full border-t border-white/15 px-6 py-3 flex items-center justify-between bg-black/40 font-['JetBrains_Mono'] text-xs text-gray-400">
          <div className="flex items-center gap-6">
            <span>Words: <strong className="text-white">{wordCount}</strong></span>
            <span>Characters: <strong className="text-white">{charCount}</strong></span>
          </div>
          <span className="text-[#FBFF00] hidden sm:inline">UTF-8 • Markdown Ready</span>
        </div>
      </div>

      {/* Chart Configuration Modal */}
      <Modal
        isOpen={isChartEditorOpen}
        onClose={() => setIsChartEditorOpen(null)}
        title="3D Topological Chart Settings"
      >
        <div className="space-y-4 font-['JetBrains_Mono'] text-xs">
          <div className="flex flex-col gap-2">
            <label className="text-gray-300">Target Metric Stream</label>
            <select
              value={chartMetric}
              onChange={(e) => setChartMetric(e.target.value)}
              className="bg-[#131314] border border-white/20 text-white rounded p-2 focus:border-[#FBFF00] outline-none"
            >
              <option value="betti_homology">Betti Homology Persistence (β₀, β₁)</option>
              <option value="quantum_annealing">Quantum Annealing Energy Landscape</option>
              <option value="fmri_vector">7T fMRI Vector Connectivity</option>
            </select>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <label className="text-gray-300">Wireframe Luminosity ({chartOpacity}%)</label>
            <input
              type="range"
              min="20"
              max="100"
              value={chartOpacity}
              onChange={(e) => setChartOpacity(e.target.value)}
              className="accent-[#FBFF00] cursor-pointer"
            />
          </div>

          <div className="pt-4 flex justify-end">
            <button
              onClick={() => setIsChartEditorOpen(false)}
              className="btn-primary px-4 py-2 text-xs uppercase"
            >
              Apply Chart Config
            </button>
          </div>
        </div>
      </Modal>
    </main>
  );
}
