import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface LoginPageProps {
  onGuestLogin: () => void;
}

export const LoginPage = ({ onGuestLogin }: LoginPageProps) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [manual, setManual] = useState(false);
  const [manualLink, setManualLink] = useState('');
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setErrorNotice(null);
    setSuccessNotice(null);
    if (!isSupabaseConfigured) {
      setErrorNotice(
        "Supabase credentials are not configured in your AI Studio workspace. Please click 'Explore as Guest' below to explore the app instantly!"
      );
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) {
        console.error('Error logging in:', error.message);
        if (error.message.includes('provider is not enabled') || error.message.includes('Unsupported provider')) {
          setErrorNotice(
            "Google Login is not enabled in your Supabase Auth settings. Please use the Email & Password form below instead!"
          );
        } else {
          setErrorNotice(error.message);
        }
      }
    } catch (err: any) {
      console.error('Error logging in:', err);
      setErrorNotice(err.message || "An unexpected error occurred during auth connection.");
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorNotice("Please fill in both email and password fields.");
      return;
    }

    setErrorNotice(null);
    setSuccessNotice(null);
    setLoading(true);

    try {
      if (isSignUp) {
        const { error, data } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) {
          setErrorNotice(error.message);
        } else {
          if (data.session) {
            setSuccessNotice("Sign-up successful! Standard session is established.");
          } else {
            setSuccessNotice("Sign-up successful! If configured, check your inbox for verification or try signing in.");
          }
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setErrorNotice(error.message);
        }
      }
    } catch (err: any) {
      console.error('Email Auth Error:', err);
      setErrorNotice(err.message || "Authentication failed. Please verify credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 relative overflow-hidden px-4">
      {/* Background decoration */}
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-orange-100 rounded-full blur-3xl opacity-60"></div>
      <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-amber-100 rounded-full blur-3xl opacity-60"></div>

      <div className="bg-white p-6 md:p-10 rounded-3xl shadow-xl border border-slate-100 w-full max-w-md mx-auto z-10 flex flex-col items-center">
        <div className="text-4xl font-extrabold text-orange-500 mb-1 tracking-tight">
          Food<span className="text-slate-800">Fix</span>
        </div>
        <p className="text-slate-500 text-xs mb-6 text-center bg-white">Your companion for lightning-fast modern food delivery support</p>

        {errorNotice && (
          <div className="w-full bg-orange-50/95 border border-orange-200 text-orange-850 text-xs p-3.5 rounded-2xl mb-5 shadow-sm flex flex-col gap-1">
            <span className="font-semibold text-orange-950">Authentication Notice:</span>
            <p className="text-slate-750 font-medium">{errorNotice}</p>
          </div>
        )}

        {successNotice && (
          <div className="w-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3.5 rounded-2xl mb-5 shadow-sm flex flex-col gap-1">
            <span className="font-bold text-emerald-955">Success!</span>
            <p className="font-medium">{successNotice}</p>
          </div>
        )}

        {/* Email & Password Authentication Form */}
        <form onSubmit={handleEmailAuth} className="w-full flex flex-col gap-3 mb-4">
          <div className="flex justify-between items-center px-1 mb-1 border-b border-slate-100 pb-2">
            <button
              type="button"
              className={`text-sm font-bold pb-1 transition-all ${!isSignUp ? 'text-orange-500 border-b-2 border-orange-500' : 'text-slate-400 hover:text-slate-600'}`}
              onClick={() => { setIsSignUp(false); setErrorNotice(null); }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`text-sm font-bold pb-1 transition-all ${isSignUp ? 'text-orange-500 border-b-2 border-orange-500' : 'text-slate-400 hover:text-slate-600'}`}
              onClick={() => { setIsSignUp(true); setErrorNotice(null); }}
            >
              Create Account
            </button>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">Email Address</label>
            <input 
              type="email"
              className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none w-full bg-slate-50/50" 
              placeholder="you@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">Password</label>
            <input 
              type="password"
              className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none w-full bg-slate-50/50" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-2xl font-bold transition shadow-md hover:shadow-lg flex items-center justify-center gap-2 mt-2 cursor-pointer disabled:opacity-50"
          >
            <span>{loading ? 'Authenticating...' : isSignUp ? 'Sign Up' : 'Sign In'}</span>
          </button>
        </form>

        <div className="relative w-full flex items-center justify-center my-3">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100"></div>
          </div>
          <span className="relative bg-white px-3 text-[10px] uppercase font-bold text-slate-400 tracking-wider">or alternate options</span>
        </div>

        {/* Continue with Google */}
        <button 
          onClick={handleGoogleLogin} 
          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl text-xs font-bold mb-2.5 transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Continue with Google</span>
        </button>

        {/* Guest Mode Direct Access */}
        <button 
          onClick={onGuestLogin} 
          className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-2xl font-bold mb-4 transition shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Explore instantly as Guest (No Setup Needed)</span>
        </button>

        {!manual && (
          <button 
            className="text-slate-400 text-[11px] hover:underline transition hover:text-slate-600" 
            onClick={() => setManual(true)}
          >
            Enter authentication link manually
          </button>
        )}
        
        {manual && (
          <div className="flex flex-col gap-2 mt-4 w-full">
            <input 
              className="border border-slate-205 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none w-full" 
              placeholder="Paste link..." 
              value={manualLink}
              onChange={(e) => setManualLink(e.target.value)}
            />
            <button 
              onClick={() => window.location.href = manualLink} 
              className="bg-slate-950 hover:bg-slate-850 text-white py-2 rounded-xl text-sm font-bold transition shadow"
            >
              Go
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

