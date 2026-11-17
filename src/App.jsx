import React, { useState } from 'react';
import Navigation from './components/Navigation';
import LibraryFeed from './pages/LibraryFeed';
import ExplorePage from './pages/ExplorePage';
import DocumentEditor from './pages/DocumentEditor';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';

export default function App() {
  // Auth state: 'login' | 'signup' | 'app'
  const [authScreen, setAuthScreen] = useState('login');
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('library');

  const handleLogin = (userData) => {
    setUser(userData);
    setAuthScreen('app');
  };

  const handleSignup = (userData) => {
    setUser(userData);
    setAuthScreen('app');
  };

  const handleLogout = () => {
    setUser(null);
    setAuthScreen('login');
  };

  // Auth screens (no navigation bar)
  if (authScreen === 'login') {
    return (
      <div className="min-h-screen selection:bg-[#FBFF00] selection:text-[#1c1d00]">
        <LoginPage
          onLogin={handleLogin}
          onNavigateToSignup={() => setAuthScreen('signup')}
        />
      </div>
    );
  }

  if (authScreen === 'signup') {
    return (
      <div className="min-h-screen selection:bg-[#FBFF00] selection:text-[#1c1d00]">
        <SignupPage
          onSignup={handleSignup}
          onNavigateToLogin={() => setAuthScreen('login')}
        />
      </div>
    );
  }

  // Main app after authentication
  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'library':
        return <LibraryFeed />;
      case 'explore':
        return <ExplorePage />;
      case 'editor':
        return <DocumentEditor />;
      case 'profile':
        return <ProfilePage />;
      case 'settings':
        return <SettingsPage onLogout={handleLogout} />;
      default:
        return <LibraryFeed />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-[#FBFF00] selection:text-[#1c1d00] pb-16 md:pb-0">
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} user={user} />
      {renderActiveScreen()}
    </div>
  );
}

