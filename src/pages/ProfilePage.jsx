import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import DocumentViewer from './DocumentViewer';
import { apiService } from '../services/api';

const AUTHOR_PUBS = [
  { id: 'ap-1', title: 'Synaptic Weight Decay in Artificial Neural Networks', journal: 'Journal of Computational Neuroscience', date: 'Oct 2023', tags: ['Machine Learning', 'Neuroscience'], views: '4.2k', bookmarks: 312, vouches: 89 },
  { id: 'ap-2', title: 'Predictive Coding Models of Visual Cortex Processing', journal: 'Nature Neuroscience Review', date: 'May 2023', tags: ['Vision', 'Predictive Coding'], views: '8.1k', bookmarks: 890, vouches: 234 },
  { id: 'ap-3', title: 'Bayesian Inference in Spiking Neural Network Architectures', journal: 'Neural Computation', date: 'Feb 2023', tags: ['Bayesian', 'Spiking Networks'], views: '3.6k', bookmarks: 201, vouches: 67 },
  { id: 'ap-4', title: 'Recurrent Dynamics and Chaos in Cortical Microcircuits', journal: 'PLOS Computational Biology', date: 'Nov 2022', tags: ['Dynamics', 'Cortical'], views: '5.9k', bookmarks: 445, vouches: 112 },
  { id: 'ap-5', title: 'Transfer Learning for Neural Signal Decoding', journal: 'IEEE Trans. Neural Sys.', date: 'Aug 2022', tags: ['Transfer Learning', 'BCI'], views: '2.4k', bookmarks: 178, vouches: 55 },
  { id: 'ap-6', title: 'Graph Neural Networks for Connectome Analysis', journal: 'NeuroImage', date: 'Mar 2022', tags: ['Graph NN', 'Connectome'], views: '6.7k', bookmarks: 523, vouches: 143 },
];

export default function ProfilePage({ onLogout }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [messageToast, setMessageToast] = useState('');
  const [pubSearch, setPubSearch] = useState('');
  const [selectedPub, setSelectedPub] = useState(null);
  const [readingPub, setReadingPub] = useState(null);

  useEffect(() => {
    async function fetchProfileData() {
      try {
        const data = await apiService.getProfile();
        setProfile(data);
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfileData();
  }, []);

  const handleFollowToggle = async () => {
    try {
      const res = await apiService.toggleFollow();
      setProfile(prev => ({ ...prev, following: res.following }));
    } catch (err) {
      console.error('Failed to toggle follow status:', err);
    }
  };

  const handleMessage = () => {
    setMessageToast('Messaging channel initiated with Dr. Elena Rostova...');
    setTimeout(() => setMessageToast(''), 3500);
  };

  const filteredPubs = AUTHOR_PUBS.filter(p =>
    p.title.toLowerCase().includes(pubSearch.toLowerCase()) ||
    p.tags.some(t => t.toLowerCase().includes(pubSearch.toLowerCase()))
  );

  if (loading || !profile) {
    return (
      <div className="p-12 text-center text-gray-400 font-mono flex flex-col items-center gap-3">
        <span className="material-symbols-outlined text-3xl animate-spin text-[#FBFF00]">progress_activity</span>
        Loading profile parameters...
      </div>
    );
  }

  return (
    <main className="flex-grow w-full max-w-[1440px] mx-auto px-4 md:px-12 pt-6 md:pt-8 pb-24 md:pb-12 flex flex-col gap-6 md:gap-8">
      {/* Toast Notification */}
      {messageToast && (
        <div className="fixed top-20 right-6 z-50 bg-[#FBFF00] text-[#1c1d00] font-['JetBrains_Mono'] text-xs uppercase px-4 py-3 rounded shadow-[0_0_20px_rgba(251,255,0,0.5)] flex items-center gap-2 animate-bounce">
          <span className="material-symbols-outlined text-sm">chat</span>
          {messageToast}
        </div>
      )}

      {/* User Profile Header Card */}
      <GlassCard className="p-5 md:p-8 flex flex-col md:flex-row gap-5 md:gap-8 items-start md:items-center">
        <div className="w-20 h-20 md:w-44 md:h-44 rounded-full border-2 border-[#FBFF00]/40 overflow-hidden shrink-0 shadow-[0_0_25px_rgba(251,255,0,0.25)]">
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-grow flex flex-col gap-3 md:gap-4 min-w-0">
          <div>
            <h1 className="font-['Space_Grotesk'] text-2xl md:text-4xl font-bold text-white mb-1">
              {profile.name}
            </h1>
            <p className="font-['JetBrains_Mono'] text-xs text-[#FBFF00] uppercase tracking-wider font-semibold">
              {profile.title}
            </p>
          </div>

          <p className="text-gray-300 font-['Geist'] max-w-2xl text-sm leading-relaxed line-clamp-3 md:line-clamp-none">
            {profile.bio}
          </p>

          <div className="flex flex-wrap gap-3 mt-1">
            <button
              onClick={handleFollowToggle}
              className={`px-5 py-2 font-['JetBrains_Mono'] text-xs uppercase tracking-wider transition-all cursor-pointer ${
                profile.following
                  ? 'bg-white/10 text-[#FBFF00] border border-[#FBFF00]'
                  : 'btn-primary'
              }`}
            >
              {profile.following ? 'Following' : 'Follow'}
            </button>

            <button
              onClick={handleMessage}
              className="btn-glass px-5 py-2 text-xs uppercase tracking-wider border-[#FBFF00]/40 hover:border-[#FBFF00] cursor-pointer"
            >
              Message
            </button>

            {onLogout && (
              <button
                onClick={onLogout}
                className="px-5 py-2 border border-red-500/30 text-red-400 font-['JetBrains_Mono'] text-xs uppercase tracking-wider hover:bg-red-500/10 hover:border-red-500 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm">power_settings_new</span>
                Disconnect
              </button>
            )}
          </div>
        </div>
      </GlassCard>

      {/* Stats Bento Cards */}
      <section className="grid grid-cols-3 gap-3 md:gap-6">
        {/* Card 1 */}
        <GlassCard hoverEffect={true} className="flex flex-col gap-1 md:gap-2 p-3 md:p-5">
          <div className="flex items-center gap-1.5 text-gray-400 font-['JetBrains_Mono'] text-[9px] md:text-xs">
            <span className="material-symbols-outlined text-[#FBFF00] text-sm md:text-base">article</span>
            <span className="hidden sm:inline">Published Papers</span>
            <span className="sm:hidden">Papers</span>
          </div>
          <div className="font-['Space_Grotesk'] text-2xl md:text-4xl font-bold text-white">
            {profile.stats.publishedPapers}
          </div>
          <div className="text-gray-400 font-['JetBrains_Mono'] text-[9px] md:text-xs hidden sm:block">
            +{profile.stats.papersThisYear} this year
          </div>
        </GlassCard>

        {/* Card 2 */}
        <GlassCard hoverEffect={true} className="flex flex-col gap-1 md:gap-2 p-3 md:p-5">
          <div className="flex items-center gap-1.5 text-gray-400 font-['JetBrains_Mono'] text-[9px] md:text-xs">
            <span className="material-symbols-outlined text-[#FBFF00] text-sm md:text-base">volunteer_activism</span>
            <span className="hidden sm:inline">Researcher Vouches</span>
            <span className="sm:hidden">Vouches</span>
          </div>
          <div className="font-['Space_Grotesk'] text-2xl md:text-4xl font-bold text-white">
            {profile.stats.datasetForks.toLocaleString()}
          </div>
          <div className="text-gray-400 font-['JetBrains_Mono'] text-[9px] md:text-xs hidden sm:block">
            {profile.stats.globalRank} globally
          </div>
        </GlassCard>

        {/* Card 3 */}
        <GlassCard hoverEffect={true} className="flex flex-col gap-1 md:gap-2 p-3 md:p-5">
          <div className="flex items-center gap-1.5 text-gray-400 font-['JetBrains_Mono'] text-[9px] md:text-xs">
            <span className="material-symbols-outlined text-[#FBFF00] text-sm md:text-base">rate_review</span>
            <span className="hidden sm:inline">Peer Reviews</span>
            <span className="sm:hidden">Reviews</span>
          </div>
          <div className="font-['Space_Grotesk'] text-2xl md:text-4xl font-bold text-white">
            {profile.stats.peerReviews}
          </div>
          <div className="text-gray-400 font-['JetBrains_Mono'] text-[9px] md:text-xs hidden sm:block">
            {profile.stats.status}
          </div>
        </GlassCard>
      </section>

      {/* Published Papers Section */}
      <section className="flex flex-col gap-6">
        <div className="flex items-center justify-between border-b border-white/15 pb-2">
          <h2 className="font-['Space_Grotesk'] text-xl font-bold text-white flex items-center gap-2">
            <span className="material-symbols-outlined text-[#FBFF00]">history_edu</span>
            Author's Recent Publications
          </h2>
          <input
            type="text"
            placeholder="Search publications..."
            value={pubSearch}
            onChange={e => setPubSearch(e.target.value)}
            className="bg-[#131314]/80 border border-white/20 text-gray-200 rounded py-1.5 pl-3 pr-3 focus:border-[#FBFF00] outline-none text-xs font-['JetBrains_Mono'] w-48"
          />
        </div>

        <div className="grid grid-cols-1 gap-4">
          {filteredPubs.length === 0 ? (
            <div className="glass-panel p-8 text-center text-gray-400 font-['JetBrains_Mono'] text-xs">No publications match your search.</div>
          ) : (
            filteredPubs.map(pub => (
              <GlassCard key={pub.id} hoverEffect={true} className="flex flex-col gap-3">
                <div className="flex flex-col gap-2">
                  <h3 className="font-['Space_Grotesk'] text-base font-bold text-white leading-snug">{pub.title}</h3>
                  <p className="text-gray-400 text-xs font-['JetBrains_Mono']">{pub.journal} • {pub.date}</p>
                  <div className="flex flex-wrap gap-2">
                    {pub.tags.map(tag => (
                      <span key={tag} className="domain-tag">{tag}</span>
                    ))}
                  </div>
                </div>
                <div className="mt-1 pt-3 border-t border-white/10 flex flex-wrap justify-between items-center gap-3">
                  {/* Stats */}
                  <div className="flex items-center gap-4 text-gray-400 font-['JetBrains_Mono'] text-xs">
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-base text-[#FBFF00]">volunteer_activism</span>
                      <span>{pub.vouches}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-base text-[#FBFF00]">visibility</span>
                      <span>{pub.views}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-base text-[#FBFF00]">bookmark</span>
                      <span>{pub.bookmarks}</span>
                    </div>
                  </div>
                  {/* Action buttons */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => { navigator.clipboard?.writeText(window.location.href); }}
                      className="flex items-center gap-1 text-gray-400 hover:text-[#FBFF00] transition-colors font-['JetBrains_Mono'] text-xs uppercase cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-base">share</span>
                    </button>
                    <button
                      onClick={() => setSelectedPub(pub)}
                      className="btn-primary px-4 py-1.5 font-['JetBrains_Mono'] text-xs uppercase font-bold tracking-wider cursor-pointer"
                    >
                      Read Abstract
                    </button>
                  </div>
                </div>
              </GlassCard>
            ))
          )}
        </div>
      </section>

      {/* Abstract Modal */}
      <Modal
        isOpen={!!selectedPub}
        onClose={() => setSelectedPub(null)}
        title={selectedPub?.title || 'Publication Abstract'}
        onReadDocument={() => { setReadingPub(selectedPub); setSelectedPub(null); }}
      >
        {selectedPub && (
          <div className="space-y-4">
            <div className="flex justify-between items-center font-mono text-xs text-[#FBFF00]">
              <span>{selectedPub.journal}</span>
              <span>{selectedPub.date}</span>
            </div>
            <div className="flex items-center gap-2 font-['JetBrains_Mono'] text-xs text-gray-400 border-b border-white/10 pb-3">
              <span className="material-symbols-outlined text-sm text-[#FBFF00]">visibility</span>
              <span><span className="text-white font-semibold">{selectedPub.views}</span> researchers read the full document</span>
            </div>
            <p className="text-gray-200 text-sm leading-relaxed">
              This paper presents original research on {selectedPub.title.toLowerCase()}. The study investigates key mechanisms and proposes novel contributions to the field, validated through rigorous experimental methodology and peer review.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {selectedPub.tags.map((tag, i) => (
                <span key={i} className="domain-tag">{tag}</span>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Document Viewer */}
      {readingPub && (
        <DocumentViewer publication={readingPub} onClose={() => setReadingPub(null)} />
      )}
    </main>
  );
}
