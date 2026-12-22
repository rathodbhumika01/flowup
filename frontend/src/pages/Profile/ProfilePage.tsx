import React, { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Check, Eye, EyeOff, LogOut, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { AvatarGraphic } from '../../components/AvatarPicker/AvatarGraphic';
import { getAvatarById } from '../../components/AvatarPicker/avatarData';
import { LayoutOutletContext } from '../../components/Layout/AppLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function ProfilePage() {
  const showToast = useToast();
  const navigate = useNavigate();
  const { user, appearance, updateProfileName, changePassword, updateAppearance, logout } =
    useAuth();
  const { openAvatarPicker } = useOutletContext<LayoutOutletContext>();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [roleTitle, setRoleTitle] = useState(user?.roleTitle ?? 'Workspace Member');
  const [profileSaved, setProfileSaved] = useState('');
  const [profileError, setProfileError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  if (!user) return null;

  const avatar = getAvatarById(user.avatarId);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaved('');
    setProfileError('');
    if (!fullName.trim()) {
      setProfileError('Full name cannot be empty.');
      return;
    }
    try {
      await updateProfileName(fullName, roleTitle);
      setProfileSaved('Profile details updated.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update profile.';
      setProfileError(message);
      showToast(message, 'error');
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage('');
    setPasswordError('');

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setPasswordError('All password fields are required.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordMessage('Password updated successfully.');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Unable to update password.');
      showToast(err instanceof Error ? err.message : 'Unable to update password.', 'error');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Profile &amp; Settings
          </h1>
          <p className="mt-1 text-sm text-[#A5A5A5]">
            Manage your studio identity, password, and Liquid Chrome workspace preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="chrome-btn-secondary inline-flex items-center gap-2 self-start rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap sm:self-auto"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Identity & Avatar Section */}
        <div className="glass-panel-studio rounded-3xl p-6 lg:col-span-5">
          <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left gap-5">
            <div className="shrink-0 rounded-2xl border border-white/30 bg-[#050505] p-1 shadow-xl">
              <AvatarGraphic avatarId={user.avatarId} size={96} className="rounded-xl" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-display text-xl font-semibold text-white">
                {user.fullName}
              </h2>
              <p className="mt-0.5 truncate text-sm text-[#A5A5A5]">{user.email}</p>
              <p className="mt-1 text-xs text-[#777777]">
                Current avatar: {avatar.name} · {avatar.styleTag}
              </p>

              <button
                type="button"
                onClick={openAvatarPicker}
                className="chrome-btn-primary mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Change Avatar (30 Options)</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleProfileSave} className="mt-8 space-y-4 border-t border-white/12 pt-6">
            <h3 className="font-display text-base font-semibold text-white">Edit Profile Name</h3>

            {profileError && (
              <p className="rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs text-white">
                {profileError}
              </p>
            )}
            {profileSaved && (
              <p className="flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs text-white">
                <Check className="h-3.5 w-3.5" />
                <span>{profileSaved}</span>
              </p>
            )}

            <div>
              <label htmlFor="profile-name" className="mb-1.5 block text-xs font-medium text-[#D9D9D9]">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="chrome-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="profile-role" className="mb-1.5 block text-xs font-medium text-[#D9D9D9]">
                Role Label
              </label>
              <input
                id="profile-role"
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="chrome-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="profile-email" className="mb-1.5 block text-xs font-medium text-[#D9D9D9]">
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={user.email}
                disabled
                className="chrome-input w-full cursor-not-allowed rounded-xl px-3.5 py-2.5 text-sm opacity-60"
              />
            </div>

            <button
              type="submit"
              className="chrome-btn-primary rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              Save Profile
            </button>
          </form>
        </div>

        {/* Password & Appearance Settings */}
        <div className="space-y-6 lg:col-span-7">
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">Change Password</h2>
                <p className="mt-0.5 text-xs text-[#A5A5A5]">
                  Update your local demo account password.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswords((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-[#D9D9D9] hover:text-white"
              >
                {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{showPasswords ? 'Hide' : 'Show'}</span>
              </button>
            </div>

            {passwordError && (
              <p className="mt-4 rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs text-white">
                {passwordError}
              </p>
            )}
            {passwordMessage && (
              <p className="mt-4 flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs text-white">
                <Check className="h-3.5 w-3.5" />
                <span>{passwordMessage}</span>
              </p>
            )}

            <form onSubmit={handlePasswordSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="current-password"
                  className="mb-1.5 block text-xs font-medium text-[#D9D9D9]"
                >
                  Current Password
                </label>
                <input
                  id="current-password"
                  type={showPasswords ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="chrome-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="new-password"
                    className="mb-1.5 block text-xs font-medium text-[#D9D9D9]"
                  >
                    New Password
                  </label>
                  <input
                    id="new-password"
                    type={showPasswords ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="chrome-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="confirm-new-password"
                    className="mb-1.5 block text-xs font-medium text-[#D9D9D9]"
                  >
                    Confirm New Password
                  </label>
                  <input
                    id="confirm-new-password"
                    type={showPasswords ? 'text' : 'password'}
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="chrome-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="chrome-btn-secondary rounded-xl px-5 py-2.5 text-sm font-medium"
              >
                Update Password
              </button>
            </form>
          </div>

          <div className="glass-panel rounded-3xl p-6">
            <h2 className="font-display text-lg font-semibold text-white">Appearance Settings</h2>
            <p className="mt-0.5 text-xs text-[#A5A5A5]">
              Customize Liquid Chrome Glass density and motion behavior.
            </p>

            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <div className="text-sm font-medium text-white">Card Density</div>
                  <div className="text-xs text-[#8E8E8E]">
                    Adjust padding on Kanban and task list cards.
                  </div>
                </div>
                <div className="inline-flex rounded-xl border border-white/15 bg-black/50 p-1">
                  <button
                    type="button"
                    onClick={() => updateAppearance({ ...appearance, compactCards: false })}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      !appearance.compactCards
                        ? 'bg-white text-[#050505]'
                        : 'text-[#A5A5A5] hover:text-white'
                    }`}
                  >
                    Spacious
                  </button>
                  <button
                    type="button"
                    onClick={() => updateAppearance({ ...appearance, compactCards: true })}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      appearance.compactCards
                        ? 'bg-white text-[#050505]'
                        : 'text-[#A5A5A5] hover:text-white'
                    }`}
                  >
                    Compact
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-white">Reduced Motion</div>
                  <div className="text-xs text-[#8E8E8E]">
                    Minimize page and modal transition animations.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={appearance.reduceMotion}
                  onClick={() =>
                    updateAppearance({ ...appearance, reduceMotion: !appearance.reduceMotion })
                  }
                  className={`relative h-7 w-12 rounded-full border transition-colors ${
                    appearance.reduceMotion
                      ? 'border-white/70 bg-white'
                      : 'border-white/20 bg-white/10'
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full transition-transform ${
                      appearance.reduceMotion
                        ? 'translate-x-6 bg-[#050505]'
                        : 'translate-x-1 bg-white'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
