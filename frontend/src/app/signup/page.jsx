'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Mail,
  Lock,
  User,
  ChevronLeft,
  Camera,
  Loader2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { motion } from 'motion/react';
import BrandLogo from '../../components/ui/BrandLogo';
import GoogleAuthButton from '../../components/auth/GoogleAuthButton';
import { useAuth } from '../../context/AuthContext';

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    const result = await signup(name, email, password, avatarFile, bio);
    setLoading(false);
    if (result.success) {
      router.replace('/app');
    } else {
      setErrorMsg(result.error || result.message || 'Failed to create account');
    }
  };

  return (
    <div className="min-h-screen bg-[#141415] text-[#ededed] flex items-center justify-center p-6">
      <div className="w-full max-w-[420px]">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150 focus-ring rounded"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back to home</span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="bg-[#19191b] border border-[#ededed]/[0.08] rounded-2xl p-6 sm:p-8"
        >
          <div className="mb-6">
            <BrandLogo size="md" onClick={() => router.push('/')} className="mb-4" />
            <h1 className="text-[22px] leading-7 tracking-[-0.02em] font-medium text-[#ededed]">
              Create account
            </h1>
            <p className="text-[14px] text-[#a1a1a6] mt-1">
              Set up your profile to share posts, reels, and messages
            </p>
          </div>

          <div className="mb-6">
            <GoogleAuthButton text="Sign up with Google" />
            <div className="relative mt-6 flex items-center">
              <div className="w-full border-t border-[#ededed]/[0.08]" />
              <span className="px-3 text-[12px] text-[#85858b] bg-[#19191b] absolute left-1/2 -translate-x-1/2 whitespace-nowrap">
                Or continue with email
              </span>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-lg bg-[#e5484d]/10 border border-[#e5484d]/25 text-[#e5484d] text-[13px]"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            {/* Avatar Upload */}
            <div className="flex items-center gap-4 pb-1">
              <div className="relative w-14 h-14 rounded-full overflow-hidden border border-[#ededed]/[0.12] bg-[#232325] shrink-0">
                <img
                  src={avatarPreview || 'https://api.dicebear.com/7.x/avataaars/svg?seed=newuser'}
                  alt="Avatar preview"
                  className="w-full h-full object-cover"
                />
                <label
                  htmlFor="signup-avatar-input"
                  className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-150 cursor-pointer"
                  aria-label="Upload profile photo"
                >
                  <Camera className="w-4 h-4 text-[#ededed]" strokeWidth={1.5} />
                </label>
                <input
                  id="signup-avatar-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={loading}
                />
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => document.getElementById('signup-avatar-input')?.click()}
                  className="text-[13px] font-medium text-[#ededed] hover:underline underline-offset-4 cursor-pointer"
                >
                  Choose photo
                </button>
                <p className="text-[12px] text-[#85858b] mt-0.5">Optional profile image</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-name" className="block text-[13px] font-medium text-[#ededed]">
                Full name
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#85858b] pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  id="signup-name"
                  type="text"
                  placeholder="Nadia Rahman"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 bg-[#232325] border border-[#ededed]/[0.08] rounded-lg pl-9 pr-3 text-[14px] text-[#ededed] placeholder:text-[#85858b] focus:outline-none focus:border-[#ededed]/[0.24] transition-colors duration-150"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-email" className="block text-[13px] font-medium text-[#ededed]">
                Email
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#85858b] pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  id="signup-email"
                  type="email"
                  placeholder="name@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 bg-[#232325] border border-[#ededed]/[0.08] rounded-lg pl-9 pr-3 text-[14px] text-[#ededed] placeholder:text-[#85858b] focus:outline-none focus:border-[#ededed]/[0.24] transition-colors duration-150"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-password" className="block text-[13px] font-medium text-[#ededed]">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#85858b] pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimum 8 characters"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 bg-[#232325] border border-[#ededed]/[0.08] rounded-lg pl-9 pr-10 text-[14px] text-[#ededed] placeholder:text-[#85858b] focus:outline-none focus:border-[#ededed]/[0.24] transition-colors duration-150"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="w-8 h-8 flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-[#85858b] hover:text-[#ededed] transition-colors duration-150 rounded cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" strokeWidth={1.5} /> : <Eye className="w-4 h-4" strokeWidth={1.5} />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-bio" className="block text-[13px] font-medium text-[#ededed]">
                Bio <span className="text-[#85858b] font-normal">(optional)</span>
              </label>
              <textarea
                id="signup-bio"
                placeholder="Short line about what you share"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={2}
                maxLength={150}
                className="w-full bg-[#232325] border border-[#ededed]/[0.08] rounded-lg py-2.5 px-3 text-[14px] text-[#ededed] placeholder:text-[#85858b] focus:outline-none focus:border-[#ededed]/[0.24] transition-colors duration-150 resize-none"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-lg bg-[#ededed] hover:bg-white text-[#0f0f10] text-[14px] font-medium flex items-center justify-center gap-2 mt-2 transition-[background-color,transform] duration-150 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer focus-ring"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                  <span>Creating account</span>
                </>
              ) : (
                <span>Create account</span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#ededed]/[0.08] text-center">
            <p className="text-[13px] text-[#a1a1a6]">
              Already have an account?{' '}
              <Link href="/login" className="text-[#ededed] hover:underline underline-offset-4 font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
