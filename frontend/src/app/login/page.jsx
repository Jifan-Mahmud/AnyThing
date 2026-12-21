'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, ChevronLeft, Loader2, Eye, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';
import BrandLogo from '../../components/ui/BrandLogo';
import GoogleAuthButton from '../../components/auth/GoogleAuthButton';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      router.replace('/app');
    } else {
      setErrorMsg(result.error || result.message || 'Invalid email or password');
    }
  };

  return (
    <main
      id="main-content"
      className="min-h-[100dvh] bg-[#111113] text-[#f2f1ef] flex items-center justify-center p-6 relative overflow-hidden"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(50% 40% at 50% 0%, rgba(255, 46, 131, 0.07), transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="w-full max-w-[420px] relative z-10">
        <div className="mb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] text-[#a1a0a8] hover:text-[#f2f1ef] transition-colors duration-150 focus-ring rounded"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back to home</span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
          className="bezel-outer"
        >
          <div className="bezel-inner p-6 sm:p-8">
            <div className="mb-6">
              <BrandLogo size="md" onClick={() => router.push('/')} className="mb-5" />
              <h1 className="font-display text-[24px] leading-7 tracking-[-0.025em] font-medium text-[#f2f1ef]">
                Sign in
              </h1>
              <p className="text-[14px] text-[#a1a0a8] mt-1">
                Continue to your feed, messages, and calls
              </p>
            </div>

            <div className="mb-6">
              <GoogleAuthButton text="Continue with Google" />
              <div className="relative mt-6 flex items-center">
                <div className="w-full border-t border-[#f2f1ef]/[0.08]" />
                <span className="px-3 text-[12px] text-[#7e7d87] bg-[#17171a] absolute left-1/2 -translate-x-1/2 whitespace-nowrap">
                  Or continue with email
                </span>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-[#e5484d]/10 border border-[#e5484d]/25 text-[#e5484d] text-[13px]"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-[13px] font-medium text-[#f2f1ef]">
                  Email
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7e7d87] pointer-events-none"
                    strokeWidth={1.5}
                  />
                  <input
                    id="login-email"
                    type="email"
                    placeholder="name@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 bg-[#202024] border border-[#f2f1ef]/[0.08] rounded-xl pl-9 pr-3 text-[14px] text-[#f2f1ef] placeholder:text-[#7e7d87] focus:outline-none focus:border-[#f2f1ef]/[0.28] transition-colors duration-150"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-password" className="block text-[13px] font-medium text-[#f2f1ef]">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7e7d87] pointer-events-none"
                    strokeWidth={1.5}
                  />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-10 bg-[#202024] border border-[#f2f1ef]/[0.08] rounded-xl pl-9 pr-10 text-[14px] text-[#f2f1ef] placeholder:text-[#7e7d87] focus:outline-none focus:border-[#f2f1ef]/[0.28] transition-colors duration-150"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="w-8 h-8 flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-[#7e7d87] hover:text-[#f2f1ef] transition-colors duration-150 rounded-lg cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" strokeWidth={1.5} /> : <Eye className="w-4 h-4" strokeWidth={1.5} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-[#f2f1ef] hover:bg-white text-[#0c0c0e] text-[14px] font-medium flex items-center justify-center gap-2 mt-2 transition-[background-color,transform] duration-150 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer focus-ring"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                    <span>Signing in</span>
                  </>
                ) : (
                  <span>Sign in</span>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#f2f1ef]/[0.08] text-center">
              <p className="text-[13px] text-[#a1a0a8]">
                No account yet?{' '}
                <Link href="/signup" className="text-[#f2f1ef] hover:underline underline-offset-4 font-medium">
                  Create account
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
