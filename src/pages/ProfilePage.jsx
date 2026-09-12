import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import { apiService } from '../services/api';

export default function ProfilePage({ onLogout }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [messageToast, setMessageToast] = useState('');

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

  if (loading || !profile) {
    return (
      <div className="p-12 text-center text-gray-400 font-mono flex flex-col items-center gap-3">
        <span className="material-symbols-outlined text-3xl animate-spin text-[#FBFF00]">progress_activity</span>
        Loading profile parameters...
      </div>
    );
  }

  return (
    <main className="flex-grow w-full max-w-[1440px] mx-auto px-4 md:px-12 pt-8 pb-16 flex flex-col gap-8">
      {/* Toast Notification */}
      {messageToast && (
        <div className="fixed top-20 right-6 z-50 bg-[#FBFF00] text-[#1c1d00] font-['JetBrains_Mono'] text-xs uppercase px-4 py-3 rounded shadow-[0_0_20px_rgba(251,255,0,0.5)] flex items-center gap-2 animate-bounce">
          <span className="material-symbols-outlined text-sm">chat</span>
          {messageToast}
        </div>
      )}

      {/* User Profile Header Card */}
      <GlassCard className="p-8 rounded-lg flex flex-col md:flex-row gap-8 items-start md:items-center">
        <div className="w-32 h-32 md:w-44 md:h-44 rounded-full border-2 border-[#FBFF00]/40 overflow-hidden shrink-0 shadow-[0_0_25px_rgba(251,255,0,0.25)]">
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-grow flex flex-col gap-4">
          <div>
            <h1 className="font-['Space_Grotesk'] text-3xl md:text-4xl font-bold text-white mb-1">
              {profile.name}
            </h1>
            <p className="font-['JetBrains_Mono'] text-xs text-[#FBFF00] uppercase tracking-wider font-semibold">
              {profile.title}
            </p>
          </div>

          <p className="text-gray-300 font-['Geist'] max-w-2xl text-sm leading-relaxed">
            {profile.bio}
          </p>

          <div className="flex gap-4 mt-2">
            <button
              onClick={handleFollowToggle}
              className={`px-6 py-2.5 font-['JetBrains_Mono'] text-xs uppercase tracking-wider transition-all cursor-pointer ${
                profile.following
                  ? 'bg-white/10 text-[#FBFF00] border border-[#FBFF00]'
                  : 'btn-primary'
              }`}
            >
              {profile.following ? 'Following' : 'Follow'}
            </button>

            <button
              onClick={handleMessage}
              className="btn-glass px-6 py-2.5 text-xs uppercase tracking-wider border-[#FBFF00]/40 hover:border-[#FBFF00] cursor-pointer"
            >
              Message
            </button>

            {onLogout && (
              <button
                onClick={onLogout}
                className="px-6 py-2.5 border border-red-500/30 text-red-400 font-['JetBrains_Mono'] text-xs uppercase tracking-wider hover:bg-red-500/10 hover:border-red-500 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm">power_settings_new</span>
                Disconnect
              </button>
            )}
          </div>
        </div>
      </GlassCard>

      {/* Stats Bento Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1 */}
        <GlassCard hoverEffect={true} className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-gray-400 font-['JetBrains_Mono'] text-xs">
            <span className="material-symbols-outlined text-[#FBFF00]">article</span>
            <span>Published Papers</span>
          </div>
          <div className="font-['Space_Grotesk'] text-4xl font-bold text-white my-1">
            {profile.stats.publishedPapers}
          </div>
          <div className="text-gray-400 font-['JetBrains_Mono'] text-xs">
            +{profile.stats.papersThisYear} this year
          </div>
        </GlassCard>

        {/* Card 2 */}
        <GlassCard hoverEffect={true} className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-gray-400 font-['JetBrains_Mono'] text-xs">
            <span className="material-symbols-outlined text-[#FBFF00]">fork_right</span>
            <span>Dataset Forks</span>
          </div>
          <div className="font-['Space_Grotesk'] text-4xl font-bold text-white my-1">
            {profile.stats.datasetForks.toLocaleString()}
          </div>
          <div className="text-gray-400 font-['JetBrains_Mono'] text-xs">
            {profile.stats.globalRank} globally
          </div>
        </GlassCard>

        {/* Card 3 */}
        <GlassCard hoverEffect={true} className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-gray-400 font-['JetBrains_Mono'] text-xs">
            <span className="material-symbols-outlined text-[#FBFF00]">rate_review</span>
            <span>Peer Reviews</span>
          </div>
          <div className="font-['Space_Grotesk'] text-4xl font-bold text-white my-1">
            {profile.stats.peerReviews}
          </div>
          <div className="text-gray-400 font-['JetBrains_Mono'] text-xs">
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
          <button className="text-[#FBFF00] hover:text-white transition-colors font-['JetBrains_Mono'] text-xs uppercase flex items-center gap-1 cursor-pointer">
            View All <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <GlassCard hoverEffect={true} className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
            <div className="flex-grow flex flex-col gap-2">
              <h3 className="text-lg font-bold text-white">Synaptic Weight Decay in Artificial Neural Networks</h3>
              <p className="text-gray-400 text-xs font-['JetBrains_Mono']">Journal of Computational Neuroscience • Oct 2023</p>
              <div className="flex gap-2 mt-1">
                <span className="px-2 py-0.5 bg-white/5 border border-white/15 rounded text-[11px] font-['JetBrains_Mono'] text-[#FBFF00]">
                  Machine Learning
                </span>
                <span className="px-2 py-0.5 bg-white/5 border border-white/15 rounded text-[11px] font-['JetBrains_Mono'] text-[#FBFF00]">
                  Neuroscience
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-gray-400 font-['JetBrains_Mono'] text-xs">
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-base text-[#FBFF00]">visibility</span>
                <span>4.2k</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-base text-[#FBFF00]">bookmark</span>
                <span>312</span>
              </div>
            </div>
          </GlassCard>

          <GlassCard hoverEffect={true} className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
            <div className="flex-grow flex flex-col gap-2">
              <h3 className="text-lg font-bold text-white">Predictive Coding Models of Visual Cortex Processing</h3>
              <p className="text-gray-400 text-xs font-['JetBrains_Mono']">Nature Neuroscience Review • May 2023</p>
              <div className="flex gap-2 mt-1">
                <span className="px-2 py-0.5 bg-white/5 border border-white/15 rounded text-[11px] font-['JetBrains_Mono'] text-[#FBFF00]">
                  Vision
                </span>
                <span className="px-2 py-0.5 bg-white/5 border border-white/15 rounded text-[11px] font-['JetBrains_Mono'] text-[#FBFF00]">
                  Predictive Coding
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-gray-400 font-['JetBrains_Mono'] text-xs">
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-base text-[#FBFF00]">visibility</span>
                <span>8.1k</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-base text-[#FBFF00]">bookmark</span>
                <span>890</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </section>
    </main>
  );
}
