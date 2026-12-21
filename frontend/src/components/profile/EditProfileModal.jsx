'use client';

import React, { useState, useEffect } from 'react';
import { X, Camera, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';

const EditProfileModal = ({ isOpen, onClose, onUpdateSuccess }) => {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatarUrl || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      setName(user.name || '');
      setUsername(user.username || '');
      setBio(user.bio || '');
      setAvatarPreview(user.avatarUrl || '');
      setAvatarFile(null);
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      toast.error('Username is required');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('name', name);
    formData.append('username', username.toLowerCase().replace(/[^a-z0-9_.]/g, '_'));
    formData.append('bio', bio);
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }

    const res = await updateProfile(formData);
    setLoading(false);
    if (res.success) {
      if (onUpdateSuccess) onUpdateSuccess();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="bg-[#19191b] w-full max-w-md rounded-2xl overflow-hidden border border-[#ededed]/[0.08] shadow-[0_24px_64px_rgba(0,0,0,0.5)] flex flex-col"
      >
        {/* Header */}
        <div className="h-14 flex items-center justify-between px-5 border-b border-[#ededed]/[0.08]">
          <h2 className="text-[15px] font-medium text-[#ededed]">Edit profile</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 text-[#85858b] hover:text-[#ededed] transition-colors duration-150 rounded-lg hover:bg-[#232325] flex items-center justify-center cursor-pointer focus-ring"
            disabled={loading}
            aria-label="Close"
          >
            <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-center gap-4 pb-1">
            <div className="relative w-16 h-16 rounded-full overflow-hidden border border-[#ededed]/[0.12] bg-[#232325] shrink-0">
              <img
                src={avatarPreview || 'https://api.dicebear.com/7.x/avataaars/svg?seed=placeholder'}
                alt="Avatar preview"
                className="w-full h-full object-cover"
              />
              <label
                htmlFor="avatar-input"
                className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-150 cursor-pointer"
                aria-label="Change profile photo"
              >
                <Camera className="w-4 h-4 text-[#ededed]" strokeWidth={1.5} />
              </label>
              <input
                id="avatar-input"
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
                onClick={() => document.getElementById('avatar-input')?.click()}
                className="text-[13px] font-medium text-[#ededed] hover:underline underline-offset-4 cursor-pointer"
              >
                Change photo
              </button>
              <p className="text-[12px] text-[#85858b] mt-0.5">JPG, PNG, or WebP</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="edit-name" className="block text-[13px] font-medium text-[#ededed]">
              Name
            </label>
            <input
              id="edit-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full h-10 bg-[#232325] border border-[#ededed]/[0.08] rounded-lg px-3 text-[#ededed] placeholder:text-[#85858b] focus:outline-none focus:border-[#ededed]/[0.24] transition-colors duration-150 text-[14px]"
              disabled={loading}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="edit-username" className="block text-[13px] font-medium text-[#ededed]">
              Username
            </label>
            <input
              id="edit-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
              className="w-full h-10 bg-[#232325] border border-[#ededed]/[0.08] rounded-lg px-3 text-[#ededed] placeholder:text-[#85858b] focus:outline-none focus:border-[#ededed]/[0.24] transition-colors duration-150 text-[14px]"
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="edit-bio" className="block text-[13px] font-medium text-[#ededed]">
              Bio
            </label>
            <textarea
              id="edit-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Short bio"
              rows={3}
              className="w-full bg-[#232325] border border-[#ededed]/[0.08] rounded-lg p-3 text-[#ededed] placeholder:text-[#85858b] focus:outline-none focus:border-[#ededed]/[0.24] transition-colors duration-150 text-[14px] resize-none"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 bg-[#ededed] hover:bg-white text-[#0f0f10] font-medium rounded-lg transition-[background-color,transform] duration-150 active:scale-[0.98] flex items-center justify-center gap-2 mt-2 disabled:opacity-50 cursor-pointer text-[14px] focus-ring"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                <span>Saving</span>
              </>
            ) : (
              <span>Save changes</span>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default EditProfileModal;
