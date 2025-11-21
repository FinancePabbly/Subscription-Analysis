import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, ArrowLeft, KeyRound, Loader2, Lock, Mail, CheckCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ForgotPassword: React.FC = () => {
  const { sendOtp, verifyOtp, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'email' | 'otp' | 'newPassword' | 'success'>('email');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    let interval: any;
    if (step === 'otp' && timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    // Simulate check if email exists
    const success = await sendOtp(email, 'email');
    
    setIsLoading(false);
    if (success) {
        setStep('otp');
        setTimer(30);
    } else {
        setError('Unable to send code. Please try again.');
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    const code = otpCode.join('');
    const isValid = await verifyOtp(email, code);

    setIsLoading(false);
    if (isValid) {
        setStep('newPassword');
    } else {
        setError('Invalid code.');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
      e.preventDefault();
      if (newPassword !== confirmPassword) {
          setError('Passwords do not match.');
          return;
      }
      if (newPassword.length < 8) {
          setError('Password must be at least 8 characters.');
          return;
      }

      setIsLoading(true);
      setError('');
      
      const success = await resetPassword(email, newPassword);
      setIsLoading(false);
      
      if (success) {
          setStep('success');
      } else {
          setError('Failed to reset password. User not found.');
      }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otpCode];
    newOtp[index] = value;
    setOtpCode(newOtp);
    if (value && index < 5) {
        document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0F172A] relative overflow-hidden p-4">
        {/* Background Decor */}
        <div className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[100px] animate-float"></div>

        <div className="w-full max-w-md relative z-10">
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/20 animate-fade-in-up">
                <div className="p-8">
                    {/* Header Icon */}
                    <div className="flex justify-center mb-6">
                        <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shadow-glow transform rotate-3">
                            {step === 'email' && <KeyRound className="w-8 h-8" />}
                            {step === 'otp' && <ShieldCheck className="w-8 h-8" />}
                            {step === 'newPassword' && <Lock className="w-8 h-8" />}
                            {step === 'success' && <CheckCircle className="w-8 h-8 text-emerald-500" />}
                        </div>
                    </div>

                    <div className="text-center mb-8">
                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-2">
                            {step === 'email' && 'Forgot Password?'}
                            {step === 'otp' && 'Verify Identity'}
                            {step === 'newPassword' && 'Reset Password'}
                            {step === 'success' && 'All Set!'}
                        </h1>
                        <p className="text-slate-500 text-sm">
                            {step === 'email' && "Enter your email and we'll send you a secure code to reset your password."}
                            {step === 'otp' && `Enter the 6-digit code sent to ${email}`}
                            {step === 'newPassword' && "Create a new strong password for your account."}
                            {step === 'success' && "Your password has been successfully reset."}
                        </p>
                    </div>

                    {/* Step 1: Email Input */}
                    {step === 'email' && (
                        <form onSubmit={handleSendCode} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email Address</label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                    <input 
                                        type="email" 
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                        placeholder="name@company.com"
                                    />
                                </div>
                            </div>
                            {error && <p className="text-xs text-rose-500 text-center font-medium">{error}</p>}
                            <button disabled={isLoading} className="w-full py-3.5 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Send Reset Code'}
                            </button>
                        </form>
                    )}

                    {/* Step 2: OTP Input */}
                    {step === 'otp' && (
                        <form onSubmit={handleVerifyOtp} className="space-y-6">
                            <div className="flex justify-center gap-2">
                                {otpCode.map((digit, idx) => (
                                    <input
                                        key={idx}
                                        id={`otp-${idx}`}
                                        type="text"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                                        className="w-12 h-12 text-center text-xl font-bold border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all bg-slate-50"
                                    />
                                ))}
                            </div>
                            {error && <p className="text-xs text-rose-500 text-center font-medium bg-rose-50 p-2 rounded-lg">{error}</p>}
                            
                            <button disabled={isLoading || otpCode.join('').length !== 6} className="w-full py-3.5 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:shadow-none">
                                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify Code'}
                            </button>
                            
                            <div className="text-center text-xs">
                                {timer > 0 ? (
                                    <span className="text-slate-400">Resend code in <span className="font-bold">{timer}s</span></span>
                                ) : (
                                    <button type="button" onClick={handleSendCode} className="text-indigo-600 font-bold hover:underline">Resend Code</button>
                                )}
                            </div>
                        </form>
                    )}

                    {/* Step 3: New Password */}
                    {step === 'newPassword' && (
                        <form onSubmit={handleResetPassword} className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">New Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                    <input 
                                        type="password" 
                                        required
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                        placeholder="Min 8 characters"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Confirm Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                    <input 
                                        type="password" 
                                        required
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                        placeholder="Confirm new password"
                                    />
                                </div>
                            </div>
                            {error && <p className="text-xs text-rose-500 text-center font-medium bg-rose-50 p-2 rounded-lg">{error}</p>}
                            <button disabled={isLoading} className="w-full py-3.5 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Update Password'}
                            </button>
                        </form>
                    )}

                    {/* Step 4: Success */}
                    {step === 'success' && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="bg-emerald-50 p-4 rounded-xl text-center text-emerald-700 text-sm font-medium border border-emerald-100">
                                You can now log in with your new password.
                            </div>
                            <button onClick={() => navigate('/login')} className="w-full py-3.5 bg-slate-900 text-white font-bold rounded-xl shadow-lg hover:bg-black transition-all flex items-center justify-center gap-2">
                                Back to Login
                            </button>
                        </div>
                    )}

                    {step !== 'success' && (
                        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                            <Link to="/login" className="inline-flex items-center text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Login
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    </div>
  );
};

export default ForgotPassword;