import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, LogOut, ShieldCheck, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { api, getErrorMessage, isPreviewActive } from '../services/api';
import { GuestSignupModal } from '../components/GuestSignupModal';

const TIMEZONES = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Singapore',
  'Australia/Sydney',
];

export function SettingsPage() {
  const { user, updateUserState, logout } = useAuth();
  const preview = isPreviewActive();
  const [signupModalOpen, setSignupModalOpen] = useState(false);

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [timezone, setTimezone] = useState(user?.timezone || 'Asia/Kolkata');
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPw, setSavingPw] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/users/profile', { name, bio, timezone });
      updateUserState(data.data.user);
      toast.success('Account settings saved.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (preview) {
      setSignupModalOpen(true);
      return;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(pwForm.newPassword)) {
      toast.error('New password must be 8+ chars with uppercase, lowercase, and a number.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPw(true);
    try {
      const { data } = await api.put('/auth/change-password', pwForm);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success(data.message || 'Password updated.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24143D]">
            Settings
          </h1>
          <p className="text-sm text-[#5A467A] mt-1">
            Manage your profile preferences, timezone, and account security.
          </p>
        </div>
        <Link
          to="/app/profile"
          className="px-4 py-2 rounded-xl bg-[#F5F1FA] text-[#6941A5] text-xs font-bold hover:bg-[#D6BFFF] inline-flex items-center gap-1.5"
        >
          <User className="w-4 h-4" /> View Profile
        </Link>
      </div>

      {/* Profile Settings */}
      <form onSubmit={handleSaveProfile} className="ll-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-[#24143D] font-display font-bold text-lg">
          <User className="w-5 h-5 text-[#6941A5]" /> Profile Preferences
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#24143D] mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="ll-input"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#24143D] mb-1">
              Registered Email
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="ll-input bg-[#F5F1FA] text-[#5A467A] cursor-not-allowed"
            />
            <p className="text-[11px] text-[#8C7CA6] mt-1">
              Email changes require verification and are locked here for security.
            </p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#24143D] mb-1">Bio</label>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share your study focus or goals..."
            className="ll-input resize-none"
            maxLength={300}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#24143D] mb-1">
            Streak Timezone
          </label>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="ll-input max-w-xs"
          >
            {TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingProfile} className="ll-btn-primary px-6 py-2.5 text-sm">
            {savingProfile ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>

      {/* Change Password */}
      <form onSubmit={handleChangePassword} noValidate={preview} className="ll-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-[#24143D] font-display font-bold text-lg">
          <KeyRound className="w-5 h-5 text-[#6941A5]" /> Change Password
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#24143D] mb-1">
            Current Password
          </label>
          <input
            type="password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))}
            className="ll-input"
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#24143D] mb-1">New Password</label>
            <input
              type="password"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))}
              className="ll-input"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#24143D] mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm((f) => ({ ...f, confirmPassword: e.target.value }))}
              className="ll-input"
              required
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingPw} className="ll-btn-primary px-6 py-2.5 text-sm">
            {savingPw ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>

      {/* Session */}
      <div className="ll-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#6941A5] mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-bold text-[#24143D]">Active Session</p>
            <p className="text-xs text-[#5A467A]">
              Signed in securely via JWT authentication. Sign out whenever you finish on a shared device.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="px-5 py-2.5 rounded-xl border border-rose-200 text-rose-600 text-sm font-semibold hover:bg-rose-50 inline-flex items-center justify-center gap-2 shrink-0"
        >
          <LogOut className="w-4 h-4" /> Log out
        </button>
      </div>

      <GuestSignupModal
        open={signupModalOpen}
        onClose={() => setSignupModalOpen(false)}
        description="Create your free LearnLoop account to manage passwords, login credentials, and account security."
      />
    </div>
  );
}
