import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ChevronRight, Eye, EyeOff, KeyRound, CheckCircle, XCircle, Loader2, ShieldCheck } from 'lucide-react'; 
import { api } from '../api/client';
import { useAuthStore } from '../store/auth.store';

export default function LoginScreen() {
  const navigate = useNavigate();
  const loginStore = useAuthStore((s) => s.login);

  // --- STATE ---
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const [isVerifiedUser, setIsVerifiedUser] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  
  const [checkingOtp, setCheckingOtp] = useState(false);
  const [otpValid, setOtpValid] = useState(false);
  const [otpError, setOtpError] = useState(false);

  // --- VALIDATION ---
  const isMatch = isNewUser && password && confirmPassword && password === confirmPassword;
  const isMismatch = isNewUser && confirmPassword && password !== confirmPassword;

  // --- EFFECT: Check OTP ---
  useEffect(() => {
    let isActive = true;
    const verifyOtpWithServer = async () => {
        const cleanOtp = otp.trim();
        if (cleanOtp.length === 6 && isNewUser) {
            setCheckingOtp(true);
            setOtpError(false);
            try {
                await api.post('/auth/check-otp', {
                    email: email.toLowerCase().trim(),
                    otp: cleanOtp
                });
                if (isActive) {
                    setOtpValid(true);
                    setOtpError(false);
                }
            } catch (err) {
                if (isActive) {
                    setOtpError(true);
                    setOtpValid(false);
                }
            } finally {
                if (isActive) setCheckingOtp(false);
            }
        }
    };
    const timeout = setTimeout(verifyOtpWithServer, 500);
    return () => { isActive = false; clearTimeout(timeout); };
  }, [otp, isNewUser, email]);

  const getOtpBorder = () => otpError ? 'border-red-500 bg-red-50' : otpValid ? 'border-green-500 bg-green-50' : 'border-slate-200 bg-slate-50';
  const getPasswordBorder = () => {
      if (!isNewUser) return 'border-slate-200 bg-slate-50';
      if (isMatch) return 'border-green-500 bg-green-50';
      if (isMismatch) return 'border-red-500 bg-red-50'; 
      return 'border-slate-200 bg-slate-50';
  }

  // --- LOGIC: RESTRICTED IDENTITY CHECK ---
  const handleIdentityCheck = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      if (!email) { setErrorMsg("Email is required"); setLoading(false); return; }
      
      const res = await api.post('/auth/identify-user', { 
        email: email.toLowerCase().trim()
      });

      // SECURITY: Check role immediately (Only ADMIN and PRINCIPAL)
      const allowedRoles = ['ADMIN', 'PRINCIPAL'];
      const userRole = res.data.role?.toUpperCase();

      if (!allowedRoles.includes(userRole)) {
        setErrorMsg("Invalid email"); 
        setLoading(false);
        return;
      }

      if (res.data.isFirstTime) {
        setIsNewUser(true);
        setIsVerifiedUser(true);
        alert("Verification code sent to your email.");
      } else {
        setIsNewUser(false);
        setIsVerifiedUser(true);
      }
    } catch (err: any) {
      setErrorMsg("Invalid email"); 
    } finally {
      setLoading(false);
    }
  };

  const handleFinalAction = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      if (isNewUser) {
        const cleanOtp = otp.trim();
        if (!otpValid) { setErrorMsg("Please check the code."); setLoading(false); return; }
        if (!isMatch) { setErrorMsg("Password Mismatch"); setLoading(false); return; }

        const res = await api.post('/auth/verify-account', {
          email: email.toLowerCase().trim(),
          otp: cleanOtp,
          password
        });
        await loginStore(res.data.token);
        navigate('/dashboard');

      } else {
        const res = await api.post('/auth/login', {
          email: email.toLowerCase().trim(),
          password 
        });
        await loginStore(res.data.token);
        navigate('/dashboard');
      }
    } catch (err: any) {
       if (isNewUser) { setOtpError(true); setOtpValid(false); }
       setErrorMsg(err.response?.data?.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    alert("Security Alert: Please use the school mobile application to reset your password.");
  };

  return (
    <div className="flex min-h-screen bg-[#fcfcfd] relative overflow-hidden items-center justify-center p-4">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-50 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-50 rounded-full blur-[120px]" />

      <div className="w-full max-w-md relative">
        <div className="bg-white/80 backdrop-blur-xl rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white p-8 sm:p-10">
          
          <div className="mb-10 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200 mb-6">
                <ShieldCheck size={28} className="text-white" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight mb-2">
              {isVerifiedUser ? (isNewUser ? "Secure Setup" : "Welcome back") : "Portal Login"}
            </h1>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              Management System
            </p>
          </div>

          {errorMsg && (
            <div className="mb-8 p-3 bg-red-50 border border-red-100 text-red-500 rounded-xl text-[10px] font-black text-center uppercase tracking-wider animate-in fade-in zoom-in-95">
              {errorMsg}
            </div>
          )}

          <form onSubmit={isVerifiedUser ? handleFinalAction : handleIdentityCheck} className="space-y-5">
            <div>
              <label className="block text-slate-500 font-black text-[10px] uppercase tracking-widest mb-2 ml-1">Work Email</label>
              <div className={`flex items-center bg-slate-50/50 rounded-2xl border transition-all duration-300 ${isVerifiedUser ? 'border-slate-100 opacity-60' : 'border-slate-200 focus-within:border-blue-500 focus-within:bg-white'} px-4 py-0.5`}>
                <Mail size={18} className={`${isVerifiedUser ? 'text-slate-300' : 'text-slate-400'} flex-shrink-0`} />
                <input
                  type="email"
                  placeholder="e.g. name@school.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isVerifiedUser}
                  className="flex-1 p-3.5 bg-transparent outline-none font-bold text-sm text-slate-700 w-full placeholder:text-slate-300"
                />
              </div>
            </div>

            {isVerifiedUser && (
              <div className="space-y-5 animate-in fade-in slide-in-from-top-2 duration-300">
                {isNewUser && (
                  <div>
                    <label className="block text-slate-500 font-black text-[10px] uppercase tracking-widest mb-2 ml-1">Verification Code</label>
                    <div className={`flex items-center rounded-2xl border transition-all duration-300 ${getOtpBorder()} px-4`}>
                      <KeyRound size={18} className={otpValid ? 'text-green-500' : otpError ? 'text-red-500' : 'text-slate-400'} />
                      <input
                        type="text"
                        placeholder="0 0 0 0 0 0"
                        value={otp}
                        onChange={(e) => { setOtp(e.target.value); setOtpValid(false); setOtpError(false); setErrorMsg(''); }}
                        maxLength={6}
                        className="flex-1 p-3.5 bg-transparent outline-none font-black text-lg text-slate-800 tracking-[0.4em] text-center w-full placeholder:text-slate-200" 
                      />
                      <div className="w-6 flex items-center justify-center">
                        {checkingOtp && <Loader2 size={18} className="text-blue-600 animate-spin" />}
                        {!checkingOtp && otpValid && <CheckCircle size={18} className="text-green-500" />}
                        {!checkingOtp && otpError && <XCircle size={18} className="text-red-500" />}
                      </div>
                    </div>
                  </div>
                )}

                {(!isNewUser || otpValid) && (
                  <div className="space-y-5">
                    <div>
                      <label className="block text-slate-500 font-black text-[10px] uppercase tracking-widest mb-2 ml-1">
                        {isNewUser ? "New Password" : "Password"}
                      </label>
                      <div className={`flex items-center bg-white rounded-2xl border border-slate-200 px-4 py-0.5 focus-within:border-blue-500 transition-all duration-300 ${getPasswordBorder()}`}>
                        <Lock size={18} className="text-slate-400 flex-shrink-0" />
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="flex-1 p-3.5 bg-transparent outline-none font-bold text-sm text-slate-800 w-full"
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="focus:outline-none p-1.5 hover:bg-slate-50 rounded-lg transition-colors">
                          {showPassword ? <EyeOff size={16} className="text-slate-400" /> : <Eye size={16} className="text-slate-400" />}
                        </button>
                      </div>
                    </div>

                    {isNewUser && (
                      <div>
                        <label className="block text-slate-500 font-black text-[10px] uppercase tracking-widest mb-2 ml-1">Confirm Identity</label>
                        <div className={`flex items-center bg-white rounded-2xl border border-slate-200 px-4 py-0.5 focus-within:border-blue-500 transition-all duration-300 ${getPasswordBorder()}`}>
                          <Lock size={18} className="text-slate-400 flex-shrink-0" />
                          <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Re-enter password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="flex-1 p-3.5 bg-transparent outline-none font-bold text-sm text-slate-800 w-full"
                          />
                          {isMatch && <CheckCircle size={18} className="text-green-500" />}
                        </div>
                        {isMismatch && <p className="text-red-500 text-[10px] font-black uppercase mt-2 ml-1 tracking-wider italic">Mismatched password</p>}
                      </div>
                    )}
                    
                    {!isNewUser && (
                      <div className="flex justify-end">
                        <button 
                          type="button" 
                          onClick={handleForgotPassword}
                          className="text-blue-600 text-[10px] font-black uppercase tracking-widest hover:text-blue-700 transition-colors"
                        >
                          Forgot password?
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <button
                type="submit"
                disabled={loading || (isNewUser && (!otpValid || !isMatch))}
                className={`w-full mt-4 h-14 flex items-center justify-center rounded-2xl shadow-xl transition-all duration-300 active:scale-[0.98] ${
                loading || (isNewUser && (!otpValid || !isMatch)) 
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200'
                }`}
            >
                {loading ? <Loader2 className="animate-spin" size={20} /> : (
                <>
                    <span className="font-black uppercase tracking-widest text-[11px] mr-2">
                    {isVerifiedUser ? (isNewUser ? 'Complete Setup' : 'Access Dashboard') : 'Verify Account'}
                    </span>
                    {!isVerifiedUser && <ChevronRight size={16} />}
                </>
                )}
            </button>

            {isVerifiedUser && (
                <div className="mt-8 pt-6 border-t border-slate-50 text-center">
                  <button 
                    type="button"
                    onClick={() => { 
                      setIsVerifiedUser(false); setIsNewUser(false); setOtp(''); 
                      setOtpValid(false); setOtpError(false); setPassword(''); setConfirmPassword(''); setErrorMsg('');
                    }} 
                    className="text-slate-400 font-black text-[9px] uppercase tracking-widest hover:text-blue-600 transition-colors inline-flex items-center"
                  >
                    Switch account
                  </button>
                </div>
            )}
          </form>
        </div>
        <p className="text-center mt-8 text-slate-300 font-black text-[9px] uppercase tracking-[0.3em]">
          Secure Access Protocol v2.0
        </p>
      </div>
    </div>
  );
}