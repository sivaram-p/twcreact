import React from 'react';

export default function Navigation({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'library', label: 'Library', icon: 'database' },
    { id: 'explore', label: 'Explore', icon: 'explore' },
    { id: 'editor', label: 'New Draft', icon: 'edit_note' },
    { id: 'profile', label: 'Profile', icon: 'person' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ];

  return (
    <>
      {/* Sticky Top Header (Desktop & Mobile) */}
      <header className="sticky top-0 z-50 w-full bg-white/5 backdrop-blur-[14px] border-b border-white/15 px-4 md:px-12 py-3 flex items-center justify-between transition-all">
        {/* Brand Logo */}
        <div 
          onClick={() => setActiveTab('library')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <span className="material-symbols-outlined text-[#FBFF00] text-3xl group-hover:rotate-12 transition-transform">
            science
          </span>
          <h1 className="font-['Space_Grotesk'] font-bold text-xl md:text-2xl text-[#FBFF00] tracking-tight m-0 leading-none">
            NEURO_RESEARCH
          </h1>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`font-['JetBrains_Mono'] text-xs uppercase tracking-widest px-3 py-1 transition-all duration-200 border-b-2 cursor-pointer ${
                  isActive
                    ? 'border-[#FBFF00] text-[#FBFF00] font-bold shadow-[inset_0_0_8px_rgba(251,255,0,0.3)] bg-white/5'
                    : 'border-transparent text-gray-300 hover:text-[#FBFF00] hover:border-white/30'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User Profile Badge */}
        <div className="flex items-center gap-3">
          <div 
            onClick={() => setActiveTab('profile')}
            className="hidden md:flex flex-col text-right cursor-pointer"
          >
            <span className="text-xs font-semibold text-white">Dr. Elena Rostova</span>
            <span className="text-[10px] text-[#FBFF00] font-mono">Neural Dynamics</span>
          </div>

          <button 
            onClick={() => setActiveTab('profile')}
            className="w-10 h-10 rounded-full bg-surface-variant border border-white/20 flex items-center justify-center overflow-hidden cursor-pointer hover:border-[#FBFF00] transition-colors"
          >
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
              alt="Dr. Elena Rostova"
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 bg-[#131314]/90 backdrop-blur-[16px] border-t border-white/15 flex justify-around items-center h-16 py-1 px-2">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center w-full h-full rounded transition-all cursor-pointer ${
                isActive
                  ? 'text-[#FBFF00] font-bold bg-white/5 shadow-[inset_0_0_8px_rgba(251,255,0,0.25)]'
                  : 'text-gray-400 hover:text-[#FBFF00]'
              }`}
            >
              <span className="material-symbols-outlined text-xl mb-0.5">
                {item.icon}
              </span>
              <span className="font-['JetBrains_Mono'] text-[10px] tracking-wider uppercase">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
