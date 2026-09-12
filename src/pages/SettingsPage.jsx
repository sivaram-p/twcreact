import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import { apiService } from '../services/api';

export default function SettingsPage({ onLogout }) {
  const [activeSection, setActiveSection] = useState('notifications');
  const [settings, setSettings] = useState({
    emailSummaries: false,
    realtimeAlerts: true,
    collaborationMentions: false
  });
  const [initialState, setInitialState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await apiService.getSettings();
        setSettings(data);
        setInitialState(data);
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    try {
      await apiService.updateSettings(settings);
      setInitialState(settings);
      setToastMessage('Preferences saved successfully!');
      setTimeout(() => setToastMessage(''), 3000);
    } catch (err) {
      console.error('Failed to update settings:', err);
    }
  };

  const handleDiscard = () => {
    if (initialState) {
      setSettings(initialState);
      setToastMessage('Changes discarded.');
      setTimeout(() => setToastMessage(''), 2500);
    }
  };

  const menuItems = [
    { id: 'account', label: 'Account', icon: 'person' },
    { id: 'privacy', label: 'Privacy', icon: 'lock' },
    { id: 'notifications', label: 'Notifications', icon: 'notifications' },
    { id: 'theme', label: 'Theme', icon: 'palette' },
  ];

  if (loading) {
    return (
      <div className="p-12 text-center text-gray-400 font-mono flex flex-col items-center gap-3">
        <span className="material-symbols-outlined text-3xl animate-spin text-[#FBFF00]">progress_activity</span>
        Loading system configuration...
      </div>
    );
  }

  return (
    <main className="flex-grow w-full max-w-[1440px] mx-auto px-4 md:px-12 py-10 pb-24 md:pb-12">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#FBFF00] text-[#1c1d00] font-['JetBrains_Mono'] text-xs uppercase px-4 py-3 rounded shadow-[0_0_20px_rgba(251,255,0,0.5)] flex items-center gap-2 animate-bounce">
          <span className="material-symbols-outlined text-sm">settings_suggest</span>
          {toastMessage}
        </div>
      )}

      {/* Page Title */}
      <div className="mb-8">
        <h2 className="font-['Space_Grotesk'] text-2xl md:text-3xl font-bold text-white mb-1 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#FBFF00]">tune</span>
          System Preferences
        </h2>
        <p className="text-gray-400 font-['Geist'] text-sm">
          Manage your account settings, real-time alert triggers, and application behavior.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Navigation Sidebar (Desktop) */}
        <div className="md:col-span-4 hidden md:block">
          <GlassCard className="p-0 overflow-hidden">
            <nav className="flex flex-col font-['JetBrains_Mono'] text-xs">
              {menuItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`flex items-center gap-4 p-4 text-left transition-all border-l-2 cursor-pointer ${isActive
                        ? 'border-[#FBFF00] bg-white/5 text-[#FBFF00] font-bold shadow-[inset_0_0_15px_rgba(251,255,0,0.15)]'
                        : 'border-transparent text-gray-300 hover:bg-white/5 hover:text-white'
                      }`}
                  >
                    <span className="material-symbols-outlined text-lg">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <div className="h-px bg-white/15 mx-4 my-2"></div>

              <button
                onClick={onLogout}
                className="flex items-center gap-4 p-4 text-left text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">logout</span>
                <span>Log Out</span>
              </button>
            </nav>
          </GlassCard>
        </div>

        {/* Settings Content Area */}
        <div className="col-span-1 md:col-span-8">
          {/* Mobile Category Select */}
          <div className="md:hidden mb-6 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`px-4 py-2 rounded-full font-['JetBrains_Mono'] text-xs whitespace-nowrap cursor-pointer ${activeSection === item.id
                    ? 'bg-[#FBFF00] text-[#1c1d00] font-bold'
                    : 'glass-panel text-gray-300'
                  }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <GlassCard className="flex flex-col gap-8 p-6 md:p-8">
            <div>
              <h3 className="font-['Space_Grotesk'] text-xl font-semibold text-white mb-6 flex items-center gap-2 border-b border-white/15 pb-3">
                <span className="material-symbols-outlined text-[#FBFF00]">notifications</span>
                Alert & Notification Configuration
              </h3>

              <div className="flex flex-col gap-5">
                {/* Toggle 1: Email Summaries */}
                <div className="flex items-center justify-between p-4 bg-black/30 rounded border border-white/10 hover:border-white/20 transition-colors">
                  <div>
                    <h4 className="font-['JetBrains_Mono'] text-xs font-semibold text-white mb-1">
                      Email Summaries
                    </h4>
                    <p className="text-gray-400 text-xs font-['Geist']">
                      Receive a weekly digest of research activity and newly published topological papers.
                    </p>
                  </div>

                  <button
                    onClick={() => handleToggle('emailSummaries')}
                    className={`w-12 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer ${settings.emailSummaries ? 'bg-[#FBFF00]' : 'bg-gray-700'
                      }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full transition-transform ${settings.emailSummaries ? 'bg-black translate-x-6' : 'bg-white translate-x-0'
                        }`}
                    />
                  </button>
                </div>

                {/* Toggle 2: Real-time Analysis Alerts */}
                <div className="flex items-center justify-between p-4 bg-black/30 rounded border border-white/10 hover:border-white/20 transition-colors">
                  <div>
                    <h4 className="font-['JetBrains_Mono'] text-xs font-semibold text-white mb-1">
                      Real-time Analysis Alerts
                    </h4>
                    <p className="text-gray-400 text-xs font-['Geist']">
                      Push notifications when large-scale dataset processing or quantum annealing completes.
                    </p>
                  </div>

                  <button
                    onClick={() => handleToggle('realtimeAlerts')}
                    className={`w-12 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer ${settings.realtimeAlerts ? 'bg-[#FBFF00] shadow-[0_0_10px_rgba(251,255,0,0.5)]' : 'bg-gray-700'
                      }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full transition-transform ${settings.realtimeAlerts ? 'bg-black translate-x-6' : 'bg-white translate-x-0'
                        }`}
                    />
                  </button>
                </div>

                {/* Toggle 3: Collaboration Mentions */}
                <div className="flex items-center justify-between p-4 bg-black/30 rounded border border-white/10 hover:border-white/20 transition-colors">
                  <div>
                    <h4 className="font-['JetBrains_Mono'] text-xs font-semibold text-white mb-1">
                      Collaboration Mentions
                    </h4>
                    <p className="text-gray-400 text-xs font-['Geist']">
                      Notify instantly when team members tag you in draft annotations or reviews.
                    </p>
                  </div>

                  <button
                    onClick={() => handleToggle('collaborationMentions')}
                    className={`w-12 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer ${settings.collaborationMentions ? 'bg-[#FBFF00]' : 'bg-gray-700'
                      }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full transition-transform ${settings.collaborationMentions ? 'bg-black translate-x-6' : 'bg-white translate-x-0'
                        }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-6 border-t border-white/15 flex justify-end gap-4">
              <button
                onClick={handleDiscard}
                className="px-6 py-2.5 btn-glass text-xs uppercase cursor-pointer"
              >
                Discard Changes
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-2.5 btn-primary text-xs uppercase font-bold cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    </main>
  );
}
