import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Lock, Mail, Loader2, Smartphone, KeyRound, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login: React.FC = () => {
  const { login, socialLogin, sendOtp, verifyOtp } = useAuth();
  
  const [loginMode, setLoginMode] = useState<'password' | 'otp'>('password');
  const [step, setStep] = useState<'input' | 'verify'>('input');
  
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  
  const [isLoading, setIsLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    let interval: any;
    if (step === 'verify' && timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    login(email, 'Demo User');
    setIsLoading(false);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    const contact = loginMode === 'otp' && phone ? phone : email;
    const method = loginMode === 'otp' && phone ? 'phone' : 'email';
    
    const success = await sendOtp(contact, method);
    
    setIsLoading(false);
    if (success) {
        setStep('verify');
        setTimer(30);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setError('');
      
      const contact = loginMode === 'otp' && phone ? phone : email;
      const code = otpCode.join('');
      const isValid = await verifyOtp(contact, code);

      if (isValid) {
          login(email || 'user@phone.com', 'Verified User');
      } else {
          setError('Invalid code. Please try again.');
          setIsLoading(false);
      }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otpCode];
    newOtp[index] = value;
    setOtpCode(newOtp);
    if (value && index < 5) {
        document.getElementById(`login-otp-${index + 1}`)?.focus();
    }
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
        {/* Animated Background Elements */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[700px] h-[700px] bg-indigo-600/20 rounded-full blur-[100px] animate-pulse-slow"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[500px] h-[500px] bg-violet-600/20 rounded-full blur-[100px] animate-float"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>

        <div className="relative z-10 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-white/10 backdrop-blur-md p-2.5 rounded-xl border border-white/10 shadow-glow">
              <Activity className="w-6 h-6 text-indigo-400" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">SubPulse AI</span>
          </div>
        </div>

        <div className="relative z-10 max-w-lg animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <h2 className="text-5xl font-extrabold leading-tight mb-8 tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-400">
            Revenue Intelligence for Modern SaaS.
          </h2>
          <div className="space-y-6">
             <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl backdrop-blur-sm border border-white/5 hover:bg-white/10 transition-colors">
                 <div className="p-2 bg-indigo-500/20 rounded-lg">
                     <Shield className="w-6 h-6 text-indigo-300" />
                 </div>
                 <div>
                     <h4 className="font-bold text-white">Enterprise Security</h4>
                     <p className="text-sm text-slate-400">SOC2 compliant infrastructure with automated audits.</p>
                 </div>
             </div>
             <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl backdrop-blur-sm border border-white/5 hover:bg-white/10 transition-colors">
                 <div className="p-2 bg-emerald-500/20 rounded-lg">
                     <Activity className="w-6 h-6 text-emerald-300" />
                 </div>
                 <div>
                     <h4 className="font-bold text-white">Predictive Analytics</h4>
                     <p className="text-sm text-slate-400">AI-driven churn forecasting and revenue optimization.</p>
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
        <div className="w-full max-w-[440px] space-y-8 animate-scale-in">
          <div className="text-center lg:text-left">
            <div className="lg:hidden flex justify-center mb-8">
                <div className="bg-indigo-600 p-3 rounded-xl shadow-lg shadow-indigo-200">
                    <Activity className="w-8 h-8 text-white" />
                </div>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">Welcome back</h1>
            <p className="text-slate-500 font-medium">Please enter your details to sign in.</p>
          </div>

          {/* Login Mode Toggle */}
          {step === 'input' && (
              <div className="flex p-1.5 bg-slate-100 rounded-2xl">
                  <button 
                    onClick={() => setLoginMode('password')}
                    className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
                        loginMode === 'password' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                      <KeyRound className="w-4 h-4" /> Password
                  </button>
                  <button 
                    onClick={() => setLoginMode('otp')}
                    className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
                        loginMode === 'otp' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                      <Smartphone className="w-4 h-4" /> OTP Login
                  </button>
              </div>
          )}

          {step === 'input' ? (
            <form onSubmit={loginMode === 'password' ? handlePasswordLogin : handleSendOtp} className="space-y-6">
                {loginMode === 'password' ? (
                    // Password Flow
                    <>
                        <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email Address</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            </div>
                            <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm group-hover:border-slate-300"
                            placeholder="name@company.com"
                            />
                        </div>
                        </div>
                        <div className="space-y-2">
                        <div className="flex justify-between ml-1">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
                            <Link to="/forgot-password" className="text-xs font-bold text-indigo-600 hover:text-indigo-500 transition-colors">
                            Forgot password?
                            </Link>
                        </div>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            </div>
                            <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm group-hover:border-slate-300"
                            placeholder="••••••••"
                            />
                        </div>
                        </div>
                    </>
                ) : (
                    // OTP Flow
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Phone or Email</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Smartphone className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            </div>
                            <input
                            type="text"
                            required
                            value={phone || email}
                            onChange={(e) => {
                                const val = e.target.value;
                                if (val.includes('@')) {
                                    setEmail(val);
                                    setPhone('');
                                } else {
                                    setPhone(val);
                                    setEmail('');
                                }
                            }}
                            className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm group-hover:border-slate-300"
                            placeholder="Enter email or mobile number"
                            />
                        </div>
                    </div>
                )}

                <button
                type="submit"
                disabled={isLoading || !!socialLoading}
                className="w-full flex items-center justify-center px-4 py-3.5 border border-transparent text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                >
                {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                    <>{loginMode === 'password' ? 'Sign In' : 'Send Verification Code'} <ArrowRight className="ml-2 w-4 h-4" /></>
                )}
                </button>
            </form>
          ) : (
              // Verify OTP Step
              <form onSubmit={handleVerifyOtp} className="space-y-6 animate-slide-down">
                  <div className="text-center">
                      <p className="text-sm text-slate-600 mb-4">Enter the 6-digit code sent to <br/><span className="font-bold text-slate-900">{phone || email}</span></p>
                  </div>
                  <div className="flex justify-center gap-2">
                    {otpCode.map((digit, idx) => (
                        <input
                            key={idx}
                            id={`login-otp-${idx}`}
                            type="text"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleOtpChange(idx, e.target.value)}
                            className="w-12 h-12 text-center text-xl font-bold border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all bg-white shadow-sm"
                        />
                    ))}
                  </div>
                  
                  {error && (
                      <div className="text-center text-rose-500 text-sm font-medium bg-rose-50 p-2 rounded-lg">
                          {error}
                      </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading || otpCode.join('').length !== 6}
                    className="w-full flex items-center justify-center px-4 py-3.5 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-70 disabled:shadow-none transition-all"
                    >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify & Sign In'}
                  </button>

                  <div className="flex justify-between items-center text-sm">
                      <button type="button" onClick={() => {setStep('input'); setOtpCode(['','','','','','']);}} className="text-slate-500 hover:text-slate-800 font-medium">
                          Change Number
                      </button>
                      {timer > 0 ? (
                          <span className="text-slate-400">Resend in {timer}s</span>
                      ) : (
                          <button type="button" onClick={handleSendOtp} className="text-indigo-600 font-bold hover:underline">Resend Code</button>
                      )}
                  </div>
              </form>
          )}

          {/* Social Login */}
          {step === 'input' && (
            <div className="space-y-6">
                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-[#F8FAFC] text-slate-500 font-medium">Or continue with</span>
                    </div>
                </div>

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
            </div>
          )}

          <div className="text-center">
            <p className="text-sm text-slate-500 font-medium">
              Don't have an account?{' '}
              <Link to="/signup" className="font-bold text-indigo-600 hover:text-indigo-500 hover:underline">
                Create free account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;