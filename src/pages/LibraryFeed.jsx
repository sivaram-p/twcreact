import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import { apiService } from '../services/api';
import DocumentViewer from './DocumentViewer';

export default function LibraryFeed() {
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDomain, setSelectedDomain] = useState('All');
  const [yearFrom, setYearFrom] = useState('');
  const [yearTo, setYearTo] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPub, setSelectedPub] = useState(null);
  const [readingPub, setReadingPub] = useState(null);
  const [shareNotice, setShareNotice] = useState('');
  const [vouchedIds, setVouchedIds] = useState(new Set());
  const [savedIds, setSavedIds] = useState(new Set());

  const loadPublications = async () => {
    setLoading(true);
    try {
      const data = await apiService.getPublications({ domain: selectedDomain, search: searchQuery });
      setPublications(data);
    } catch (err) {
      console.error('Failed to load publications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPublications();
  }, [selectedDomain]);

  const handleVouch = async (id) => {
    const alreadyVouched = vouchedIds.has(id);
    // Optimistic toggle
    setVouchedIds(prev => {
      const next = new Set(prev);
      alreadyVouched ? next.delete(id) : next.add(id);
      return next;
    });
    setPublications(prev => prev.map(p =>
      p.id === id
        ? { ...p, vouches: (p.vouches ?? p.forks ?? 0) + (alreadyVouched ? -1 : 1) }
        : p
    ));
    try {
      await apiService.vouchPublication(id);
    } catch (err) {
      console.error('Failed to vouch publication:', err);
      // Revert on error
      setVouchedIds(prev => {
        const next = new Set(prev);
        alreadyVouched ? next.add(id) : next.delete(id);
        return next;
      });
      setPublications(prev => prev.map(p =>
        p.id === id
          ? { ...p, vouches: (p.vouches ?? p.forks ?? 0) + (alreadyVouched ? 1 : -1) }
          : p
      ));
    }
  };

  const handleShare = (pub) => {
    const shareUrl = `${window.location.origin}/#library?id=${pub.id}`;
    navigator.clipboard.writeText(shareUrl);
    setShareNotice(`Link for "${pub.title.substring(0, 25)}..." copied to clipboard!`);
    setTimeout(() => setShareNotice(''), 3500);
  };

  return (
    <>
    {/* Full-screen Document Viewer overlay */}
    {readingPub && (
      <DocumentViewer publication={readingPub} onClose={() => setReadingPub(null)} />
    )}
    {!readingPub && (
    <main className="flex-grow w-full max-w-[1440px] mx-auto px-4 md:px-12 py-6 md:py-8 pb-24 md:pb-8 flex flex-col gap-6 md:grid md:grid-cols-12">
      {/* Toast Share Notification */}
      {shareNotice && (
        <div className="fixed top-20 right-6 z-50 bg-[#FBFF00] text-[#1c1d00] font-['JetBrains_Mono'] text-xs uppercase px-4 py-3 rounded shadow-[0_0_20px_rgba(251,255,0,0.5)] flex items-center gap-2 animate-bounce">
          <span className="material-symbols-outlined text-sm">content_copy</span>
          {shareNotice}
        </div>
      )}

      {/* Sidebar / Filters (Desktop) */}
      <aside className="hidden md:flex md:col-span-3 flex-col gap-6">
        <GlassCard className="sticky top-24">
          <h2 className="font-['Space_Grotesk'] text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#FBFF00] text-lg">filter_alt</span>
            Filters
          </h2>

          <div className="space-y-4 font-['JetBrains_Mono'] text-xs">
            {/* Domain Filter */}
            <div className="flex flex-col gap-2">
              <label className="text-gray-400">Research Domain</label>
              <div className="relative">
                <select
                  value={selectedDomain}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                  className="appearance-none bg-[#131314]/80 border border-white/20 text-gray-200 rounded py-2.5 pl-3 pr-10 focus:border-[#FBFF00] focus:ring-0 outline-none w-full transition-colors cursor-pointer"
                >
                  <option value="All" className="bg-[#131314] text-gray-200">All Domains</option>
                  <option value="Cognitive Neuroscience" className="bg-[#131314] text-gray-200">Cognitive Neuroscience</option>
                  <option value="Neuroinformatics" className="bg-[#131314] text-gray-200">Neuroinformatics</option>
                  <option value="Computational Biology" className="bg-[#131314] text-gray-200">Computational Biology</option>
                </select>

                {/* Custom Arrow Icon perfectly placed */}
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-base pointer-events-none">
                  expand_more
                </span>
              </div>
            </div>

            {/* Year Range */}
            <div className="flex flex-col gap-2">
              <label className="text-gray-400">Publication Year</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="From (e.g. 2020)"
                  value={yearFrom}
                  onChange={(e) => setYearFrom(e.target.value)}
                  className="bg-[#131314]/80 border border-white/20 text-gray-200 rounded p-2 w-full focus:border-[#FBFF00] outline-none text-xs"
                />
                <input
                  type="number"
                  placeholder="To (e.g. 2024)"
                  value={yearTo}
                  onChange={(e) => setYearTo(e.target.value)}
                  className="bg-[#131314]/80 border border-white/20 text-gray-200 rounded p-2 w-full focus:border-[#FBFF00] outline-none text-xs"
                />
              </div>
            </div>

            {/* Search Input */}
            <div className="flex flex-col gap-2 pt-2">
              <label className="text-gray-400">Search Keywords</label>
              <input
                type="text"
                placeholder="Title or abstract..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#131314]/80 border border-white/20 text-gray-200 rounded p-2 w-full focus:border-[#FBFF00] outline-none text-xs"
              />
            </div>

            {/* Apply Button */}
            <button
              onClick={loadPublications}
              className="btn-glass w-full py-2.5 mt-4 uppercase tracking-widest text-center cursor-pointer flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">search</span>
              Apply Filters
            </button>
          </div>
        </GlassCard>
      </aside>

      {/* Main Feed Content */}
      <section className="flex flex-col gap-6 md:col-span-9">
        {/* Header Title & Sorting */}
        <div className="flex justify-between items-center pb-2 border-b border-white/15">
          <h2 className="font-['Space_Grotesk'] text-2xl font-bold text-white flex items-center gap-2">
            <span className="material-symbols-outlined text-[#FBFF00]">library_books</span>
            Recent Publications
          </h2>
          <div className="font-['JetBrains_Mono'] text-xs text-gray-400 flex items-center gap-2">
            <span className="hover:text-[#FBFF00] cursor-pointer transition-colors">Sort: Newest</span>
            <span className="material-symbols-outlined text-sm">sort</span>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="p-12 text-center text-gray-400 font-mono flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-3xl animate-spin text-[#FBFF00]">progress_activity</span>
            Loading neuroscience research repository...
          </div>
        ) : publications.length === 0 ? (
          <div className="glass-panel p-12 text-center text-gray-400">
            No research papers found matching your criteria. Try adjusting your filters.
          </div>
        ) : (
          publications.map((paper) => (
            <GlassCard key={paper.id} className="flex flex-col gap-4">
              {/* Top meta row: domain tag + date + relevance */}
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-3 font-['JetBrains_Mono'] text-xs flex-wrap">
                  <span className="domain-tag">
                    {paper.domain}
                  </span>
                  <span className="text-gray-400">Published: {paper.publishedDate}</span>
                </div>
                <div className="text-[#FBFF00] flex items-baseline gap-1 shrink-0">
                  <span className="font-['Space_Grotesk'] text-xl font-bold leading-none">{paper.relevance}</span>
                  <span className="font-['JetBrains_Mono'] text-[9px] text-gray-400 uppercase tracking-widest">Rel.</span>
                </div>
              </div>

              {/* Title + Authors */}
              <div>
                <h3 className="font-['Space_Grotesk'] text-lg md:text-2xl font-semibold text-white mb-1 leading-snug">
                  {paper.title}
                </h3>
                <p className="text-gray-400 font-['JetBrains_Mono'] text-xs">
                  {paper.authors}
                </p>
              </div>

              <p className="text-gray-300 font-['Geist'] text-sm leading-relaxed line-clamp-3">
                {paper.abstract}
              </p>

              {/* Action row */}
              <div className="mt-2 pt-4 border-t border-white/10 flex flex-wrap gap-3 justify-between items-center">
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => handleVouch(paper.id)}
                    className={`flex items-center gap-1.5 transition-colors font-['JetBrains_Mono'] text-xs uppercase cursor-pointer ${
                      vouchedIds.has(paper.id)
                        ? 'text-[#FBFF00]'
                        : 'text-gray-300 hover:text-[#FBFF00]'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-base"
                      style={{ fontVariationSettings: vouchedIds.has(paper.id) ? "'FILL' 1" : "'FILL' 0" }}
                    >volunteer_activism</span>
                    <span>Vouch ({paper.vouches ?? paper.forks})</span>
                  </button>

                  <button
                    onClick={() => handleShare(paper)}
                    className="flex items-center gap-1.5 text-gray-300 hover:text-[#FBFF00] transition-colors font-['JetBrains_Mono'] text-xs uppercase cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base">share</span>
                    <span>Share</span>
                  </button>
                  <button
                    onClick={() => setSavedIds(prev => { const n = new Set(prev); n.has(paper.id) ? n.delete(paper.id) : n.add(paper.id); return n; })}
                    className={`flex items-center gap-1.5 transition-colors font-['JetBrains_Mono'] text-xs uppercase cursor-pointer ${
                      savedIds.has(paper.id) ? 'text-[#FBFF00]' : 'text-gray-300 hover:text-[#FBFF00]'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-base"
                      style={{ fontVariationSettings: savedIds.has(paper.id) ? "'FILL' 1" : "'FILL' 0" }}
                    >bookmark</span>
                    <span>{savedIds.has(paper.id) ? 'Saved' : 'Save'}</span>
                  </button>
                </div>

                <button
                  onClick={() => setSelectedPub(paper)}
                  className="btn-primary px-4 py-2 font-['JetBrains_Mono'] text-xs uppercase font-bold tracking-wider cursor-pointer w-full sm:w-auto"
                >
                  Read Abstract
                </button>
              </div>
            </GlassCard>
          ))
        )}

        <button className="w-full py-4 glass-panel text-gray-300 hover:text-[#FBFF00] font-['JetBrains_Mono'] text-xs uppercase tracking-widest mt-2 cursor-pointer transition-colors">
          Load More Results
        </button>
      </section>

      {/* Publication Abstract Modal */}
      <Modal
        isOpen={!!selectedPub}
        onClose={() => setSelectedPub(null)}
        title={selectedPub?.title || 'Publication Abstract'}
        onReadDocument={() => { setReadingPub(selectedPub); setSelectedPub(null); }}
      >
        {selectedPub && (
          <div className="space-y-4">
            <div className="flex justify-between items-center font-mono text-xs text-[#FBFF00]">
              <span>Authors: {selectedPub.authors}</span>
              <span>Published: {selectedPub.publishedDate}</span>
            </div>
            {/* Views counter */}
            <div className="flex items-center gap-2 font-['JetBrains_Mono'] text-xs text-gray-400 border-b border-white/10 pb-3">
              <span className="material-symbols-outlined text-sm text-[#FBFF00]">visibility</span>
              <span><span className="text-white font-semibold">{selectedPub.views ?? '1.2k'}</span> researchers read the full document</span>
            </div>
            <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-line">
              {selectedPub.abstract}
            </p>
            <div className="flex gap-2 pt-2">
              {selectedPub.tags?.map((tag, idx) => (
                <span key={idx} className="domain-tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </main>
    )}
    </>
  );
}