import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Lock, Mail, User, Building2, Loader2, Phone, ShieldCheck, Edit2, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Signup: React.FC = () => {
  const { login, socialLogin, sendOtp, verifyOtp } = useAuth();
  
  // Step state: 'details' | 'otp'
  const [step, setStep] = useState<'details' | 'otp'>('details');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    password: ''
  });
  
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const [verificationMethod, setVerificationMethod] = useState<'email' | 'phone'>('email');
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    let interval: any;
    if (step === 'otp' && timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  const handleInitiateSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const method = formData.phone ? 'phone' : 'email';
    setVerificationMethod(method);

    const success = await sendOtp(method === 'email' ? formData.email : formData.phone, method);
    
    setIsLoading(false);
    if (success) {
        setStep('otp');
        setTimer(30);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otpCode];
    newOtp[index] = value;
    setOtpCode(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
        const nextInput = document.getElementById(`otp-${index + 1}`);
        nextInput?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError('');
    setIsLoading(true);
    
    const code = otpCode.join('');
    const contact = verificationMethod === 'email' ? formData.email : formData.phone;
    
    const isValid = await verifyOtp(contact, code);
    
    if (isValid) {
        await login(formData.email, formData.name, formData.company);
    } else {
        setOtpError('Invalid verification code. Please try again.');
        setIsLoading(false);
    }
  };

  const handleResend = async () => {
      setTimer(30);
      setOtpCode(['', '', '', '', '', '']);
      const contact = verificationMethod === 'email' ? formData.email : formData.phone;
      await sendOtp(contact, verificationMethod);
  };

  const handleSocialLogin = async (provider: 'google' | 'github') => {
    setSocialLoading(provider);
    await socialLogin(provider);
    setSocialLoading(null);
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Left Side - Modern Visuals */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0F172A] relative overflow-hidden flex-col justify-between p-16 text-white">
        <div className="absolute bottom-0 right-0 -mr-20 -mb-20 w-[600px] h-[600px] bg-emerald-600/20 rounded-full blur-[100px] animate-float"></div>
        <div className="absolute top-1/3 left-0 -ml-20 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[100px] animate-pulse-slow"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
        
        <div className="relative z-10 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-white/10 backdrop-blur-md p-2.5 rounded-xl border border-white/10 shadow-glow">
              <Activity className="w-6 h-6 text-emerald-400" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">SubPulse AI</span>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-8 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <h2 className="text-4xl font-bold leading-tight">
            Join thousands of SaaS founders scaling faster.
          </h2>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
                <div className="p-2 bg-emerald-500/20 rounded-xl mt-1 ring-1 ring-emerald-500/50">
                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                    <h3 className="font-bold text-lg text-white">Real-time Analytics</h3>
                    <p className="text-slate-400">Instant insights into your recurring revenue engine.</p>
                </div>
            </div>
            <div className="flex items-start gap-4">
                <div className="p-2 bg-indigo-500/20 rounded-xl mt-1 ring-1 ring-indigo-500/50">
                    <ShieldCheck className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                    <h3 className="font-bold text-lg text-white">Bank-Grade Security</h3>
                    <p className="text-slate-400">Your data is encrypted and protected 24/7.</p>
                </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs font-medium text-slate-500 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          © 2024 SubPulse AI Inc. All rights reserved.
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 relative">
        <div className="w-full max-w-[480px] space-y-8 animate-scale-in">
          
          {/* Header */}
          <div className="text-center lg:text-left">
            <Link to="/login" className="lg:hidden flex justify-center mb-8">
                <div className="bg-indigo-600 p-3 rounded-xl shadow-lg">
                    <Activity className="w-8 h-8 text-white" />
                </div>
            </Link>
            {step === 'details' ? (
                <>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">Start your 14-day trial</h1>
                    <p className="text-slate-500 font-medium">No credit card required. Verify via phone or email.</p>
                </>
            ) : (
                <>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">Verify your {verificationMethod}</h1>
                    <p className="text-slate-500 font-medium">
                        We sent a 6-digit code to <span className="font-bold text-slate-800">{verificationMethod === 'email' ? formData.email : formData.phone}</span>
                    </p>
                </>
            )}
          </div>

          {/* Social Login (Only in Details Step) */}
          {step === 'details' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                        <button 
                        type="button" 
                        onClick={() => handleSocialLogin('google')}
                        disabled={!!socialLoading}
                        className="flex items-center justify-center px-4 py-3 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all font-bold text-slate-700 text-sm disabled:opacity-50 shadow-sm"
                        >
                            {socialLoading === 'google' ? (
                            <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                            ) : (
                            <>
                                <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                                Google
                            </>
                            )}
                        </button>
                        <button 
                        type="button"
                        onClick={() => handleSocialLogin('github')}
                        disabled={!!socialLoading}
                        className="flex items-center justify-center px-4 py-3 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all font-bold text-slate-700 text-sm disabled:opacity-50 shadow-sm"
                        >
                            {socialLoading === 'github' ? (
                                <Loader2 className="w-5 h-5 animate-spin text-slate-900" />
                            ) : (
                                <>
                                <svg className="h-5 w-5 mr-2 text-black" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                                GitHub
                                </>
                            )}
                        </button>
                </div>

                <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-200"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-[#F8FAFC] text-slate-500 font-medium">Or register with details</span>
                        </div>
                </div>
              </div>
          )}

          {/* Step 1: Details Form */}
          {step === 'details' && (
            <form onSubmit={handleInitiateSignup} className="space-y-5">
                <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Full Name</label>
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    </div>
                    <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                    placeholder="John Doe"
                    />
                </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Work Email</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            </div>
                            <input
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                            placeholder="john@acme.com"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Phone</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Phone className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            </div>
                            <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                            className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                            placeholder="+1 555 000-0000"
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Company</label>
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Building2 className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    </div>
                    <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({...formData, company: e.target.value})}
                    className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                    placeholder="Acme Inc."
                    />
                </div>
                </div>

                <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Password</label>
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    </div>
                    <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                    placeholder="Min 8 characters"
                    />
                </div>
                </div>

                <div className="flex items-start pt-2">
                    <input
                    id="terms"
                    name="terms"
                    type="checkbox"
                    required
                    className="h-4 w-4 mt-1 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                    />
                    <label htmlFor="terms" className="ml-2 block text-sm text-slate-600 font-medium leading-tight">
                    I agree to the <a href="#" className="text-indigo-600 hover:underline">Terms</a> and <a href="#" className="text-indigo-600 hover:underline">Privacy Policy</a>.
                    </label>
                </div>

                <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center px-4 py-3.5 border border-transparent text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] disabled:opacity-70"
                >
                {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                    <>Create Account <ArrowRight className="ml-2 w-4 h-4" /></>
                )}
                </button>
            </form>
          )}

          {/* Step 2: OTP Verification */}
          {step === 'otp' && (
              <form onSubmit={handleVerify} className="space-y-6 animate-slide-down">
                  <div className="flex justify-center gap-3 mb-2">
                    {otpCode.map((digit, idx) => (
                        <input
                            key={idx}
                            id={`otp-${idx}`}
                            type="text"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleOtpChange(idx, e.target.value)}
                            className="w-12 h-12 text-center text-xl font-bold border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all bg-white shadow-sm"
                        />
                    ))}
                  </div>
                  
                  {otpError && (
                      <div className="text-center text-rose-500 text-sm font-medium bg-rose-50 p-2 rounded-lg">
                          {otpError}
                      </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading || otpCode.join('').length !== 6}
                    className="w-full flex items-center justify-center px-4 py-3.5 border border-transparent text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] disabled:opacity-70 disabled:bg-slate-400 disabled:shadow-none"
                    >
                    {isLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        'Verify & Launch Dashboard'
                    )}
                  </button>

                  <div className="text-center space-y-4">
                      <p className="text-sm text-slate-500">
                          Didn't receive the code?{' '}
                          {timer > 0 ? (
                              <span className="font-bold text-slate-700">Resend in {timer}s</span>
                          ) : (
                              <button type="button" onClick={handleResend} className="text-indigo-600 font-bold hover:underline">Resend Code</button>
                          )}
                      </p>
                      <button type="button" onClick={() => setStep('details')} className="text-xs text-slate-400 hover:text-slate-600 flex items-center justify-center gap-1 mx-auto font-bold">
                          <Edit2 className="w-3 h-3" /> Change Contact Info
                      </button>
                  </div>
              </form>
          )}

          <div className="text-center mt-6">
            <p className="text-sm text-slate-500 font-medium">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-500 hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;