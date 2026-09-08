import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  X, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  ArrowRight, 
  ShieldCheck, 
  Store, 
  KeyRound, 
  Hash, 
  RefreshCw, 
  Sparkles, 
  Check, 
  Send,
  Edit3
} from 'lucide-react';

interface AuthModalProps {
  onSuccessNavigate?: (tab: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onSuccessNavigate }) => {
  const {
    isAuthModalOpen,
    authModalTab,
    pendingVerificationEmail,
    pendingRegistrationNumber,
    pendingResetEmail,
    pendingResetCode,
    setPendingVerificationEmail,
    setPendingRegistrationNumber,
    setPendingResetEmail,
    setPendingResetCode,
    openAuthModal,
    closeAuthModal,
    login,
    loginWithGoogle,
    register,
    forgotPassword,
    verifyResetCode,
    resetPassword,
    verifyEmail,
    resendVerificationCode,
    generateRegistrationNumber,
    validateRegistrationNumber
  } = useAuth();

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [directResetToken, setDirectResetToken] = useState('');
  const [wantToSell, setWantToSell] = useState(false);

  // Status states
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [generatingRegNo, setGeneratingRegNo] = useState(false);
  const [validatingRegNo, setValidatingRegNo] = useState(false);
  const [regNoStatus, setRegNoStatus] = useState<{ checked: boolean; available: boolean; message: string } | null>(null);

  // Resend OTP countdown
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendingCode, setResendingCode] = useState(false);

  // Error and Success Feedback
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [emailExistsError, setEmailExistsError] = useState(false);

  // Handle URL query params for direct email reset link
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get('mode');
      const paramEmail = params.get('email');
      const paramCode = params.get('code');
      const paramToken = params.get('token');

      if (mode === 'resetPassword' || (paramToken && paramEmail)) {
        if (paramEmail) {
          setEmail(paramEmail);
          setPendingResetEmail(paramEmail);
        }
        if (paramCode) {
          setResetCode(paramCode);
        }
        if (paramToken) {
          setDirectResetToken(paramToken);
        }
        openAuthModal('reset');
      }
    } catch {}
  }, []);

  // Synchronize pending verification / reset details if provided
  useEffect(() => {
    if (pendingVerificationEmail && (!email || authModalTab === 'verify')) {
      setEmail(pendingVerificationEmail);
    }
    if (pendingResetEmail && (!email || authModalTab === 'reset')) {
      setEmail(pendingResetEmail);
    }
    if (pendingResetCode && !resetCode) {
      setResetCode(pendingResetCode);
    }
  }, [pendingVerificationEmail, pendingResetEmail, pendingResetCode, authModalTab]);

  // Countdown timer effect for resend button
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Generate initial registration number on opening register tab
  useEffect(() => {
    if (isAuthModalOpen && authModalTab === 'register' && !registrationNumber) {
      handleAutoGenerateRegNumber();
    }
  }, [isAuthModalOpen, authModalTab]);

  if (!isAuthModalOpen) return null;

  const handleAutoGenerateRegNumber = async () => {
    setGeneratingRegNo(true);
    setRegNoStatus(null);
    try {
      const newNum = await generateRegistrationNumber();
      setRegistrationNumber(newNum);
      setRegNoStatus({ checked: true, available: true, message: 'Valid & available registration number' });
    } catch {
      const year = new Date().getFullYear();
      const rand = Math.floor(10000 + Math.random() * 90000);
      const fallback = `ZTR-${year}-${rand}`;
      setRegistrationNumber(fallback);
      setRegNoStatus({ checked: true, available: true, message: 'Assigned registration number' });
    } finally {
      setGeneratingRegNo(false);
    }
  };

  const handleManualRegNoCheck = async (val: string) => {
    const clean = val.trim().toUpperCase();
    setRegistrationNumber(clean);
    if (!clean || clean.length < 4) {
      setRegNoStatus(null);
      return;
    }
    setValidatingRegNo(true);
    try {
      const res = await validateRegistrationNumber(clean);
      setRegNoStatus({ checked: true, available: res.available, message: res.message });
    } catch {
      setRegNoStatus(null);
    } finally {
      setValidatingRegNo(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setEmailExistsError(false);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        if (onSuccessNavigate) {
          // Success
        }
      } else if (res.requiresVerification) {
        // Account unverified, routed to verify tab
        setSuccessMsg(res.message || 'Please enter the 6-digit verification code sent to your email.');
        setResendCooldown(60);
      } else {
        setErrorMsg(res.message || 'Login failed. Please check your credentials.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setEmailExistsError(false);
    setSuccessMsg(null);
    setGoogleLoading(true);

    try {
      const res = await loginWithGoogle();
      if (!res.success) {
        setErrorMsg(res.message || 'Google Sign-In failed.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Google Sign-In error occurred.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setEmailExistsError(false);
    setSuccessMsg(null);
    setLoading(true);

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      setLoading(false);
      return;
    }

    if (regNoStatus && !regNoStatus.available) {
      setErrorMsg('The provided registration number is already in use or invalid. Please choose another or click Auto Generate.');
      setLoading(false);
      return;
    }

    try {
      const res = await register(name, email, password, phone, registrationNumber);
      if (res.success && res.requiresVerification) {
        setSuccessMsg(res.message || `A 6-digit verification code has been dispatched to ${email}.`);
        setResendCooldown(60);
      } else if (res.success) {
        setSuccessMsg('Account registered successfully!');
        if (wantToSell && onSuccessNavigate) {
          onSuccessNavigate('become-seller');
        }
      } else {
        if (res.code === 'auth/email-already-in-use' || res.message?.toLowerCase().includes('already exists')) {
          setEmailExistsError(true);
          setErrorMsg('An account with this email already exists. Please use another email or log in.');
        } else {
          setErrorMsg(res.message || 'Registration failed. Please check your details.');
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setEmailExistsError(false);
    setSuccessMsg(null);
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    try {
      const res = await forgotPassword(cleanEmail);
      if (res.success) {
        setSuccessMsg(res.message || `Password reset instructions and 6-digit code sent to ${cleanEmail}.`);
        setResendCooldown(60);
        setPendingResetEmail(cleanEmail);
        openAuthModal('reset');
      } else {
        setErrorMsg(res.message || 'Could not send password reset email.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    const targetEmail = (email || pendingResetEmail || '').trim().toLowerCase();
    const tokenOrCode = directResetToken || resetCode.trim();

    if (!tokenOrCode) {
      setErrorMsg('Please enter the 6-digit password reset code sent to your email.');
      setLoading(false);
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters long.');
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please ensure both passwords match.');
      setLoading(false);
      return;
    }

    try {
      const res = await resetPassword(tokenOrCode, newPassword, targetEmail);
      if (res.success) {
        setSuccessMsg(res.message || 'Password successfully reset! You are now logged in.');
        setTimeout(() => {
          closeAuthModal();
        }, 1200);
      } else {
        setErrorMsg(res.message || 'Password reset failed. Please verify your code and try again.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred while resetting password.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendResetCode = async () => {
    if (resendCooldown > 0 || resendingCode) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setResendingCode(true);

    const targetEmail = (email || pendingResetEmail || '').trim().toLowerCase();
    try {
      const res = await forgotPassword(targetEmail);
      if (res.success) {
        setSuccessMsg(res.message || 'A fresh 6-digit code has been sent to your email.');
        setResendCooldown(60);
      } else {
        setErrorMsg(res.message || 'Failed to resend reset code.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error requesting new reset code.');
    } finally {
      setResendingCode(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    const cleanCode = verificationCode.trim();
    if (!cleanCode || cleanCode.length < 6) {
      setErrorMsg('Please enter the complete 6-digit verification code.');
      setLoading(false);
      return;
    }

    try {
      const targetEmail = email || pendingVerificationEmail;
      const res = await verifyEmail(cleanCode, targetEmail);
      if (res.success) {
        setSuccessMsg('Email verified successfully! Your account is now active.');
        setTimeout(() => {
          closeAuthModal();
          if (wantToSell && onSuccessNavigate) {
            onSuccessNavigate('become-seller');
          }
        }, 1200);
      } else {
        setErrorMsg(res.message || 'Invalid or expired verification code. Please check and try again.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (resendCooldown > 0 || resendingCode) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setResendingCode(true);

    try {
      const targetEmail = email || pendingVerificationEmail;
      const res = await resendVerificationCode(targetEmail);
      if (res.success) {
        setSuccessMsg(res.message || 'A fresh 6-digit code has been sent to your email.');
        setResendCooldown(60);
      } else {
        setErrorMsg(res.message || 'Failed to resend verification code.');
        if (res.remainingSeconds) {
          setResendCooldown(res.remainingSeconds);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error requesting new code.');
    } finally {
      setResendingCode(false);
    }
  };

  return (
    <div id="auth-modal-overlay" className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div id="auth-modal-container" className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 relative animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          id="btn-close-auth-modal"
          onClick={closeAuthModal}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1.5 rounded-full transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Tab Navigation Header (Login / Register) */}
        {authModalTab !== 'verify' && authModalTab !== 'forgot' && authModalTab !== 'reset' && (
          <div id="auth-modal-tabs" className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-3">
            <button
              id="tab-btn-login"
              type="button"
              onClick={() => {
                openAuthModal('login');
                setErrorMsg(null);
                setEmailExistsError(false);
                setSuccessMsg(null);
              }}
              className={`text-sm font-black pb-1 transition-all ${
                authModalTab === 'login'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              Sign In
            </button>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <button
              id="tab-btn-register"
              type="button"
              onClick={() => {
                openAuthModal('register');
                setErrorMsg(null);
                setEmailExistsError(false);
                setSuccessMsg(null);
              }}
              className={`text-sm font-black pb-1 transition-all ${
                authModalTab === 'register'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              Manual Registration
            </button>
          </div>
        )}

        {/* Google One-Click Auth (Login & Register tabs) */}
        {(authModalTab === 'login' || authModalTab === 'register') && (
          <div id="auth-google-section" className="mb-4">
            <button
              id="btn-google-auth"
              type="button"
              disabled={googleLoading || loading}
              onClick={handleGoogleSignIn}
              className="w-full flex items-center justify-center gap-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-800 dark:text-white font-bold text-xs py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs transition-all disabled:opacity-60 cursor-pointer"
            >
              {googleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>Continue with Google</span>
            </button>

            <div className="relative flex py-3 items-center">
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
              <span className="flex-shrink mx-3 text-[11px] font-bold text-slate-400">or manual account</span>
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
            </div>
          </div>
        )}

        {/* Feedback Messages */}
        {errorMsg && (
          <div id="auth-error-banner" className="mb-4 p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800/80 rounded-2xl text-xs space-y-2.5">
            <div className="flex items-start gap-2 text-rose-950 dark:text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
              <span className="leading-relaxed font-semibold">{errorMsg}</span>
            </div>
            {emailExistsError && (
              <button
                id="btn-switch-to-login-from-error"
                type="button"
                onClick={() => {
                  openAuthModal('login');
                  setErrorMsg(null);
                  setEmailExistsError(false);
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <span>👉 Click here to Log In</span>
              </button>
            )}
          </div>
        )}

        {successMsg && (
          <div id="auth-success-banner" className="mb-4 p-3.5 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800/80 rounded-2xl text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2 font-medium">
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* 1. LOGIN TAB */}
        {authModalTab === 'login' && (
          <form id="form-auth-login" onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="login-input-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-3 font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-bold text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <button
                  id="btn-forgot-password-link"
                  type="button"
                  onClick={() => openAuthModal('forgot')}
                  className="text-amber-500 hover:underline font-bold text-[11px]"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="login-input-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-3 font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <button
              id="btn-submit-login"
              type="submit"
              disabled={loading}
              className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Secure authentication with encrypted credentials & OTP validation.</span>
            </div>
          </form>
        )}

        {/* 2. MANUAL REGISTRATION TAB */}
        {authModalTab === 'register' && (
          <form id="form-auth-register" onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="register-input-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Muhammad Zulqarnain"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Email Address * (Must be Unique)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="register-input-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailExistsError(false);
                  }}
                  placeholder="name@example.com"
                  className={`w-full bg-slate-50 dark:bg-slate-800 border ${
                    emailExistsError ? 'border-rose-500 ring-1 ring-rose-500' : 'border-slate-200 dark:border-slate-700'
                  } rounded-xl pl-9 pr-3 py-2.5 font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500`}
                />
              </div>
              {emailExistsError && (
                <p className="text-[11px] text-rose-500 font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  An account with this email already exists.
                </p>
              )}
            </div>

            {/* Manual Registration Number with Auto-Generate / Validate */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <Hash className="w-3.5 h-3.5 text-amber-500" />
                  Manual Registration Number *
                </label>
                <button
                  id="btn-auto-generate-reg-no"
                  type="button"
                  onClick={handleAutoGenerateRegNumber}
                  disabled={generatingRegNo}
                  className="text-[11px] font-bold text-amber-500 hover:text-amber-600 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  title="Generate unique registration number"
                >
                  {generatingRegNo ? (
                    <RefreshCw className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  <span>Auto Generate</span>
                </button>
              </div>
              <div className="relative">
                <Hash className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="register-input-reg-no"
                  type="text"
                  required
                  value={registrationNumber}
                  onChange={(e) => handleManualRegNoCheck(e.target.value)}
                  placeholder="e.g. ZTR-2026-89412"
                  className={`w-full bg-slate-50 dark:bg-slate-800 border ${
                    regNoStatus?.checked && !regNoStatus.available
                      ? 'border-rose-500'
                      : regNoStatus?.checked && regNoStatus.available
                      ? 'border-emerald-500'
                      : 'border-slate-200 dark:border-slate-700'
                  } rounded-xl pl-9 pr-8 py-2.5 font-mono uppercase font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500`}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {validatingRegNo ? (
                    <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                  ) : regNoStatus?.checked && regNoStatus.available ? (
                    <Check className="w-4 h-4 text-emerald-500" />
                  ) : regNoStatus?.checked && !regNoStatus.available ? (
                    <AlertCircle className="w-4 h-4 text-rose-500" />
                  ) : null}
                </div>
              </div>
              {regNoStatus?.message && (
                <p className={`text-[10px] font-medium mt-1 ${regNoStatus.available ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                  {regNoStatus.message}
                </p>
              )}
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Mobile / WhatsApp (Optional)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="register-input-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0301 5973935"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Password * (min. 6 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="register-input-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Option to also become a seller */}
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 cursor-pointer">
              <input
                id="register-checkbox-seller"
                type="checkbox"
                checked={wantToSell}
                onChange={(e) => setWantToSell(e.target.checked)}
                className="w-4 h-4 text-amber-500 rounded accent-amber-500"
              />
              <div className="text-left">
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1 text-xs">
                  <Store className="w-3.5 h-3.5 text-amber-500" /> Apply to Become a Seller
                </span>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Open your wholesale laptop store, list inventory, and reach buyers nationwide.</p>
              </div>
            </label>

            <button
              id="btn-submit-register"
              type="submit"
              disabled={loading || (regNoStatus?.checked && !regNoStatus.available)}
              className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Registering & Generating OTP...</span>
                </>
              ) : (
                <>
                  <span>Create Account & Send Verification Code</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* 3. EMAIL OTP VERIFICATION SCREEN */}
        {authModalTab === 'verify' && (
          <div id="auth-verify-view" className="space-y-4 text-xs">
            <div className="text-center pb-1">
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-950/60 rounded-2xl flex items-center justify-center mx-auto mb-3 text-amber-600 dark:text-amber-400 shadow-inner">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="font-black text-lg text-slate-900 dark:text-white mb-1">
                Verify Your Email
              </h3>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm mx-auto text-xs">
                We've sent a 6-digit verification code (OTP) to your registered email address.
              </p>
            </div>

            {/* Target Email Banner with Edit Option */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold truncate">
                <Mail className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="truncate">{email || pendingVerificationEmail}</span>
              </div>
              <button
                id="btn-edit-verification-email"
                type="button"
                onClick={() => {
                  openAuthModal('register');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="text-amber-500 hover:text-amber-600 font-bold text-[11px] flex items-center gap-1 shrink-0 ml-2"
                title="Change or fix email address"
              >
                <Edit3 className="w-3 h-3" />
                <span>Edit</span>
              </button>
            </div>

            {/* Verification Code Form */}
            <form id="form-auth-verify" onSubmit={handleVerifySubmit} className="space-y-4">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5 text-center">
                  Enter 6-Digit Code
                </label>
                <input
                  id="input-verification-otp"
                  type="text"
                  required
                  maxLength={6}
                  autoFocus
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="• • • • • •"
                  className="w-full text-center tracking-[0.6em] text-2xl font-mono bg-slate-50 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 focus:border-amber-500 rounded-xl py-3 font-black text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              <button
                id="btn-submit-verify-otp"
                type="submit"
                disabled={loading || verificationCode.length < 6}
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying OTP...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Verify & Activate Account</span>
                  </>
                )}
              </button>
            </form>

            {/* Resend Code Option with 60s Countdown Timer */}
            <div className="text-center pt-2 border-t border-slate-100 dark:border-slate-800">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                Didn't receive the email or code expired?
              </p>
              <button
                id="btn-resend-verification-otp"
                type="button"
                onClick={handleResendCode}
                disabled={resendCooldown > 0 || resendingCode}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-500 hover:text-amber-600 disabled:text-slate-400 dark:disabled:text-slate-600 cursor-pointer disabled:cursor-not-allowed"
              >
                {resendingCode ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending fresh code...</span>
                  </>
                ) : resendCooldown > 0 ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Resend available in {resendCooldown}s</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Resend Verification Code</span>
                  </>
                )}
              </button>
            </div>

            <button
              id="btn-back-to-signin-from-verify"
              type="button"
              onClick={() => openAuthModal('login')}
              className="w-full text-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-bold text-xs pt-1"
            >
              Back to Sign In
            </button>
          </div>
        )}

        {/* 4. FORGOT PASSWORD TAB */}
        {authModalTab === 'forgot' && (
          <form id="form-auth-forgot" onSubmit={handleForgotSubmit} className="space-y-4 text-xs">
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white mb-1">
                Reset Password
              </h3>
              <p className="text-slate-500 mb-3 leading-relaxed">
                Enter your registered account email. A secure password reset email with recovery instructions will be dispatched to your inbox.
              </p>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                Registered Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="forgot-input-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-3 font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <button
              id="btn-submit-forgot"
              type="submit"
              disabled={loading}
              className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending reset link...</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>Send Recovery Email</span>
                </>
              )}
            </button>

            <button
              id="btn-back-to-login-from-forgot"
              type="button"
              onClick={() => openAuthModal('login')}
              className="w-full text-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-bold text-xs"
            >
              Back to Sign In
            </button>
          </form>
        )}

        {/* 5. ENTER RESET CODE & SET NEW PASSWORD SCREEN */}
        {authModalTab === 'reset' && (
          <div id="auth-reset-password-view" className="space-y-4 text-xs">
            <div className="text-center pb-1">
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-950/60 rounded-2xl flex items-center justify-center mx-auto mb-3 text-amber-600 dark:text-amber-400 shadow-inner">
                <KeyRound className="w-6 h-6" />
              </div>
              <h3 className="font-black text-lg text-slate-900 dark:text-white mb-1">
                Create New Password
              </h3>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm mx-auto text-xs">
                Enter the 6-digit password reset code sent to your email and your new password.
              </p>
            </div>

            {/* Email Banner */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold truncate">
                <Mail className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="truncate">{email || pendingResetEmail}</span>
              </div>
              <button
                id="btn-change-reset-email"
                type="button"
                onClick={() => {
                  openAuthModal('forgot');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="text-amber-500 hover:text-amber-600 font-bold text-[11px] flex items-center gap-1 shrink-0 ml-2 cursor-pointer"
                title="Change email"
              >
                <Edit3 className="w-3 h-3" />
                <span>Change</span>
              </button>
            </div>

            <form id="form-auth-reset-password" onSubmit={handleResetPasswordSubmit} className="space-y-3.5">
              {/* 6-Digit Code */}
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  6-Digit Recovery Code *
                </label>
                <input
                  id="reset-input-code"
                  type="text"
                  required
                  maxLength={6}
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="• • • • • •"
                  className="w-full text-center tracking-[0.5em] text-xl font-mono bg-slate-50 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 focus:border-amber-500 rounded-xl py-2.5 font-black text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              {/* New Password */}
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  New Password * (min. 6 characters)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reset-input-new-password"
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Confirm New Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reset-input-confirm-password"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <button
                id="btn-submit-reset-password"
                type="submit"
                disabled={loading || resetCode.length < 6 || !newPassword || newPassword.length < 6}
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer mt-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Resetting Password...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Set New Password & Sign In</span>
                  </>
                )}
              </button>
            </form>

            {/* Resend Code Option */}
            <div className="text-center pt-2 border-t border-slate-100 dark:border-slate-800">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                Didn't receive the email code?
              </p>
              <button
                id="btn-resend-reset-otp"
                type="button"
                onClick={handleResendResetCode}
                disabled={resendCooldown > 0 || resendingCode}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-500 hover:text-amber-600 disabled:text-slate-400 dark:disabled:text-slate-600 cursor-pointer disabled:cursor-not-allowed"
              >
                {resendingCode ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending code...</span>
                  </>
                ) : resendCooldown > 0 ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Resend available in {resendCooldown}s</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Resend Reset Code</span>
                  </>
                )}
              </button>
            </div>

            <button
              id="btn-back-to-login-from-reset"
              type="button"
              onClick={() => openAuthModal('login')}
              className="w-full text-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-bold text-xs pt-1"
            >
              Back to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthModal;
