import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import { apiService } from '../services/api';

export default function SettingsPage({ onLogout }) {
  const [activeSection, setActiveSection] = useState('notifications');
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');

  // ── Logout confirm ──────────────────────────────────────────────────────────
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // ── Notifications state ─────────────────────────────────────────────────────
  const [settings, setSettings] = useState({
    emailSummaries: false,
    realtimeAlerts: true,
    collaborationMentions: false,
    newPublication: false,
    newPost: false,
    allActivity: false,
    masterMute: false,
    emailFrequency: 'weekly',
  });
  const [initialState, setInitialState] = useState(null);

  // ── Account state ───────────────────────────────────────────────────────────
  const [account, setAccount] = useState({
    name: 'Dr. Elena Rostova',
    email: 'e.rostova@twc.org',
    institution: 'TWC Research Institute',
    domains: ['Cognitive Neuroscience', 'Machine Learning'],
    verified: true,
  });
  const [editingAccount, setEditingAccount] = useState(false);
  const [newDomain, setNewDomain] = useState('');
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [showPass, setShowPass] = useState({ current: false, newPass: false, confirm: false });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // ── Privacy state ───────────────────────────────────────────────────────────
  const [privacy, setPrivacy] = useState({
    profileAccess: 'public',
    mentionAccess: 'followers',
    citationAccess: 'everyone',
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await apiService.getSettings();
        setSettings(prev => ({ ...prev, ...data }));
        setInitialState(prev => ({ ...prev, ...data }));
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    try {
      await apiService.updateSettings(settings);
      setInitialState(settings);
      showToast('Preferences saved successfully!');
    } catch (err) {
      console.error('Failed to update settings:', err);
    }
  };

  const handleDiscard = () => {
    if (initialState) {
      setSettings(initialState);
      showToast('Changes discarded.');
    }
  };

  const menuItems = [
    { id: 'account', label: 'Account', icon: 'person' },
    { id: 'privacy', label: 'Privacy', icon: 'lock' },
    { id: 'notifications', label: 'Notifications', icon: 'notifications' },
    { id: 'theme', label: 'Theme', icon: 'palette' },
  ];

  // ── Toggle widget ───────────────────────────────────────────────────────────
  const Toggle = ({ stateKey, value, onToggle }) => (
    <button
      onClick={() => onToggle(stateKey)}
      className={`w-12 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer flex-shrink-0 ${
        value ? 'bg-[#FBFF00] shadow-[0_0_10px_rgba(251,255,0,0.4)]' : 'bg-gray-700'
      }`}
    >
      <div
        className={`w-5 h-5 rounded-full transition-transform ${
          value ? 'bg-black translate-x-6' : 'bg-white translate-x-0'
        }`}
      />
    </button>
  );

  // ── Pill button ─────────────────────────────────────────────────────────────
  const Pill = ({ active, onClick, children }) => (
    <button
      onClick={onClick}
      className={`font-['JetBrains_Mono'] text-xs px-3 py-1 cursor-pointer transition-colors ${
        active
          ? 'bg-[#FBFF00] text-[#1c1d00] font-bold'
          : 'glass-panel text-gray-300'
      }`}
    >
      {children}
    </button>
  );

  if (loading) {
    return (
      <div className="p-12 text-center text-gray-400 font-mono flex flex-col items-center gap-3">
        <span className="material-symbols-outlined text-3xl animate-spin text-[#FBFF00]">progress_activity</span>
        Loading system configuration...
      </div>
    );
  }

  // ── Sections ────────────────────────────────────────────────────────────────

  const renderAccount = () => (
    <div className="flex flex-col gap-6">
      <h3 className="font-['Space_Grotesk'] text-xl font-semibold text-white flex items-center gap-2 border-b border-white/15 pb-3">
        <span className="material-symbols-outlined text-[#FBFF00]">person</span>
        Account Settings
      </h3>

      {/* Name */}
      <div className="flex flex-col gap-1">
        <label className="font-['JetBrains_Mono'] text-xs text-gray-400 uppercase tracking-widest">Display Name</label>
        <div className="flex gap-2">
          <input
            className="input-glass flex-1 px-4 py-2.5 font-['JetBrains_Mono'] text-sm text-white"
            value={account.name}
            readOnly={!editingAccount}
            onChange={e => setAccount(prev => ({ ...prev, name: e.target.value }))}
          />
          <button
            onClick={() => setEditingAccount(prev => !prev)}
            className="btn-glass px-3 py-2 cursor-pointer"
            title={editingAccount ? 'Done editing' : 'Edit name'}
          >
            <span className="material-symbols-outlined text-sm">{editingAccount ? 'check' : 'edit'}</span>
          </button>
        </div>
      </div>

      {/* Email */}
      <div className="flex flex-col gap-1">
        <label className="font-['JetBrains_Mono'] text-xs text-gray-400 uppercase tracking-widest">Institutional Email</label>
        <div className="flex gap-2 items-center">
          <input
            className="input-glass flex-1 px-4 py-2.5 font-['JetBrains_Mono'] text-sm text-white"
            value={account.email}
            readOnly
          />
          {account.verified && (
            <div className="flex items-center gap-1 flex-shrink-0">
              <span className="material-symbols-outlined text-[#FBFF00] text-sm">verified</span>
              <span className="font-['JetBrains_Mono'] text-xs text-[#FBFF00]">Verified</span>
            </div>
          )}
        </div>
      </div>

      {/* Institution */}
      <div className="flex flex-col gap-1">
        <label className="font-['JetBrains_Mono'] text-xs text-gray-400 uppercase tracking-widest">Research Institution</label>
        <input
          className="input-glass w-full px-4 py-2.5 font-['JetBrains_Mono'] text-sm text-white"
          value={account.institution}
          onChange={e => setAccount(prev => ({ ...prev, institution: e.target.value }))}
        />
      </div>

      {/* Research Domains */}
      <div className="flex flex-col gap-2">
        <label className="font-['JetBrains_Mono'] text-xs text-gray-400 uppercase tracking-widest">Research Domains</label>
        <div className="flex flex-wrap gap-2">
          {account.domains.map((d) => (
            <span key={d} className="domain-tag">
              {d}
              <button
                onClick={() => setAccount(prev => ({ ...prev, domains: prev.domains.filter(x => x !== d) }))}
                className="text-[#111111] hover:opacity-60 cursor-pointer leading-none"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            className="input-glass flex-1 px-4 py-2 font-['JetBrains_Mono'] text-sm text-white"
            placeholder="Add domain..."
            value={newDomain}
            onChange={e => setNewDomain(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && newDomain.trim()) {
                setAccount(prev => ({ ...prev, domains: [...prev.domains, newDomain.trim()] }));
                setNewDomain('');
              }
            }}
          />
          <button
            className="btn-glass px-4 py-2 text-xs uppercase cursor-pointer"
            onClick={() => {
              if (newDomain.trim()) {
                setAccount(prev => ({ ...prev, domains: [...prev.domains, newDomain.trim()] }));
                setNewDomain('');
              }
            }}
          >
            Add
          </button>
        </div>
        <p className="font-['Geist'] text-xs text-gray-500">These will appear on your public profile.</p>
      </div>

      {/* Save / Cancel */}
      <div className="flex gap-3 justify-end pt-2">
        <button onClick={() => showToast('Changes discarded.')} className="btn-glass px-5 py-2 text-xs uppercase cursor-pointer">Cancel</button>
        <button onClick={() => showToast('Account updated!')} className="btn-primary px-5 py-2 text-xs uppercase font-bold cursor-pointer">Save Changes</button>
      </div>

      {/* Change Password */}
      <div className="border-t border-white/10 pt-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="font-['Space_Grotesk'] text-sm font-semibold text-white">Access Key</span>
          <button
            onClick={() => setShowPasswordChange(prev => !prev)}
            className="btn-glass px-4 py-1.5 text-xs uppercase cursor-pointer"
          >
            {showPasswordChange ? 'Cancel' : 'Change Access Key'}
          </button>
        </div>
        {showPasswordChange && (
          <div className="flex flex-col gap-3">
            {(['current', 'newPass', 'confirm']).map((field) => {
              const labels = { current: 'Current Access Key', newPass: 'New Access Key', confirm: 'Confirm New Key' };
              return (
                <div key={field} className="flex flex-col gap-1">
                  <label className="font-['JetBrains_Mono'] text-xs text-gray-400 uppercase tracking-widest">{labels[field]}</label>
                  <div className="flex gap-2 items-center">
                    <input
                      className="input-glass flex-1 px-4 py-2.5 font-['JetBrains_Mono'] text-sm text-white"
                      type={showPass[field] ? 'text' : 'password'}
                      value={passwords[field]}
                      onChange={e => setPasswords(prev => ({ ...prev, [field]: e.target.value }))}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(prev => ({ ...prev, [field]: !prev[field] }))}
                      className="btn-glass px-3 py-2 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-sm">{showPass[field] ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
            <div className="flex justify-end">
              <button onClick={() => showToast('Access key updated!')} className="btn-primary px-5 py-2 text-xs uppercase font-bold cursor-pointer">Update Key</button>
            </div>
          </div>
        )}
      </div>

      {/* Danger Zone */}
      <div className="mt-4">
        <div className="p-4 border-t border-white/10 flex items-center justify-between mt-4">
          <div>
            <h4 className="font-['JetBrains_Mono'] text-xs font-semibold text-white mb-1">Delete Research Account</h4>
            <p className="text-gray-500 text-xs font-['Geist']">Permanently removes your profile, publications, and all associated data.</p>
          </div>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="px-4 py-2 bg-red-600 text-white font-['JetBrains_Mono'] text-xs uppercase font-bold hover:bg-red-700 transition-colors cursor-pointer"
            style={{ borderRadius: 0 }}
          >
            Delete Account
          </button>
        </div>
      </div>

      {/* Delete Confirm Dialog */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="glass-panel border border-red-500/30 p-8 max-w-sm w-full mx-4 flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-red-400 text-2xl">delete_forever</span>
              <h3 className="font-['Space_Grotesk'] text-lg font-bold text-white">Delete Account?</h3>
            </div>
            <p className="font-['Geist'] text-sm text-gray-400">This action is <span className="text-red-400 font-semibold">irreversible</span>. All your research data, publications, and profile will be permanently erased.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowDeleteConfirm(false)} className="btn-glass px-5 py-2 text-xs uppercase cursor-pointer">Cancel</button>
              <button onClick={() => { setShowDeleteConfirm(false); showToast('Account deletion requested.'); }} className="px-5 py-2 bg-red-600 text-white font-['JetBrains_Mono'] text-xs uppercase font-bold hover:bg-red-700 transition-colors cursor-pointer" style={{ borderRadius: 0 }}>Delete Forever</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderPrivacy = () => {
    const rows = [
      {
        label: 'Profile Visibility',
        desc: 'Who can access your researcher profile and publication list.',
        key: 'profileAccess',
        options: [{ label: 'Public', value: 'public' }, { label: 'Researchers Only', value: 'researchers' }, { label: 'Private', value: 'private' }],
      },
      {
        label: 'Mentions & Tags',
        desc: 'Who is allowed to tag or mention you in annotations and discussions.',
        key: 'mentionAccess',
        options: [{ label: 'Everyone', value: 'everyone' }, { label: 'Followers Only', value: 'followers' }, { label: 'No One', value: 'noone' }],
      },
      {
        label: 'Citation Permissions',
        desc: 'Who can formally cite your work within the platform.',
        key: 'citationAccess',
        options: [{ label: 'Everyone', value: 'everyone' }, { label: 'Followers Only', value: 'followers' }, { label: 'Invitation Only', value: 'invitation' }],
      },
    ];

    return (
      <div className="flex flex-col gap-6">
        <h3 className="font-['Space_Grotesk'] text-xl font-semibold text-white flex items-center gap-2 border-b border-white/15 pb-3">
          <span className="material-symbols-outlined text-[#FBFF00]">lock</span>
          Privacy Controls
        </h3>

        <div className="flex flex-col gap-4">
          {rows.map(row => (
            <div key={row.key} className="p-4 bg-black/30 rounded border border-white/10 hover:border-white/20 transition-colors flex flex-col gap-3">
              <div>
                <h4 className="font-['JetBrains_Mono'] text-xs font-semibold text-white mb-1">{row.label}</h4>
                <p className="font-['Geist'] text-xs text-gray-400">{row.desc}</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {row.options.map(opt => (
                  <Pill
                    key={opt.value}
                    active={privacy[row.key] === opt.value}
                    onClick={() => setPrivacy(prev => ({ ...prev, [row.key]: opt.value }))}
                  >
                    {opt.label}
                  </Pill>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button onClick={() => showToast('Privacy settings saved!')} className="btn-primary px-6 py-2.5 text-xs uppercase font-bold cursor-pointer">Save Privacy Settings</button>
        </div>
      </div>
    );
  };

  const renderNotifications = () => (
    <div className="flex flex-col gap-6">
      <h3 className="font-['Space_Grotesk'] text-xl font-semibold text-white flex items-center gap-2 border-b border-white/15 pb-3">
        <span className="material-symbols-outlined text-[#FBFF00]">notifications</span>
        Alert &amp; Notification Configuration
      </h3>

      <div className="flex flex-col gap-4">
        {/* Existing 3 toggles */}
        <div className="flex items-center justify-between p-4 bg-black/30 rounded border border-white/10 hover:border-white/20 transition-colors">
          <div>
            <h4 className="font-['JetBrains_Mono'] text-xs font-semibold text-white mb-1">Email Summaries</h4>
            <p className="text-gray-400 text-xs font-['Geist']">Receive a weekly digest of research activity and newly published topological papers.</p>
          </div>
          <Toggle stateKey="emailSummaries" value={settings.emailSummaries} onToggle={handleToggle} />
        </div>

        <div className="flex items-center justify-between p-4 bg-black/30 rounded border border-white/10 hover:border-white/20 transition-colors">
          <div>
            <h4 className="font-['JetBrains_Mono'] text-xs font-semibold text-white mb-1">Real-time Analysis Alerts</h4>
            <p className="text-gray-400 text-xs font-['Geist']">Push notifications when large-scale dataset processing or quantum annealing completes.</p>
          </div>
          <Toggle stateKey="realtimeAlerts" value={settings.realtimeAlerts} onToggle={handleToggle} />
        </div>

        <div className="flex items-center justify-between p-4 bg-black/30 rounded border border-white/10 hover:border-white/20 transition-colors">
          <div>
            <h4 className="font-['JetBrains_Mono'] text-xs font-semibold text-white mb-1">Collaboration Mentions</h4>
            <p className="text-gray-400 text-xs font-['Geist']">Notify instantly when team members tag you in draft annotations or reviews.</p>
          </div>
          <Toggle stateKey="collaborationMentions" value={settings.collaborationMentions} onToggle={handleToggle} />
        </div>

        {/* Additional toggles */}
        <div className="flex items-center justify-between p-4 bg-black/30 rounded border border-white/10 hover:border-white/20 transition-colors">
          <div>
            <h4 className="font-['JetBrains_Mono'] text-xs font-semibold text-white mb-1">New Publication by Following</h4>
            <p className="text-gray-400 text-xs font-['Geist']">Notify when someone you follow publishes a new paper or dataset.</p>
          </div>
          <Toggle stateKey="newPublication" value={settings.newPublication} onToggle={handleToggle} />
        </div>

        <div className="flex items-center justify-between p-4 bg-black/30 rounded border border-white/10 hover:border-white/20 transition-colors">
          <div>
            <h4 className="font-['JetBrains_Mono'] text-xs font-semibold text-white mb-1">New Post / Annotation</h4>
            <p className="text-gray-400 text-xs font-['Geist']">Notify for new posts and annotations from researchers you follow.</p>
          </div>
          <Toggle stateKey="newPost" value={settings.newPost} onToggle={handleToggle} />
        </div>

        <div className="flex items-center justify-between p-4 bg-black/30 rounded border border-white/10 hover:border-white/20 transition-colors">
          <div>
            <h4 className="font-['JetBrains_Mono'] text-xs font-semibold text-white mb-1">All Activity</h4>
            <p className="text-gray-400 text-xs font-['Geist']">Receive all platform activity notifications without filtering.</p>
          </div>
          <Toggle stateKey="allActivity" value={settings.allActivity} onToggle={handleToggle} />
        </div>

        <div className="flex items-center justify-between p-4 bg-black/30 rounded border border-white/10 hover:border-white/20 transition-colors">
          <div>
            <h4 className="font-['JetBrains_Mono'] text-xs font-semibold text-white mb-1">Master Mute</h4>
            <p className="text-gray-400 text-xs font-['Geist']">Disable ALL notifications completely across all channels.</p>
            {settings.masterMute && (
              <p className="font-['JetBrains_Mono'] text-xs text-[#FBFF00] mt-1">⚠ All notifications are paused</p>
            )}
          </div>
          <Toggle stateKey="masterMute" value={settings.masterMute} onToggle={handleToggle} />
        </div>

        {/* Email digest frequency */}
        <div className="p-4 bg-black/30 rounded border border-white/10 hover:border-white/20 transition-colors flex flex-col gap-3">
          <div>
            <label className="font-['JetBrains_Mono'] text-xs text-gray-400 uppercase tracking-widest">Email Digest Frequency</label>
            <p className="font-['Geist'] text-xs text-gray-500 mt-1">How often you receive a consolidated email summary.</p>
          </div>
          <div className="flex gap-2">
            {['daily', 'weekly', 'monthly'].map(freq => (
              <Pill
                key={freq}
                active={settings.emailFrequency === freq}
                onClick={() => setSettings(prev => ({ ...prev, emailFrequency: freq }))}
              >
                {freq.charAt(0).toUpperCase() + freq.slice(1)}
              </Pill>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button onClick={handleDiscard} className="btn-glass px-6 py-2.5 text-xs uppercase cursor-pointer">Discard Changes</button>
        <button onClick={handleSave} className="btn-primary px-6 py-2.5 text-xs uppercase font-bold cursor-pointer">Save Preferences</button>
      </div>
    </div>
  );

  const renderTheme = () => (
    <div className="flex flex-col gap-6">
      <h3 className="font-['Space_Grotesk'] text-xl font-semibold text-white flex items-center gap-2 border-b border-white/15 pb-3">
        <span className="material-symbols-outlined text-[#FBFF00]">palette</span>
        Visual Theme
      </h3>

      {/* Theme preview card */}
      <div
        className="border border-[#FBFF00]/30 p-6 bg-[#131314] relative overflow-hidden"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-['JetBrains_Mono'] uppercase tracking-widest">
          <span className="material-symbols-outlined text-sm">science</span>
          Current Theme
        </div>
        <div className="absolute bottom-2 right-3 font-['JetBrains_Mono'] text-[9px] text-[#FBFF00]/50 uppercase tracking-widest">
          TWC's Electric Banana
        </div>
      </div>

      <p className="font-['JetBrains_Mono'] text-xs text-gray-500 text-center mt-2">
        TWC's Electric Banana — The only available theme
      </p>

      {/* Coming soon row */}
      <div className="p-4 bg-black/30 border border-white/10 flex items-center gap-3">
        <span className="material-symbols-outlined text-gray-500 text-lg">lock</span>
        <div>
          <p className="font-['JetBrains_Mono'] text-xs text-gray-400">More Themes Coming Soon</p>
          <p className="font-['Geist'] text-xs text-gray-600 mt-0.5">Additional themes will be unlocked in future platform versions.</p>
        </div>
      </div>
    </div>
  );

  const sectionMap = {
    account: renderAccount,
    privacy: renderPrivacy,
    notifications: renderNotifications,
    theme: renderTheme,
  };

  return (
    <main className="flex-grow w-full max-w-[1440px] mx-auto px-4 md:px-12 py-10 pb-24 md:pb-12">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#FBFF00] text-[#1c1d00] font-['JetBrains_Mono'] text-xs uppercase px-4 py-3 shadow-[0_0_20px_rgba(251,255,0,0.5)] flex items-center gap-2 animate-bounce">
          <span className="material-symbols-outlined text-sm">settings_suggest</span>
          {toastMessage}
        </div>
      )}

      {/* Logout Confirm Dialog */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="glass-panel border border-white/20 p-8 max-w-sm w-full mx-4 flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#FBFF00] text-2xl">logout</span>
              <h3 className="font-['Space_Grotesk'] text-lg font-bold text-white">Confirm Sign Out</h3>
            </div>
            <p className="font-['Geist'] text-sm text-gray-400">Are you sure you want to disconnect from your research session?</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowLogoutConfirm(false)} className="btn-glass px-5 py-2 text-xs uppercase cursor-pointer">Cancel</button>
              <button onClick={onLogout} className="px-5 py-2 bg-red-600 text-white font-['JetBrains_Mono'] text-xs uppercase font-bold hover:bg-red-700 transition-colors cursor-pointer" style={{ borderRadius: 0 }}>Sign Out</button>
            </div>
          </div>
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
        {/* Sidebar */}
        <div className="md:col-span-4 hidden md:block">
          <GlassCard className="p-0 overflow-hidden">
            <nav className="flex flex-col font-['JetBrains_Mono'] text-xs">
              {menuItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`flex items-center gap-4 p-4 text-left transition-all border-l-2 cursor-pointer ${
                      isActive
                        ? 'border-[#FBFF00] bg-white/5 text-[#FBFF00] font-bold shadow-[inset_0_0_15px_rgba(251,255,0,0.15)]'
                        : 'border-transparent text-gray-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="material-symbols-outlined text-lg">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <div className="h-px bg-white/15 mx-4 my-2" />

              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="flex items-center gap-4 p-4 text-left text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">logout</span>
                <span>Log Out</span>
              </button>
            </nav>
          </GlassCard>
        </div>

        {/* Content Area */}
        <div className="col-span-1 md:col-span-8">
          {/* Mobile tabs */}
          <div className="md:hidden mb-6 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`px-4 py-2 font-['JetBrains_Mono'] text-xs whitespace-nowrap cursor-pointer ${
                  activeSection === item.id
                    ? 'bg-[#FBFF00] text-[#1c1d00] font-bold'
                    : 'glass-panel text-gray-300'
                }`}
              >
                {item.label}
              </button>
            ))}
            {/* Log Out — mobile only */}
            <button
              onClick={() => setShowLogoutConfirm(true)}
              className="px-4 py-2 font-['JetBrains_Mono'] text-xs whitespace-nowrap cursor-pointer glass-panel text-red-400 flex items-center gap-1.5 shrink-0"
            >
              <span className="material-symbols-outlined text-sm">logout</span>
              Log Out
            </button>
          </div>

          <GlassCard className="flex flex-col gap-8 p-6 md:p-8">
            {(sectionMap[activeSection] || renderNotifications)()}
          </GlassCard>
        </div>
      </div>
    </main>
  );
}
