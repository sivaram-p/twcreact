import React, { useState, useMemo } from 'react';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import DocumentViewer from './DocumentViewer';

// ── Mock data ──────────────────────────────────────────────────
const MOCK_PUBLICATIONS = [
  { id: 'e-p1', type: 'publication', title: 'Quantum Coherence in Microtubule Networks of Cortical Neurons', authors: 'Dr. Aiko Chen, Dr. Kevin Reynolds', domain: 'Cognitive Neuroscience', year: 2024, tags: ['Quantum Biology', 'Neuroscience'], views: '6.4k', vouches: 198, abstract: 'This study investigates the role of quantum coherence in microtubule dynamics within cortical neurons, proposing a novel computational substrate for consciousness-related phenomena.' },
  { id: 'e-p2', type: 'publication', title: 'Graph-Theoretic Approaches to Connectome Reconstruction', authors: 'Dr. Elena Rostova, Dr. Patel Singh', domain: 'Neuroinformatics', year: 2023, tags: ['Connectomics', 'Graph NN'], views: '3.1k', vouches: 87, abstract: 'A comprehensive framework for reconstructing large-scale connectomes using spectral graph theory and deep learning, validated on human MRI datasets.' },
  { id: 'e-p3', type: 'publication', title: 'Bayesian Decoding of Neural Population Codes in Motor Cortex', authors: 'Dr. Marcus Webb, Dr. Lin Zhao', domain: 'Computational Biology', year: 2024, tags: ['BCI', 'Bayesian', 'Motor Cortex'], views: '8.9k', vouches: 341, abstract: 'We present a hierarchical Bayesian model for real-time decoding of motor intent from multi-electrode array recordings in primate motor cortex.' },
  { id: 'e-p4', type: 'publication', title: 'Spike-Timing Dependent Plasticity in Recurrent Spiking Networks', authors: 'Dr. Yuki Tanaka', domain: 'Cognitive Neuroscience', year: 2022, tags: ['STDP', 'Spiking Networks'], views: '4.2k', vouches: 112, abstract: 'An analytical treatment of STDP rules in large recurrent spiking networks, deriving stability conditions and emergent memory capacity bounds.' },
  { id: 'e-p5', type: 'publication', title: 'Topological Data Analysis of fMRI Resting-State Networks', authors: 'Dr. Sarah Okafor, Dr. Chen Wei', domain: 'Neuroinformatics', year: 2023, tags: ['TDA', 'fMRI', 'Resting State'], views: '2.7k', vouches: 65, abstract: 'Persistent homology methods are applied to resting-state fMRI time series to reveal topological features of large-scale brain networks beyond traditional correlation analyses.' },
  { id: 'e-p6', type: 'publication', title: 'Reinforcement Learning Models of Dopaminergic Reward Prediction', authors: 'Dr. Ivan Petrov, Dr. Amara Diallo', domain: 'Computational Biology', year: 2024, tags: ['Reinforcement Learning', 'Dopamine', 'Reward'], views: '11.3k', vouches: 456, abstract: 'We develop a biologically constrained RL model that replicates dopaminergic neuron firing patterns during reward prediction tasks, with implications for addiction research.' },
];

const MOCK_PROFILES = [
  { id: 'e-u1', type: 'profile', name: 'Dr. Aiko Chen', institution: 'MIT Cognitive Science Lab', domain: 'Cognitive Neuroscience', publications: 24, followers: 1840, avatar: 'AC', bio: 'Researching quantum-classical interfaces in neural computation. PI at MIT Cog Sci. IEEE Senior Member.' },
  { id: 'e-u2', type: 'profile', name: 'Dr. Elena Rostova', institution: 'TWC Research Institute', domain: 'Neuroinformatics', publications: 18, followers: 972, avatar: 'ER', bio: 'Graph-theoretic approaches to connectomics. Interested in multi-scale brain mapping and open data standards.' },
  { id: 'e-u3', type: 'profile', name: 'Dr. Marcus Webb', institution: 'Stanford Neural Dynamics Institute', domain: 'Computational Biology', publications: 31, followers: 3210, avatar: 'MW', bio: 'BCI systems engineer. Former neurotech startup CTO. Working at the intersection of Bayesian inference and motor neuroprosthetics.' },
  { id: 'e-u4', type: 'profile', name: 'Dr. Yuki Tanaka', institution: 'RIKEN Brain Science Institute', domain: 'Cognitive Neuroscience', publications: 15, followers: 640, avatar: 'YT', bio: 'Theoretical neuroscience: spike train statistics, STDP, and the mathematics of memory consolidation.' },
  { id: 'e-u5', type: 'profile', name: 'Dr. Sarah Okafor', institution: 'UCL Gatsby Unit', domain: 'Neuroinformatics', publications: 11, followers: 520, avatar: 'SO', bio: 'Topological data analysis for neuroimaging. Advocate for reproducible science and open-access publication.' },
];

const DOMAINS = ['All Domains', 'Cognitive Neuroscience', 'Neuroinformatics', 'Computational Biology'];
const YEARS = ['Any Year', '2024', '2023', '2022', '2021', '2020'];

export default function ExplorePage() {
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [resultType, setResultType] = useState('all'); // 'all' | 'publications' | 'profiles'
  const [domain, setDomain] = useState('All Domains');
  const [year, setYear] = useState('Any Year');
  const [selectedPub, setSelectedPub] = useState(null);
  const [readingPub, setReadingPub] = useState(null);
  const [vouchedIds, setVouchedIds] = useState(new Set());
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = () => {
    setActiveQuery(query.trim());
    setHasSearched(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handleVouch = (id) => {
    setVouchedIds(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const filteredResults = useMemo(() => {
    const q = activeQuery.toLowerCase();

    const pubs = MOCK_PUBLICATIONS.filter(p => {
      const matchQ = !q || p.title.toLowerCase().includes(q) || p.authors.toLowerCase().includes(q) || p.tags.some(t => t.toLowerCase().includes(q));
      const matchDomain = domain === 'All Domains' || p.domain === domain;
      const matchYear = year === 'Any Year' || String(p.year) === year;
      return matchQ && matchDomain && matchYear;
    });

    const profiles = MOCK_PROFILES.filter(p => {
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.institution.toLowerCase().includes(q) || p.domain.toLowerCase().includes(q);
      const matchDomain = domain === 'All Domains' || p.domain === domain;
      return matchQ && matchDomain;
    });

    if (resultType === 'publications') return pubs;
    if (resultType === 'profiles') return profiles;
    return [...pubs, ...profiles];
  }, [activeQuery, domain, year, resultType]);

  return (
    <>
      {/* Full-screen Document Viewer */}
      {readingPub && <DocumentViewer publication={readingPub} onClose={() => setReadingPub(null)} />}

      {!readingPub && (
        <main className="flex-grow w-full max-w-[1440px] mx-auto px-4 md:px-12 py-6 md:py-8 pb-24 md:pb-8 flex flex-col gap-8 md:grid md:grid-cols-12">

          {/* ── Sidebar Filters ───────────────────────────── */}
          <aside className="hidden md:flex md:col-span-3 flex-col gap-6">
            <GlassCard className="sticky top-24">
              <h2 className="font-['Space_Grotesk'] text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#FBFF00] text-lg">filter_alt</span>
                Filters
              </h2>

              <div className="space-y-5 font-['JetBrains_Mono'] text-xs">
                {/* Result type */}
                <div className="flex flex-col gap-2">
                  <label className="text-gray-400">Show Results</label>
                  <div className="flex flex-col gap-1">
                    {[['all', 'All results'], ['publications', 'Publications only'], ['profiles', 'Profiles only']].map(([val, label]) => (
                      <button
                        key={val}
                        onClick={() => setResultType(val)}
                        className={`flex items-center gap-2 px-3 py-2 text-left transition-colors cursor-pointer ${
                          resultType === val
                            ? 'text-[#FBFF00] border border-[#FBFF00]/40 bg-[#FBFF00]/5'
                            : 'text-gray-400 hover:text-white border border-transparent'
                        }`}
                      >
                        <span className="material-symbols-outlined text-sm">
                          {val === 'all' ? 'grid_view' : val === 'publications' ? 'article' : 'person'}
                        </span>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Domain */}
                <div className="flex flex-col gap-2">
                  <label className="text-gray-400">Research Domain</label>
                  <div className="relative">
                    <select
                      value={domain}
                      onChange={e => setDomain(e.target.value)}
                      className="appearance-none bg-[#131314]/80 border border-white/20 text-gray-200 py-2.5 pl-3 pr-10 focus:border-[#FBFF00] outline-none w-full transition-colors cursor-pointer"
                    >
                      {DOMAINS.map(d => <option key={d} value={d} className="bg-[#131314] text-gray-200">{d}</option>)}
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-base pointer-events-none">expand_more</span>
                  </div>
                </div>

                {/* Year (publications only) */}
                {resultType !== 'profiles' && (
                  <div className="flex flex-col gap-2">
                    <label className="text-gray-400">Publication Year</label>
                    <div className="relative">
                      <select
                        value={year}
                        onChange={e => setYear(e.target.value)}
                        className="appearance-none bg-[#131314]/80 border border-white/20 text-gray-200 py-2.5 pl-3 pr-10 focus:border-[#FBFF00] outline-none w-full transition-colors cursor-pointer"
                      >
                        {YEARS.map(y => <option key={y} value={y} className="bg-[#131314] text-gray-200">{y}</option>)}
                      </select>
                      <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-base pointer-events-none">expand_more</span>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleSearch}
                  className="btn-glass w-full py-2.5 mt-2 uppercase tracking-widest text-center cursor-pointer flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">search</span>
                  Apply Filters
                </button>
              </div>
            </GlassCard>
          </aside>

          {/* ── Main Content ──────────────────────────────── */}
          <section className="flex flex-col gap-6 md:col-span-9">

            {/* Search bar */}
            <div className="flex flex-col gap-3">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg pointer-events-none">search</span>
                  <input
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search publications, researchers, institutions..."
                    className="w-full bg-[#131314]/80 border border-white/20 text-gray-200 py-3 pl-12 pr-4 focus:border-[#FBFF00] outline-none font-['JetBrains_Mono'] text-sm placeholder:text-gray-500 transition-colors"
                  />
                </div>
                <button
                  onClick={handleSearch}
                  className="btn-primary px-6 py-3 font-['JetBrains_Mono'] text-xs uppercase font-bold tracking-wider cursor-pointer flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">search</span>
                  Search
                </button>
              </div>

              {/* Mobile type tabs */}
              <div className="flex gap-2 md:hidden">
                {[['all', 'All'], ['publications', 'Publications'], ['profiles', 'Profiles']].map(([val, label]) => (
                  <button
                    key={val}
                    onClick={() => setResultType(val)}
                    className={`px-3 py-1.5 font-['JetBrains_Mono'] text-xs uppercase cursor-pointer transition-colors ${
                      resultType === val ? 'bg-[#FBFF00] text-black font-bold' : 'btn-glass'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Results header */}
            {hasSearched && (
              <div className="flex items-center justify-between border-b border-white/15 pb-2">
                <h2 className="font-['Space_Grotesk'] text-xl font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#FBFF00]">manage_search</span>
                  {activeQuery ? `Results for "${activeQuery}"` : 'All Results'}
                </h2>
                <span className="font-['JetBrains_Mono'] text-xs text-gray-400">{filteredResults.length} found</span>
              </div>
            )}

            {/* Empty / Pre-search state */}
            {!hasSearched && (
              <div className="glass-panel p-16 flex flex-col items-center gap-4 text-center">
                <span className="material-symbols-outlined text-5xl text-[#FBFF00]">travel_explore</span>
                <h3 className="font-['Space_Grotesk'] text-xl font-bold text-white">Explore Research</h3>
                <p className="font-['Geist'] text-sm text-gray-400 max-w-md">
                  Search for publications by title, keyword, or author — or find researcher profiles by name or institution.
                  Use filters on the left to narrow by domain or year.
                </p>
              </div>
            )}

            {/* No results */}
            {hasSearched && filteredResults.length === 0 && (
              <div className="glass-panel p-12 text-center text-gray-400 font-['JetBrains_Mono'] text-xs">
                No results match your search. Try different keywords or adjust the filters.
              </div>
            )}

            {/* Results list */}
            {hasSearched && filteredResults.map(item =>
              item.type === 'publication'
                ? <PublicationCard
                    key={item.id}
                    pub={item}
                    vouched={vouchedIds.has(item.id)}
                    onVouch={() => handleVouch(item.id)}
                    onReadAbstract={() => setSelectedPub(item)}
                  />
                : <ProfileCard key={item.id} profile={item} />
            )}
          </section>

          {/* Abstract Modal */}
          <Modal
            isOpen={!!selectedPub}
            onClose={() => setSelectedPub(null)}
            title={selectedPub?.title || ''}
            onReadDocument={() => { setReadingPub(selectedPub); setSelectedPub(null); }}
          >
            {selectedPub && (
              <div className="space-y-4">
                <div className="flex justify-between items-center font-mono text-xs text-[#FBFF00]">
                  <span>{selectedPub.authors}</span>
                  <span>{selectedPub.year}</span>
                </div>
                <div className="flex items-center gap-2 font-['JetBrains_Mono'] text-xs text-gray-400 border-b border-white/10 pb-3">
                  <span className="material-symbols-outlined text-sm text-[#FBFF00]">visibility</span>
                  <span><span className="text-white font-semibold">{selectedPub.views}</span> researchers read the full document</span>
                </div>
                <p className="text-gray-200 text-sm leading-relaxed">{selectedPub.abstract}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {selectedPub.tags.map((t, i) => <span key={i} className="domain-tag">{t}</span>)}
                </div>
              </div>
            )}
          </Modal>
        </main>
      )}
    </>
  );
}

// ── Publication result card ────────────────────────────────────
function PublicationCard({ pub, vouched, onVouch, onReadAbstract }) {
  return (
    <GlassCard className="flex flex-col gap-4">
      {/* Type badge */}
      <div className="flex items-center gap-3">
        <span className="font-['JetBrains_Mono'] text-[10px] uppercase tracking-widest text-gray-500 flex items-center gap-1">
          <span className="material-symbols-outlined text-xs">article</span>Publication
        </span>
        <span className="domain-tag">{pub.domain}</span>
        <span className="font-['JetBrains_Mono'] text-[10px] text-gray-500 ml-auto">{pub.year}</span>
      </div>

      <div>
        <h3 className="font-['Space_Grotesk'] text-lg font-semibold text-white leading-snug mb-1">{pub.title}</h3>
        <p className="text-gray-400 font-['JetBrains_Mono'] text-xs">{pub.authors}</p>
      </div>

      <p className="text-gray-300 font-['Geist'] text-sm leading-relaxed line-clamp-2">{pub.abstract}</p>

      <div className="flex flex-wrap gap-1.5">
        {pub.tags.map(t => <span key={t} className="domain-tag">{t}</span>)}
      </div>

      <div className="pt-3 border-t border-white/10 flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-4 font-['JetBrains_Mono'] text-xs text-gray-400">
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-sm text-[#FBFF00]">visibility</span>
            <span>{pub.views}</span>
          </div>
          <button
            onClick={onVouch}
            className={`flex items-center gap-1 transition-colors cursor-pointer ${vouched ? 'text-[#FBFF00]' : 'hover:text-[#FBFF00]'}`}
          >
            <span
              className="material-symbols-outlined text-sm"
              style={{ fontVariationSettings: vouched ? "'FILL' 1" : "'FILL' 0" }}
            >volunteer_activism</span>
            <span>{pub.vouches + (vouched ? 1 : 0)}</span>
          </button>
        </div>
        <button
          onClick={onReadAbstract}
          className="btn-primary px-4 py-2 font-['JetBrains_Mono'] text-xs uppercase font-bold tracking-wider cursor-pointer"
        >
          Read Abstract
        </button>
      </div>
    </GlassCard>
  );
}

// ── Profile result card ────────────────────────────────────────
function ProfileCard({ profile }) {
  return (
    <GlassCard className="flex items-start gap-4">
      {/* Avatar */}
      <div className="shrink-0 w-12 h-12 md:w-14 md:h-14 flex items-center justify-center bg-[#FBFF00]/10 border border-[#FBFF00]/30 font-['Space_Grotesk'] text-base md:text-lg font-bold text-[#FBFF00]">
        {profile.avatar}
      </div>

      <div className="flex flex-col gap-2 flex-1 min-w-0">
        {/* Name row */}
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-0.5">
            <h3 className="font-['Space_Grotesk'] text-base font-bold text-white leading-tight">{profile.name}</h3>
            <span className="domain-tag">{profile.domain}</span>
          </div>
          <p className="font-['JetBrains_Mono'] text-xs text-gray-400">{profile.institution}</p>
        </div>

        {/* Stats */}
        <div className="flex flex-wrap items-center gap-3 font-['JetBrains_Mono'] text-xs text-gray-400">
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-sm text-[#FBFF00]">history_edu</span>
            <span>{profile.publications} pubs</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-sm text-[#FBFF00]">group</span>
            <span>{profile.followers.toLocaleString()} followers</span>
          </div>
        </div>

        <p className="text-gray-400 font-['Geist'] text-sm leading-relaxed line-clamp-2">{profile.bio}</p>

        <div className="flex flex-wrap gap-2 pt-1">
          <button className="btn-glass px-4 py-1.5 font-['JetBrains_Mono'] text-xs uppercase cursor-pointer flex items-center gap-1.5">
            <span className="material-symbols-outlined text-sm">person_add</span>
            Follow
          </button>
          <button className="btn-glass px-4 py-1.5 font-['JetBrains_Mono'] text-xs uppercase cursor-pointer flex items-center gap-1.5">
            <span className="material-symbols-outlined text-sm">open_in_new</span>
            View Profile
          </button>
        </div>
      </div>
    </GlassCard>
  );
}
