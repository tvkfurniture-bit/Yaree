import React, { useState } from 'react';
import { DemoBadge } from '../../components/Badges';
import { IconCheck, IconShieldCheck } from '../../components/Icons';
import { useAuth } from '../../hooks/useAuth';
import { useAppStore } from '../../stores/appStore';
import type { SupportedLocale } from '../../types/domain';
import {
  isValidEmail,
  isValidSixDigitOtp,
  validateOnboardingInput,
} from '../../utils/validators';

export const HowItWorksPage: React.FC = () => {
  const { navigate, setTaskPostModalOpen } = useAppStore();

  return (
    <section className="hm-section">
      <div className="hm-container" style={{ display: 'grid', gap: '28px' }}>
        <div>
          <span className="hm-badge hm-badge-brand" style={{ marginBottom: '10px' }}>
            Transparent Marketplace Mechanics
          </span>
          <h1>How HIREME Works</h1>
          <p style={{ maxWidth: '720px' }}>
            HIREME unifies a packaged Service Marketplace, a custom-quote Task Marketplace, and a
            Business Workforce channel on one verified profile and booking infrastructure.
          </p>
        </div>

        <div className="hm-grid-3">
          <div className="hm-card">
            <h3>1. For Earners (18+)</h3>
            <p style={{ fontSize: '0.9rem' }}>
              Sign in via Email OTP, confirm 18+ eligibility, publish skills and services, toggle
              availability ON/OFF, and apply to open tasks at zero cost.
            </p>
          </div>
          <div className="hm-card">
            <h3>2. For Customers</h3>
            <p style={{ fontSize: '0.9rem' }}>
              Book fixed-rate services directly or post a structured task to compare worker
              quotations, schedules, and verified portfolios before confirming.
            </p>
          </div>
          <div className="hm-card">
            <h3>3. Protected Delivery</h3>
            <p style={{ fontSize: '0.9rem' }}>
              Remote bookings integrate Google Meet; physical bookings track check-in/check-out.
              Only completed transactions generate public reviews.
            </p>
          </div>
        </div>

        <div className="hm-card-sand" style={{ padding: '24px' }}>
          <h3>Illustrative Unit Economics Example</h3>
          <p style={{ margin: '0 0 12px', fontSize: '0.9rem' }}>
            Sample breakdown for a hypothetical ₹1,000 completed service (proposed 10% commission model):
          </p>
          <div className="hm-grid-3">
            <div className="hm-card">
              <div style={{ fontSize: '0.8rem', color: 'var(--hm-text-soft)' }}>Customer Payment (GMV)</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>₹1,000</div>
            </div>
            <div className="hm-card">
              <div style={{ fontSize: '0.8rem', color: 'var(--hm-text-soft)' }}>Worker Gross Allocation</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--hm-primary-dark)' }}>₹900</div>
            </div>
            <div className="hm-card">
              <div style={{ fontSize: '0.8rem', color: 'var(--hm-text-soft)' }}>Platform Gross Commission</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>₹100</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button type="button" className="hm-btn hm-btn-primary" onClick={() => navigate('explore-services')}>
            Explore Services
          </button>
          <button type="button" className="hm-btn hm-btn-outline" onClick={() => setTaskPostModalOpen(true)}>
            Post a Task
          </button>
        </div>
      </div>
    </section>
  );
};

export const BecomeWorkerPage: React.FC = () => {
  const { navigate } = useAppStore();

  const charterRules = [
    'No fee to register, publish a profile, set availability, or apply for tasks.',
    'No misleading earning promises or compulsory purchase of training or kits.',
    'Clear scope and INR compensation shown before accepting any work.',
    'Home addresses and private identity documents are never shown publicly.',
    'Zero penalties for declining unsuitable work or pausing availability.',
    'Safety features for physical jobs: check-in/out logs and report/block tools.',
  ];

  return (
    <section className="hm-section">
      <div className="hm-container" style={{ display: 'grid', gap: '28px' }}>
        <div className="hm-card" style={{ padding: '28px', background: 'var(--hm-primary-soft)' }}>
          <span className="hm-badge hm-badge-brand" style={{ marginBottom: '10px' }}>
            18+ Eligible · Pan-India Digital &amp; Kolkata Pilot Physical
          </span>
          <h1>Monetize Your Time and Skills on Your Terms</h1>
          <p style={{ maxWidth: '680px', color: 'var(--hm-text)' }}>
            Built for students, homemakers, skilled technicians, freelancers, and job-seekers
            across India. Create your shareable digital professional page in minutes.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '14px' }}>
            <button type="button" className="hm-btn hm-btn-primary" onClick={() => navigate('sign-in')}>
              Register with Email OTP
            </button>
            <button type="button" className="hm-btn hm-btn-outline" onClick={() => navigate('browse-tasks')}>
              Preview Open Tasks
            </button>
          </div>
        </div>

        <div className="hm-card">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconShieldCheck size={22} /> HIREME Worker Protection Charter
          </h2>
          <div className="hm-grid-2" style={{ marginTop: '14px' }}>
            {charterRules.map((rule) => (
              <div key={rule} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <span className="hm-badge hm-badge-success" style={{ padding: '6px' }}>
                  <IconCheck size={14} />
                </span>
                <span style={{ fontSize: '0.92rem', color: 'var(--hm-text-muted)' }}>{rule}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export const SignInPage: React.FC = () => {
  const { navigate } = useAppStore();
  const {
    effectiveMode,
    onboardingRequired,
    requestOtp,
    verifyOtp,
    completeOnboarding,
    enterDemoWorkspace,
  } = useAuth();

  const [step, setStep] = useState<'EMAIL' | 'OTP' | 'ONBOARDING'>(
    onboardingRequired ? 'ONBOARDING' : 'EMAIL'
  );
  const [email, setEmail] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [maskedTarget, setMaskedTarget] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [fullName, setFullName] = useState('');
  const [city, setCity] = useState('Kolkata');
  const [intent, setIntent] = useState<'EARN' | 'HIRE' | 'BOTH' | 'BUSINESS'>('BOTH');
  const [preferredLocale, setPreferredLocale] = useState<SupportedLocale>('en-IN');
  const [ageConfirmed18Plus, setAgeConfirmed18Plus] = useState(false);
  const [dpdpConsentAccepted, setDpdpConsentAccepted] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const res = await requestOtp(email.trim().toLowerCase());
      setChallengeId(res.challengeId);
      setMaskedTarget(res.maskedTarget);
      setStep('OTP');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send verification code.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidSixDigitOtp(otpCode)) {
      setError('Enter the 6-digit verification code.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const res = await verifyOtp(challengeId, email.trim().toLowerCase(), otpCode.trim());
      if (res.onboardingRequired) {
        setStep('ONBOARDING');
      } else {
        const isAdminUser = res.user.roles.includes('SUPER_ADMIN');
        const isWorkerUser = res.user.roles.includes('WORKER');
        navigate(isAdminUser ? 'admin-overview' : isWorkerUser ? 'worker-dashboard' : 'customer-dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateOnboardingInput({
      fullName,
      city,
      ageConfirmed18Plus,
      dpdpConsentAccepted,
    });
    if (!check.valid) {
      setError(Object.values(check.errors)[0]);
      return;
    }
    setError('');
    setBusy(true);
    try {
      await completeOnboarding({
        fullName: fullName.trim(),
        city: city.trim(),
        intent,
        preferredLocale,
        ageConfirmed18Plus,
        dpdpConsentAccepted,
      });
      navigate(intent === 'HIRE' || intent === 'BUSINESS' ? 'customer-dashboard' : 'worker-dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Onboarding failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="hm-section">
      <div className="hm-container" style={{ maxWidth: '520px' }}>
        <div className="hm-card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
            <h1 style={{ margin: 0, fontSize: '1.65rem' }}>
              {step === 'ONBOARDING' ? 'Complete 18+ Onboarding' : 'Sign In with Email OTP'}
            </h1>
            {effectiveMode === 'demo' && <DemoBadge label="Demo Auth Mode" />}
          </div>

          <p style={{ fontSize: '0.9rem' }}>
            {step === 'EMAIL' && 'Passwordless OTP verification—no Google OAuth Client ID required.'}
            {step === 'OTP' && `Enter the 6-digit verification code sent to ${maskedTarget}.`}
            {step === 'ONBOARDING' && 'Confirm age eligibility (18+) and privacy consent to activate your account.'}
          </p>

          {step === 'EMAIL' && (
            <form onSubmit={handleRequestOtp}>
              <div className="hm-field">
                <label htmlFor="auth-email">Email Address</label>
                <input
                  id="auth-email"
                  className="hm-input"
                  type="email"
                  placeholder="name@example.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              {error && <p className="hm-error-text">{error}</p>}
              <button type="submit" className="hm-btn hm-btn-primary" style={{ width: '100%' }} disabled={busy}>
                {busy ? 'Sending OTP...' : 'Send Verification Code'}
              </button>
            </form>
          )}

          {step === 'OTP' && (
            <form onSubmit={handleVerifyOtp}>
              {effectiveMode === 'demo' && (
                <div className="hm-card-sand" style={{ padding: '10px 12px', marginBottom: '12px', fontSize: '0.82rem' }}>
                  Demo Mode: Enter any 6 digits (e.g., <code>123456</code>) to preview authenticated screens, or connect a live GAS <code>/exec</code> backend for real email OTP delivery.
                </div>
              )}
              <div className="hm-field">
                <label htmlFor="auth-otp">6-Digit Verification Code</label>
                <input
                  id="auth-otp"
                  className="hm-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                />
              </div>
              {error && <p className="hm-error-text">{error}</p>}
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" className="hm-btn hm-btn-secondary" onClick={() => setStep('EMAIL')}>
                  Change Email
                </button>
                <button type="submit" className="hm-btn hm-btn-primary" style={{ flex: 1 }} disabled={busy}>
                  {busy ? 'Verifying...' : 'Verify & Continue'}
                </button>
              </div>
            </form>
          )}

          {step === 'ONBOARDING' && (
            <form onSubmit={handleOnboarding}>
              <div className="hm-field">
                <label htmlFor="onb-name">Full Name</label>
                <input
                  id="onb-name"
                  className="hm-input"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div className="hm-grid-2">
                <div className="hm-field">
                  <label htmlFor="onb-city">City</label>
                  <input
                    id="onb-city"
                    className="hm-input"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>
                <div className="hm-field">
                  <label htmlFor="onb-lang">Language</label>
                  <select
                    id="onb-lang"
                    className="hm-select"
                    value={preferredLocale}
                    onChange={(e) => setPreferredLocale(e.target.value as SupportedLocale)}
                  >
                    <option value="en-IN">English (India)</option>
                    <option value="hi-IN">हिन्दी</option>
                    <option value="bn-IN">বাংলা</option>
                  </select>
                </div>
              </div>
              <div className="hm-field">
                <label htmlFor="onb-intent">Primary Goal</label>
                <select
                  id="onb-intent"
                  className="hm-select"
                  value={intent}
                  onChange={(e) => setIntent(e.target.value as 'EARN' | 'HIRE' | 'BOTH' | 'BUSINESS')}
                >
                  <option value="BOTH">Earn &amp; Hire (Dual Role)</option>
                  <option value="EARN">Earn Money (Worker)</option>
                  <option value="HIRE">Hire Professionals (Customer)</option>
                  <option value="BUSINESS">Business Workforce Account</option>
                </select>
              </div>

              <label style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '0.86rem', marginBottom: '10px' }}>
                <input
                  type="checkbox"
                  checked={ageConfirmed18Plus}
                  onChange={(e) => setAgeConfirmed18Plus(e.target.checked)}
                />
                <span>I confirm that I am 18 years of age or older.</span>
              </label>

              <label style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '0.86rem', marginBottom: '14px' }}>
                <input
                  type="checkbox"
                  checked={dpdpConsentAccepted}
                  onChange={(e) => setDpdpConsentAccepted(e.target.checked)}
                />
                <span>I consent to HIREME processing my profile &amp; booking data per the DPDP privacy notice.</span>
              </label>

              {error && <p className="hm-error-text">{error}</p>}
              <button type="submit" className="hm-btn hm-btn-primary" style={{ width: '100%' }} disabled={busy}>
                {busy ? 'Saving...' : 'Activate Account'}
              </button>
            </form>
          )}

          {effectiveMode === 'demo' && step !== 'ONBOARDING' && (
            <div style={{ marginTop: '22px', paddingTop: '16px', borderTop: '1px solid var(--hm-border)' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--hm-text-soft)', marginBottom: '8px' }}>
                QUICK DEMONSTRATION WORKSPACE PREVIEWS
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" className="hm-btn hm-btn-outline hm-btn-sm" onClick={() => enterDemoWorkspace('WORKER')}>
                  Worker View
                </button>
                <button type="button" className="hm-btn hm-btn-outline hm-btn-sm" onClick={() => enterDemoWorkspace('CUSTOMER')}>
                  Customer View
                </button>
                <button type="button" className="hm-btn hm-btn-outline hm-btn-sm" onClick={() => enterDemoWorkspace('ADMIN')}>
                  Admin View
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
