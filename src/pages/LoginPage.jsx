import React, { useState } from 'react';

export default function LoginPage({ onLogin, onNavigateToSignup }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForgotKey, setShowForgotKey] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotError, setForgotError] = useState('');

  const handleSendOTP = () => {
    if (!forgotEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setForgotError('Enter a valid institutional email.');
      return;
    }
    setForgotError('');
    // TODO: integrate OTP send API
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    setLoading(true);
    // Simulate API call - replace with apiService.login(email, password) for DRF
    await new Promise(r => setTimeout(r, 1200));
    setLoading(false);
    onLogin && onLogin({ email });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
      {/* Subtle radial glow behind the card */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[600px] rounded-full bg-[#FBFF00]/5 blur-[120px]" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="material-symbols-outlined text-[#FBFF00] text-4xl">science</span>
            <h1 className="font-['Space_Grotesk'] font-bold text-2xl text-[#FBFF00] tracking-tight">
              TECH WIN CLUB
            </h1>
          </div>
          <p className="font-['JetBrains_Mono'] text-xs text-gray-400 uppercase tracking-widest">
            Technology Research Platform
          </p>
        </div>

        {/* Login Card */}
        <div className="glass-panel rounded-lg p-8 border border-white/15 shadow-[0_8px_40px_rgba(0,0,0,0.6)]">

          {showForgotKey ? (
            /* ── Forgot Access Key panel ── */
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#FBFF00] text-2xl">key_off</span>
                <h2 className="font-['Space_Grotesk'] text-xl font-semibold text-white">Recover Access Key</h2>
              </div>
              <p className="font-['Geist'] text-sm text-gray-400 -mt-3">
                Enter your institutional email to receive a one-time verification code.
              </p>

              {/* Email input */}
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg">
                  alternate_email
                </span>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => { setForgotEmail(e.target.value); setForgotError(''); }}
                  placeholder="researcher@institute.edu"
                  className="input-glass w-full pl-10 pr-4 py-3 rounded font-['Geist'] text-sm text-white placeholder-gray-600 focus:border-[#FBFF00] transition-all"
                />
              </div>

              {/* Error */}
              {forgotError && (
                <div className="animate-slide-in-left flex items-center gap-2 bg-[rgb(251,255,0)] border border-yellow-600/30 px-3 py-1 shadow-md">
                  <span className="material-symbols-outlined text-black text-sm">warning</span>
                  <span className="font-['JetBrains_Mono'] text-xs font-semibold text-black">{forgotError}</span>
                </div>
              )}

              {/* Send OTP button */}
              <button
                type="button"
                onClick={handleSendOTP}
                className="btn-primary w-full py-3.5 font-['JetBrains_Mono'] text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">send</span>
                Send OTP
              </button>

              {/* Back link */}
              <button
                type="button"
                onClick={() => { setShowForgotKey(false); setForgotEmail(''); setForgotError(''); }}
                className="font-['JetBrains_Mono'] text-xs text-gray-500 hover:text-[#FBFF00] transition-colors cursor-pointer uppercase tracking-wider text-center"
              >
                ← Back to Sign In
              </button>
            </div>
          ) : (
            /* ── Normal login form ── */
            <>
          <h2 className="font-['Space_Grotesk'] text-xl font-semibold text-white mb-1">
            Sign in
          </h2>
          <p className="font-['Geist'] text-sm text-gray-400 mb-8">
            Access your research repository.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Email Field */}
            <div className="flex flex-col gap-1.5">
              <label className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-widest text-gray-400">
                Institutional Email
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg">
                  alternate_email
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="researcher@institute.edu"
                  className="input-glass w-full pl-10 pr-4 py-3 rounded font-['Geist'] text-sm text-white placeholder-gray-600 focus:border-[#FBFF00] transition-all"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-1.5">
              <label className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-widest text-gray-400">
                Access Key / Password
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg">
                  key
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="input-glass w-full pl-10 pr-12 py-3 rounded font-['Geist'] text-sm text-white placeholder-gray-600 focus:border-[#FBFF00] transition-all"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#FBFF00] transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="animate-slide-in-left flex items-center gap-2 bg-[rgb(251,255,0)] border border-yellow-600/30 px-3 py-1 shadow-md">
                <span className="material-symbols-outlined text-black text-sm">warning</span>
                <span className="font-['JetBrains_Mono'] text-xs font-semibold text-black">
                  {error}
                </span>
              </div>
            )}

            {/* Forgot Password */}
            <div className="text-right -mt-3">
              <button
                type="button"
                onClick={() => setShowForgotKey(true)}
                className="font-['JetBrains_Mono'] text-xs text-gray-500 hover:text-[#FBFF00] transition-colors cursor-pointer uppercase tracking-wider"
              >
                Forgot access key?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 font-['JetBrains_Mono'] text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                  Authenticating...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm">login</span>
                  Access Lab
                </>
              )}
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-white/10" />
              <span className="font-['JetBrains_Mono'] text-[10px] text-gray-600 uppercase">or</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* SSO / OAuth button */}
            <button
              type="button"
              className="btn-glass w-full py-3 font-['JetBrains_Mono'] text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">account_circle</span>
              Continue with Institutional SSO
            </button>
          </form>

          {/* Sign Up Link */}
          <p className="mt-8 text-center font-['Geist'] text-sm text-gray-400">
            New researcher?{' '}
            <button
              onClick={onNavigateToSignup}
              className="text-[#FBFF00] font-semibold hover:underline cursor-pointer"
            >
              Request access
            </button>
          </p>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="text-center mt-6 font-['JetBrains_Mono'] text-[10px] text-gray-600 uppercase tracking-wider">
          Secured by Elder Board · Research Division
        </p>
      </div>
    </div>
  );
}