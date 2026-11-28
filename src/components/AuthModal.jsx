import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  User,
  Lock,
  Phone,
  Mail,
  Calendar,
  Briefcase,
  Eye,
  EyeOff,
  Send,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Info,
  ShieldCheck,
  Check,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AuthModal() {
  const {
    authModalState,
    closeAuthModal,
    openAuthModal,
    loginUser,
    registerUser,
    verifyRegistrationOtp,
    requestAccountRecovery,
    resetPasswordWithToken,
    sendRegistrationOtpAgain,
    currentUser
  } = useApp();

  const { isOpen, view, email, pendingRegistration, generatedOtp } = authModalState;

  // View state: 'signin' | 'register' | 'otp' | 'retrieve' | 'reset_password' | 'otp_success_dialog'
  const [currentView, setCurrentView] = useState('signin');

  // Password visibility toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form states: Sign In
  const [signInForm, setSignInForm] = useState({
    username: '',
    password: ''
  });
  const [signInError, setSignInError] = useState('');

  // Form states: Register
  const [registerForm, setRegisterForm] = useState({
    fullName: '',
    contactNumber: '',
    email: '',
    dob: '',
    sector: 'Information Technology',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [registerError, setRegisterError] = useState('');

  // Form states: OTP (6 digits)
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [showOtpSuccessDialog, setShowOtpSuccessDialog] = useState(false);
  const otpInputRefs = useRef([]);

  // Form states: Retrieve Account (Forgot User ID / Password)
  const [recoveryType, setRecoveryType] = useState('forgot_username'); // 'forgot_username' | 'forgot_password'
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryPhone, setRecoveryPhone] = useState('');
  const [recoveryMessage, setRecoveryMessage] = useState(null);
  const [recoveryLoading, setRecoveryLoading] = useState(false);

  // Form states: Reset Password
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  // Sync internal view with context
  useEffect(() => {
    if (view) {
      setCurrentView(view);
      setSignInError('');
      setRegisterError('');
      setOtpError('');
      setRecoveryMessage(null);
    }
  }, [view, isOpen]);

  // Handle OTP countdown timer
  useEffect(() => {
    let timer;
    if (currentView === 'otp' && resendTimer > 0) {
      timer = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [currentView, resendTimer]);

  if (!isOpen) return null;

  // Sectors list specified by user
  const sectors = [
    'Information Technology',
    'Medical',
    'Real Estate',
    'Agriculture',
    'Education',
    'Government',
    'Private',
    'Business',
    'Banking',
    'Accounts'
  ];

  // 1. Handle Sign In
  const handleSignInSubmit = (e) => {
    e.preventDefault();
    setSignInError('');
    if (!signInForm.username || !signInForm.password) {
      setSignInError('Please enter your Username and Password.');
      return;
    }

    const res = loginUser(signInForm.username, signInForm.password);
    if (res.success) {
      closeAuthModal();
    } else {
      setSignInError(res.error || 'Invalid Username or Password. Please try again.');
    }
  };

  // 2. Handle Register Submit -> Trigger OTP
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegisterError('');

    if (!registerForm.fullName.trim()) {
      setRegisterError('Please enter your Full Name.');
      return;
    }
    if (!registerForm.contactNumber.trim()) {
      setRegisterError('Please enter your Contact Number.');
      return;
    }
    if (!registerForm.email.trim() || !registerForm.email.includes('@')) {
      setRegisterError('Please enter a valid Email ID.');
      return;
    }
    if (!registerForm.username.trim()) {
      setRegisterError('Please choose a Username.');
      return;
    }
    if (!registerForm.password || registerForm.password.length < 4) {
      setRegisterError('Password must be at least 4 characters long.');
      return;
    }
    if (registerForm.password !== registerForm.confirmPassword) {
      setRegisterError('Password and Confirm Password do not match.');
      return;
    }

    const res = await registerUser(registerForm);
    if (res.success) {
      setOtpDigits(['', '', '', '', '', '']);
      setResendTimer(60);
      setCanResend(false);
      setCurrentView('otp');
    } else {
      setRegisterError(res.error || 'Registration failed. Please check your details.');
    }
  };

  // 3. Handle OTP Digits Input
  const handleOtpDigitChange = (index, value) => {
    // Only accept numeric digit
    const char = value.slice(-1).replace(/[^0-9]/g, '');
    const newDigits = [...otpDigits];
    newDigits[index] = char;
    setOtpDigits(newDigits);
    setOtpError('');

    // Auto advance focus
    if (char && index < 5 && otpInputRefs.current[index + 1]) {
      otpInputRefs.current[index + 1].focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0 && otpInputRefs.current[index - 1]) {
      otpInputRefs.current[index - 1].focus();
    }
  };

  // 4. Handle Verify OTP
  const handleVerifyOtpSubmit = (e) => {
    e.preventDefault();
    const enteredCode = otpDigits.join('');

    if (enteredCode.length < 6) {
      setOtpError('Please enter the full 6-digit OTP code.');
      return;
    }

    const res = verifyRegistrationOtp(enteredCode);
    if (res.success) {
      // User requirement:
      // "ఇక్కడ otp ఇవ్వంగాల్నే ఒక మెసేజ్ బాక్స్ అప్పీర్ అవ్వాలి otp success click ok to go login page .. అని వచ్చి కok క్లిక్ చెయ్యంగాల్నే లాగిన్ పేజీ కి వెళ్ళాలి."
      setShowOtpSuccessDialog(true);
    } else {
      // User requirement:
      // "otp తప్పు ఇస్తే రాంగ్ ఓటీపీ అని చెప్పి same popup లో ఉండాలి"
      setOtpError('Wrong OTP! Please enter the correct OTP.');
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (!canResend) return;
    setCanResend(false);
    setResendTimer(60);
    setOtpError('');
    await sendRegistrationOtpAgain();
  };

  // 5. Handle Retrieve Account (Forgot User ID / Forgot Password)
  const handleRetrieveSubmit = async (e) => {
    e.preventDefault();
    setRecoveryMessage(null);

    if (!recoveryEmail.trim() && !recoveryPhone.trim()) {
      setRecoveryMessage({ type: 'error', text: 'Please enter your registered Email ID or Contact Number.' });
      return;
    }

    setRecoveryLoading(true);
    const res = await requestAccountRecovery({
      type: recoveryType,
      email: recoveryEmail.trim(),
      phone: recoveryPhone.trim()
    });
    setRecoveryLoading(false);

    if (res.success) {
      setRecoveryMessage({
        type: 'success',
        text: res.message || (recoveryType === 'forgot_username'
          ? 'Your User ID has been sent to your registered Email ID.'
          : 'Password reset link has been sent to your registered Email ID.')
      });
    } else {
      setRecoveryMessage({
        type: 'error',
        text: res.error || 'Could not find an account with the provided details.'
      });
    }
  };

  // 6. Handle Reset Password Submit
  const handleResetPasswordSubmit = (e) => {
    e.preventDefault();
    setResetError('');

    if (!newPassword || newPassword.length < 4) {
      setResetError('Password must be at least 4 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setResetError('Passwords do not match.');
      return;
    }

    const res = resetPasswordWithToken(newPassword);
    if (res.success) {
      setResetSuccess(true);
      setTimeout(() => {
        closeAuthModal();
      }, 2000);
    } else {
      setResetError(res.error || 'Failed to reset password.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in"
      onClick={closeAuthModal}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 relative overflow-hidden my-6 transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Universal Top-Right Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors z-30"
          aria-label="Close popup"
        >
          <X className="w-5 h-5" />
        </button>

        {/* ------------------------------------------------------------- */}
        {/* VIEW 1: SIGN IN (From image copy 24, Left) */}
        {/* ------------------------------------------------------------- */}
        {currentView === 'signin' && (
          <div className="p-6 sm:p-8">
            {/* Top Logo */}
            <div className="text-center mb-4">
              <div className="flex items-center justify-center gap-1 text-2xl font-black text-navy-950">
                <span className="text-blue-900">Simply</span>
                <span className="text-amber-500">Buy</span>
                <span className="text-emerald-600">Sell</span>
              </div>
              <div className="text-[10px] tracking-widest font-black text-slate-400 uppercase mt-0.5">
                BUY <span className="text-amber-500">|</span> SELL <span className="text-emerald-500">|</span> INVEST
              </div>
            </div>

            {/* Villa Image with Indian Tricolor Wave Banner */}
            <div className="relative rounded-2xl overflow-hidden mb-5 bg-gradient-to-b from-sky-50 to-blue-50 border border-slate-100 shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80"
                alt="SimplyBuySell Modern House"
                className="w-full h-32 object-cover object-center"
              />
              {/* Tricolor decorative ribbon curve */}
              <div className="absolute -bottom-1 inset-x-0 h-4 bg-gradient-to-r from-amber-500 via-white to-emerald-600 opacity-90" />
            </div>

            {/* Heading & Subtitle */}
            <div className="text-center mb-6">
              <h2 className="text-2xl sm:text-3xl font-black text-navy-950 tracking-tight">
                Sign In
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                Access your SimplyBuySell account
              </p>
            </div>

            {/* Error message */}
            {signInError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{signInError}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSignInSubmit} className="space-y-4">
              {/* Username Input */}
              <div className="relative">
                <User className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Username"
                  value={signInForm.username}
                  onChange={(e) => setSignInForm({ ...signInForm, username: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Password Input */}
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Password"
                  value={signInForm.password}
                  onChange={(e) => setSignInForm({ ...signInForm, password: e.target.value })}
                  className="w-full pl-11 pr-11 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {/* Forgot Account Details Link */}
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => setCurrentView('retrieve')}
                  className="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-800 hover:underline"
                >
                  Forgot Account Details?
                </button>
              </div>

              {/* Sign In Button */}
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-black text-sm tracking-wide shadow-lg shadow-navy-950/20 transition-all hover:scale-[1.01]"
              >
                SIGN IN
              </button>

              {/* Divider: New to SimplyBuySell? */}
              <div className="relative my-4 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <span className="relative bg-white px-3 text-xs font-bold text-slate-500">
                  New to SimplyBuySell?
                </span>
              </div>

              {/* Create Account Button (White with green border) */}
              <button
                type="button"
                onClick={() => setCurrentView('register')}
                className="w-full py-3 rounded-xl bg-white hover:bg-emerald-50 text-emerald-700 font-bold text-sm border-2 border-emerald-600 transition-all"
              >
                CREATE ACCOUNT
              </button>
            </form>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* VIEW 2: CREATE YOUR ACCOUNT (From image copy 24, Right) */}
        {/* ------------------------------------------------------------- */}
        {currentView === 'register' && (
          <div className="p-6 sm:p-8 max-h-[88vh] overflow-y-auto">
            {/* Top Logo */}
            <div className="text-center mb-3">
              <div className="flex items-center justify-center gap-1 text-2xl font-black text-navy-950">
                <span className="text-blue-900">Simply</span>
                <span className="text-amber-500">Buy</span>
                <span className="text-emerald-600">Sell</span>
              </div>
              <div className="text-[10px] tracking-widest font-black text-slate-400 uppercase mt-0.5">
                BUY <span className="text-amber-500">|</span> SELL <span className="text-emerald-500">|</span> INVEST
              </div>
            </div>

            {/* Heading & Subtitle */}
            <div className="text-center mb-5">
              <h2 className="text-2xl sm:text-3xl font-black text-navy-950 tracking-tight">
                Create Your Account
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Register with SimplyBuySell
              </p>
            </div>

            {/* Error message */}
            {registerError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{registerError}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              {/* 1. Full Name */}
              <div className="relative">
                <User className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={registerForm.fullName}
                  onChange={(e) => setRegisterForm({ ...registerForm, fullName: e.target.value })}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* 2. Contact Number */}
              <div className="relative">
                <Phone className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  placeholder="Contact Number *"
                  value={registerForm.contactNumber}
                  onChange={(e) => setRegisterForm({ ...registerForm, contactNumber: e.target.value })}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* 3. Email ID */}
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="Email ID *"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* 4. Date of Birth */}
              <div className="relative">
                <Calendar className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  placeholder="Date of Birth"
                  value={registerForm.dob}
                  onChange={(e) => setRegisterForm({ ...registerForm, dob: e.target.value })}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 bg-white"
                />
              </div>

              {/* 5. Sector Dropdown (User specified fields) */}
              <div className="relative">
                <Briefcase className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  required
                  value={registerForm.sector}
                  onChange={(e) => setRegisterForm({ ...registerForm, sector: e.target.value })}
                  className="w-full pl-11 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 bg-white appearance-none"
                >
                  <option value="" disabled>Sector *</option>
                  {sectors.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-xs font-bold">
                  ▼
                </div>
              </div>

              {/* 6. Username */}
              <div className="relative">
                <User className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Username *"
                  value={registerForm.username}
                  onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* 7. Password */}
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Password *"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                  className="w-full pl-11 pr-11 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {/* 8. Confirm Password */}
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  placeholder="Confirm Password *"
                  value={registerForm.confirmPassword}
                  onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                  className="w-full pl-11 pr-11 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {/* Create Account Button (Solid Green) */}
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm tracking-wide shadow-lg shadow-emerald-700/20 transition-all hover:scale-[1.01] mt-2"
              >
                CREATE ACCOUNT
              </button>

              {/* Back to Sign In Link */}
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentView('signin')}
                  className="text-xs font-bold text-slate-600 hover:text-blue-700"
                >
                  Already have an account? <span className="text-blue-600 underline">Sign In</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* VIEW 3: OTP VERIFICATION (From image copy 25) */}
        {/* ------------------------------------------------------------- */}
        {currentView === 'otp' && (
          <div className="p-6 sm:p-8 relative">
            {/* Top Logo */}
            <div className="text-center mb-3">
              <div className="flex items-center justify-center gap-1 text-2xl font-black text-navy-950">
                <span className="text-blue-900">Simply</span>
                <span className="text-amber-500">Buy</span>
                <span className="text-emerald-600">Sell</span>
              </div>
              <div className="text-[10px] tracking-widest font-black text-slate-400 uppercase mt-0.5">
                BUY <span className="text-amber-500">|</span> SELL <span className="text-emerald-500">|</span> INVEST
              </div>
            </div>

            {/* Envelope Illustration with 5 Green Stars (From image 25) */}
            <div className="w-20 h-20 rounded-full bg-emerald-50 border-2 border-emerald-100 flex items-center justify-center mx-auto mb-3 shadow-sm relative">
              <div className="relative">
                <Mail className="w-10 h-10 text-blue-600" />
                <div className="absolute -top-1 -right-2 bg-emerald-500 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full tracking-tighter shadow">
                  ★★★★★
                </div>
              </div>
            </div>

            {/* Title & Subtitle */}
            <div className="text-center mb-5">
              <h2 className="text-xl sm:text-2xl font-black text-navy-950 tracking-tight">
                Please Check Your Mail ID
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-1 max-w-xs mx-auto">
                And type the OTP below to complete the registration process.
              </p>
            </div>

            {/* 6-Digit OTP Boxes */}
            <form onSubmit={handleVerifyOtpSubmit} className="space-y-4">
              <div className="flex items-center justify-center gap-2 sm:gap-2.5">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (otpInputRefs.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="w-10 h-12 sm:w-12 sm:h-14 text-center font-black text-xl text-navy-950 bg-white border-2 border-slate-300 rounded-xl focus:border-blue-600 focus:ring-4 focus:ring-blue-100 shadow-sm"
                  />
                ))}
              </div>

              {/* Error Alert (e.g. Wrong OTP) */}
              {otpError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold text-center flex items-center justify-center gap-1.5 animate-shake">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{otpError}</span>
                </div>
              )}

              {/* Info text showing registered email */}
              <div className="text-center text-xs text-slate-600">
                We have sent a 6-digit OTP to your registered email ID<br />
                <strong className="text-blue-900 font-bold break-all">
                  {email || pendingRegistration?.email || 'yourmail@example.com'}
                </strong>
              </div>

              {/* Resend OTP Bar (From image 25) */}
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center gap-2 text-xs text-slate-700">
                <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Didn't receive the OTP?</span>
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="font-bold text-blue-600 hover:underline"
                  >
                    Resend OTP
                  </button>
                ) : (
                  <span className="font-bold text-blue-600">
                    Resend OTP (in {resendTimer} sec)
                  </span>
                )}
              </div>

              {/* Verify & Continue Button (From image 25: Navy button) */}
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-black text-sm tracking-wide shadow-lg shadow-navy-950/20 transition-all hover:scale-[1.01]"
              >
                VERIFY & CONTINUE
              </button>
            </form>

            {/* Bottom Tricolor Decorative Ribbon */}
            <div className="mt-6 -mx-8 -mb-8 h-2.5 bg-gradient-to-r from-amber-500 via-white to-emerald-600 opacity-90 rounded-b-3xl" />
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* OTP SUCCESS DIALOG (User specified message box: click OK -> login) */}
        {/* ------------------------------------------------------------- */}
        {showOtpSuccessDialog && (
          <div className="absolute inset-0 bg-white/95 backdrop-blur-md z-40 p-6 flex flex-col items-center justify-center text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/20 animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-black text-navy-950 mb-2">
              OTP Verified Successfully!
            </h3>
            <p className="text-slate-600 text-sm mb-6 max-w-xs">
              OTP success. Click OK to go to login page.
            </p>
            <button
              onClick={() => {
                setShowOtpSuccessDialog(false);
                setCurrentView('signin');
              }}
              className="px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg shadow-emerald-600/30 transition-all hover:scale-105"
            >
              OK
            </button>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* VIEW 4: RETRIEVE YOUR ACCOUNT (From image copy 26) */}
        {/* ------------------------------------------------------------- */}
        {currentView === 'retrieve' && (
          <div className="p-6 sm:p-8">
            {/* Top Logo */}
            <div className="text-center mb-3">
              <div className="flex items-center justify-center gap-1 text-2xl font-black text-navy-950">
                <span className="text-blue-900">Simply</span>
                <span className="text-amber-500">Buy</span>
                <span className="text-emerald-600">Sell</span>
              </div>
              <div className="text-[10px] tracking-widest font-black text-slate-400 uppercase mt-0.5">
                BUY <span className="text-amber-500">|</span> SELL <span className="text-emerald-500">|</span> INVEST
              </div>
            </div>

            {/* Illustration (Envelope with avatar + green lock from image 26) */}
            <div className="w-20 h-20 rounded-full bg-blue-50 border-2 border-blue-100 flex items-center justify-center mx-auto mb-3 shadow-sm relative">
              <div className="relative">
                <Mail className="w-10 h-10 text-blue-600" />
                <div className="absolute -bottom-1 -right-2 bg-emerald-600 text-white p-1 rounded-full shadow">
                  <Lock className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>

            {/* Title & Subtitle */}
            <div className="text-center mb-5">
              <h2 className="text-2xl font-black text-navy-950 tracking-tight">
                Retrieve Your Account
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Get your User ID or Password to your registered Email ID or Contact Number.
              </p>
            </div>

            {/* Success / Error Message Banner */}
            {recoveryMessage && (
              <div
                className={`mb-4 p-3 rounded-xl text-xs font-bold flex items-start gap-2 ${
                  recoveryMessage.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border border-rose-200 text-rose-800'
                }`}
              >
                {recoveryMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                )}
                <span>{recoveryMessage.text}</span>
              </div>
            )}

            {/* Radio Selectors (Forgot User ID vs Forgot Password) */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <label
                onClick={() => setRecoveryType('forgot_username')}
                className={`p-3 rounded-2xl border-2 flex items-center gap-2 cursor-pointer transition-all ${
                  recoveryType === 'forgot_username'
                    ? 'border-emerald-600 bg-emerald-50/60 text-navy-950 font-black'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    recoveryType === 'forgot_username' ? 'border-emerald-600' : 'border-slate-300'
                  }`}
                >
                  {recoveryType === 'forgot_username' && (
                    <div className="w-2 h-2 rounded-full bg-emerald-600" />
                  )}
                </div>
                <span className="text-xs font-bold">Forgot User ID</span>
              </label>

              <label
                onClick={() => setRecoveryType('forgot_password')}
                className={`p-3 rounded-2xl border-2 flex items-center gap-2 cursor-pointer transition-all ${
                  recoveryType === 'forgot_password'
                    ? 'border-emerald-600 bg-emerald-50/60 text-navy-950 font-black'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    recoveryType === 'forgot_password' ? 'border-emerald-600' : 'border-slate-300'
                  }`}
                >
                  {recoveryType === 'forgot_password' && (
                    <div className="w-2 h-2 rounded-full bg-emerald-600" />
                  )}
                </div>
                <span className="text-xs font-bold">Forgot Password</span>
              </label>
            </div>

            {/* Inputs: Email OR Contact Number */}
            <form onSubmit={handleRetrieveSubmit} className="space-y-3.5">
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="Enter your Email ID"
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* OR divider */}
              <div className="relative my-2 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <span className="relative bg-white px-3 text-xs font-black text-slate-400">
                  OR
                </span>
              </div>

              <div className="relative">
                <Phone className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  placeholder="Enter your Contact Number"
                  value={recoveryPhone}
                  onChange={(e) => setRecoveryPhone(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* Solid Green Send Button */}
              <button
                type="submit"
                disabled={recoveryLoading}
                className="w-full py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm tracking-wide shadow-lg shadow-emerald-700/20 transition-all hover:scale-[1.01] flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{recoveryLoading ? 'SENDING...' : 'SEND TO MY EMAIL'}</span>
              </button>

              {/* Bottom Info Banner (From image 26) */}
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-start gap-2.5 text-xs text-slate-700">
                <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Your User ID or Password reset link will be sent to your registered Email ID.
                </span>
              </div>

              {/* Back to Sign In Link */}
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentView('signin')}
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  ← Back to Sign In
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* VIEW 5: RESET PASSWORD (When opening password reset link) */}
        {/* ------------------------------------------------------------- */}
        {currentView === 'reset_password' && (
          <div className="p-6 sm:p-8">
            <div className="text-center mb-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3 shadow">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-black text-navy-950">
                Create New Password
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Enter your new password to secure your account.
              </p>
            </div>

            {resetSuccess ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <h4 className="text-sm font-black text-emerald-900">Password Changed Successfully!</h4>
                <p className="text-xs text-slate-600 mt-1">Redirecting you to your account...</p>
              </div>
            ) : (
              <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                {resetError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{resetError}</span>
                  </div>
                )}

                <div className="relative">
                  <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="New Password *"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-11 pr-11 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 focus:outline-none focus:border-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                <div className="relative">
                  <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    placeholder="Confirm New Password *"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="w-full pl-11 pr-11 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 focus:outline-none focus:border-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm tracking-wide shadow-lg shadow-emerald-700/20 transition-all"
                >
                  SAVE NEW PASSWORD & LOGIN
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
