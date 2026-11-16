import React, { useState } from 'react';

export default function SignupPage({ onSignup, onNavigateToLogin }) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    institution: '',
    domain: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(1); // 2-step form

  const domains = [
    'Cognitive Neuroscience',
    'Neuroinformatics',
    'Computational Biology',
    'Machine Learning',
    'Data Science',
    'Biomedical Engineering',
    'Other',
  ];

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required.';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email.';
    if (!form.institution.trim()) e.institution = 'Institution is required.';
    if (!form.domain) e.domain = 'Select a research domain.';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters.';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match.';
    if (!form.agreeTerms) e.agreeTerms = 'You must agree to the terms.';
    return e;
  };

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: undefined }));
  };

  const handleNext = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required.';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email.';
    if (!form.institution.trim()) e.institution = 'Institution is required.';
    if (!form.domain) e.domain = 'Select a research domain.';
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    // Simulate API call - replace with apiService.register(form) for DRF
    await new Promise(r => setTimeout(r, 1500));
    setLoading(false);
    onSignup && onSignup({ email: form.email, name: form.fullName });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
      {/* Radial glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[700px] h-[700px] rounded-full bg-[#FBFF00]/4 blur-[140px]" />
      </div>

      <div className="w-full max-w-lg relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="material-symbols-outlined text-[#FBFF00] text-4xl">science</span>
            <h1 className="font-['Space_Grotesk'] font-bold text-2xl text-[#FBFF00] tracking-tight">
              NEURO_RESEARCH
            </h1>
          </div>
          <p className="font-['JetBrains_Mono'] text-xs text-gray-400 uppercase tracking-widest">
            Kinetic Lab · Researcher Access Request
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-3 mb-6 px-2">
          {[1, 2].map((s) => (
            <React.Fragment key={s}>
              <div className={`flex items-center gap-2 ${step >= s ? 'text-[#FBFF00]' : 'text-gray-600'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center font-['JetBrains_Mono'] text-xs font-bold border transition-all ${
                  step > s
                    ? 'bg-[#FBFF00] border-[#FBFF00] text-[#1c1d00]'
                    : step === s
                    ? 'border-[#FBFF00] text-[#FBFF00]'
                    : 'border-gray-700 text-gray-600'
                }`}>
                  {step > s ? <span className="material-symbols-outlined text-xs">check</span> : s}
                </div>
                <span className="font-['JetBrains_Mono'] text-[10px] uppercase tracking-wider">
                  {s === 1 ? 'Identity' : 'Credentials'}
                </span>
              </div>
              {s < 2 && <div className={`flex-1 h-px ${step > s ? 'bg-[#FBFF00]/50' : 'bg-white/15'}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* Signup Card */}
        <div className="glass-panel rounded-lg p-8 border border-white/15 shadow-[0_8px_40px_rgba(0,0,0,0.6)]">
          <h2 className="font-['Space_Grotesk'] text-xl font-semibold text-white mb-1">
            {step === 1 ? 'Researcher Identity' : 'Set Credentials'}
          </h2>
          <p className="font-['Geist'] text-sm text-gray-400 mb-8">
            {step === 1
              ? 'Tell us about your research affiliation.'
              : 'Secure your account with a strong access key.'}
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {step === 1 && (
              <>
                {/* Full Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-widest text-gray-400">
                    Full Name / Title
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg">badge</span>
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={(e) => handleChange('fullName', e.target.value)}
                      placeholder="Dr. Jane Doe"
                      className={`input-glass w-full pl-10 pr-4 py-3 rounded font-['Geist'] text-sm text-white placeholder-gray-600 transition-all ${errors.fullName ? 'border-red-500/60' : ''}`}
                    />
                  </div>
                  {errors.fullName && (
                    <div className="animate-slide-in-left flex items-center gap-2 bg-[rgb(251,255,0)] border border-yellow-600/30 px-3 py-1 shadow-md">
                      <span className="material-symbols-outlined text-black text-sm">warning</span>
                      <span className="font-['JetBrains_Mono'] text-xs font-semibold text-black">{errors.fullName}</span>
                    </div>
                  )}
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-widest text-gray-400">
                    Institutional Email
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg">alternate_email</span>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="researcher@institute.edu"
                      className={`input-glass w-full pl-10 pr-4 py-3 rounded font-['Geist'] text-sm text-white placeholder-gray-600 transition-all ${errors.email ? 'border-red-500/60' : ''}`}
                    />
                  </div>
                  {errors.email && (
                    <div className="animate-slide-in-left flex items-center gap-2 bg-[rgb(251,255,0)] border border-yellow-600/30 px-3 py-1 shadow-md">
                      <span className="material-symbols-outlined text-black text-sm">warning</span>
                      <span className="font-['JetBrains_Mono'] text-xs font-semibold text-black">{errors.email}</span>
                    </div>
                  )}
                </div>

                {/* Institution */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-widest text-gray-400">
                    Research Institution
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg">school</span>
                    <input
                      type="text"
                      value={form.institution}
                      onChange={(e) => handleChange('institution', e.target.value)}
                      placeholder="MIT, Stanford, Max Planck, etc."
                      className={`input-glass w-full pl-10 pr-4 py-3 rounded font-['Geist'] text-sm text-white placeholder-gray-600 transition-all ${errors.institution ? 'border-red-500/60' : ''}`}
                    />
                  </div>
                  {errors.institution && (
                    <div className="animate-slide-in-left flex items-center gap-2 bg-[rgb(251,255,0)] border border-yellow-600/30 px-3 py-1 shadow-md">
                      <span className="material-symbols-outlined text-black text-sm">warning</span>
                      <span className="font-['JetBrains_Mono'] text-xs font-semibold text-black">{errors.institution}</span>
                    </div>
                  )}
                </div>

                {/* Research Domain */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-widest text-gray-400">
                    Primary Research Domain
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg">biotech</span>
                    <select
                      value={form.domain}
                      onChange={(e) => handleChange('domain', e.target.value)}
                      className={`input-glass w-full pl-10 pr-4 py-3 rounded font-['Geist'] text-sm text-white appearance-none transition-all ${errors.domain ? 'border-red-500/60' : ''} ${!form.domain ? 'text-gray-600' : ''}`}
                    >
                      <option value="" disabled>Select your domain...</option>
                      {domains.map(d => <option key={d} value={d} className="bg-[#131314]">{d}</option>)}
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none">expand_more</span>
                  </div>
                  {errors.domain && (
                    <div className="animate-slide-in-left flex items-center gap-2 bg-[rgb(251,255,0)] border border-yellow-600/30 px-3 py-1 shadow-md">
                      <span className="material-symbols-outlined text-black text-sm">warning</span>
                      <span className="font-['JetBrains_Mono'] text-xs font-semibold text-black">{errors.domain}</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-primary w-full py-3.5 font-['JetBrains_Mono'] text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  Continue
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
              </>
            )}

            {step === 2 && (
              <>
                {/* Password */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-widest text-gray-400">
                    Access Key (Password)
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg">key</span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={(e) => handleChange('password', e.target.value)}
                      placeholder="Minimum 8 characters"
                      className={`input-glass w-full pl-10 pr-12 py-3 rounded font-['Geist'] text-sm text-white placeholder-gray-600 transition-all ${errors.password ? 'border-red-500/60' : ''}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#FBFF00] transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-lg">{showPassword ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                  {errors.password && (
                    <div className="animate-slide-in-left flex items-center gap-2 bg-[rgb(251,255,0)] border border-yellow-600/30 px-3 py-1 shadow-md">
                      <span className="material-symbols-outlined text-black text-sm">warning</span>
                      <span className="font-['JetBrains_Mono'] text-xs font-semibold text-black">{errors.password}</span>
                    </div>
                  )}
                  {/* Password strength bar */}
                  {form.password && (
                    <div className="flex gap-1 mt-1">
                      {[1,2,3,4].map(i => (
                        <div key={i} className={`flex-1 h-0.5 rounded-full transition-all ${form.password.length >= i * 3 ? 'bg-[#FBFF00]' : 'bg-white/15'}`} />
                      ))}
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-widest text-gray-400">
                    Confirm Access Key
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg">lock</span>
                    <input
                      type="password"
                      value={form.confirmPassword}
                      onChange={(e) => handleChange('confirmPassword', e.target.value)}
                      placeholder="Re-enter password"
                      className={`input-glass w-full pl-10 pr-4 py-3 rounded font-['Geist'] text-sm text-white placeholder-gray-600 transition-all ${errors.confirmPassword ? 'border-red-500/60' : ''}`}
                    />
                    {form.confirmPassword && form.password === form.confirmPassword && (
                      <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-[#FBFF00] text-lg">check_circle</span>
                    )}
                  </div>
                  {errors.confirmPassword && (
                    <div className="animate-slide-in-left flex items-center gap-2 bg-[rgb(251,255,0)] border border-yellow-600/30 px-3 py-1 shadow-md">
                      <span className="material-symbols-outlined text-black text-sm">warning</span>
                      <span className="font-['JetBrains_Mono'] text-xs font-semibold text-black">{errors.confirmPassword}</span>
                    </div>
                  )}
                </div>

                {/* Terms */}
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div
                    onClick={() => handleChange('agreeTerms', !form.agreeTerms)}
                    className={`w-5 h-5 shrink-0 mt-0.5 rounded-sm border flex items-center justify-center transition-all cursor-pointer ${form.agreeTerms ? 'bg-[#FBFF00] border-[#FBFF00]' : 'border-white/30 bg-white/5'}`}
                  >
                    {form.agreeTerms && <span className="material-symbols-outlined text-[#1c1d00] text-xs">check</span>}
                  </div>
                  <span className="font-['Geist'] text-xs text-gray-400 leading-relaxed">
                    I agree to the{' '}
                    <span className="text-[#FBFF00] hover:underline cursor-pointer">Research Platform Terms</span>
                    {' '}and{' '}
                    <span className="text-[#FBFF00] hover:underline cursor-pointer">Data Usage Policy</span>.
                  </span>
                </label>
                {errors.agreeTerms && (
                    <div className="animate-slide-in-left flex items-center gap-2 bg-[rgb(251,255,0)] border border-yellow-600/30 px-3 py-1 shadow-md">
                      <span className="material-symbols-outlined text-black text-sm">warning</span>
                      <span className="font-['JetBrains_Mono'] text-xs font-semibold text-black">{errors.agreeTerms}</span>
                    </div>
                  )}

                <div className="flex gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn-glass px-5 py-3.5 font-['JetBrains_Mono'] text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">arrow_back</span>
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary flex-1 py-3.5 font-['JetBrains_Mono'] text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                        Creating Account...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-sm">rocket_launch</span>
                        Request Access
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </form>

          {/* Login Link */}
          <p className="mt-8 text-center font-['Geist'] text-sm text-gray-400">
            Already have access?{' '}
            <button
              onClick={onNavigateToLogin}
              className="text-[#FBFF00] font-semibold hover:underline cursor-pointer"
            >
              Sign in
            </button>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center mt-6 font-['JetBrains_Mono'] text-[10px] text-gray-600 uppercase tracking-wider">
          Secured by Kinetic Lab · Research Division
        </p>
      </div>
    </div>
  );
}
