import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Camera,
  Edit3,
  Flame,
  HelpCircle,
  LogOut,
  Mail,
  Settings,
  Trophy,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage, isPreviewActive, resolveAssetUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { DynamicIcon } from '../components/DynamicIcon';
import { GuestSignupModal } from '../components/GuestSignupModal';

export function ProfilePage() {
  const { updateUserState, logout } = useAuth();
  const preview = isPreviewActive();
  const [signupModalOpen, setSignupModalOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const loadProfile = async () => {
    try {
      const { data } = await api.get('/users/profile');
      setProfile(data.data);
      setForm({
        name: data.data.user.name || '',
        bio: data.data.user.bio || '',
      });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      toast.error('Name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', form);
      updateUserState(data.data.user);
      setEditing(false);
      toast.success('Profile saved!');
      await loadProfile();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    if (preview) {
      e.target.value = '';
      setSignupModalOpen(true);
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be smaller than 2 MB.');
      return;
    }
    const fd = new FormData();
    fd.append('avatar', file);
    setUploading(true);
    try {
      const { data } = await api.post('/users/profile/avatar', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUserState(data.data.user);
      toast.success('Profile photo updated!');
      await loadProfile();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  if (loading) {
    return <div className="h-80 rounded-2xl bg-[#D6BFFF] animate-pulse" />;
  }

  const user = profile?.user;
  const stats = profile?.stats || {};
  const badges = profile?.badges || [];
  const avatarSrc = resolveAssetUrl(user?.avatar);
  const initials = (user?.name || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Card */}
      <div className="ll-card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start gap-6">
          <div className="relative shrink-0 self-center sm:self-start">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={user?.name}
                className="w-24 h-24 rounded-3xl object-cover border-2 border-[#D6BFFF] shadow-md"
              />
            ) : (
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#6941A5] to-[#24143D] text-white text-3xl font-display font-extrabold flex items-center justify-center shadow-md">
                {initials}
              </div>
            )}
            <button
              type="button"
              onClick={() => (preview ? setSignupModalOpen(true) : fileRef.current?.click())}
              disabled={uploading}
              className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl bg-white border border-[#D6BFFF] shadow-md flex items-center justify-center text-[#6941A5] hover:bg-[#F5F1FA]"
              title="Change profile photo"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={handlePhotoUpload}
            />
          </div>

          <div className="flex-1 min-w-0">
            {editing ? (
              <form onSubmit={handleSave} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#5A467A] mb-1">Full Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="ll-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5A467A] mb-1">Bio</label>
                  <textarea
                    rows={3}
                    value={form.bio}
                    onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                    placeholder="Tell us about your learning goals..."
                    className="ll-input resize-none"
                    maxLength={300}
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" disabled={saving} className="ll-btn-primary px-5 py-2 text-xs">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setForm({ name: user?.name || '', bio: user?.bio || '' });
                    }}
                    className="px-4 py-2 rounded-xl border border-[#DFD4F0] text-xs font-semibold text-[#382451]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h1 className="font-display text-2xl font-extrabold text-[#24143D]">
                      {user?.name}
                    </h1>
                    <p className="text-sm text-[#5A467A] flex items-center gap-1.5 mt-1">
                      <Mail className="w-4 h-4 text-[#6941A5]" /> {user?.email}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className="ll-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Profile
                    </button>
                    <Link
                      to="/app/settings"
                      className="px-4 py-2 rounded-xl border border-[#DFD4F0] text-xs font-semibold text-[#382451] hover:bg-[#F5F1FA] inline-flex items-center gap-1.5"
                    >
                      <Settings className="w-3.5 h-3.5" /> Account Settings
                    </Link>
                  </div>
                </div>
                <p className="mt-4 text-sm text-[#382451] leading-relaxed">
                  {user?.bio || 'No bio added yet. Click Edit Profile to share what you are learning!'}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="ll-card p-4 text-center">
          <Flame className="w-5 h-5 text-orange-500 mx-auto mb-1" />
          <p className="font-display text-2xl font-extrabold text-[#24143D]">
            {user?.currentStreak || 0}d
          </p>
          <p className="text-xs text-[#5A467A]">Current Streak</p>
        </div>
        <div className="ll-card p-4 text-center">
          <Trophy className="w-5 h-5 text-[#6941A5] mx-auto mb-1" />
          <p className="font-display text-2xl font-extrabold text-[#24143D]">
            {user?.longestStreak || 0}d
          </p>
          <p className="text-xs text-[#5A467A]">Longest Streak</p>
        </div>
        <div className="ll-card p-4 text-center">
          <HelpCircle className="w-5 h-5 text-indigo-600 mx-auto mb-1" />
          <p className="font-display text-2xl font-extrabold text-[#24143D]">
            {stats.totalQuizzes || 0}
          </p>
          <p className="text-xs text-[#5A467A]">Quizzes Completed</p>
        </div>
        <div className="ll-card p-4 text-center">
          <Award className="w-5 h-5 text-amber-600 mx-auto mb-1" />
          <p className="font-display text-2xl font-extrabold text-[#24143D]">
            {stats.earnedBadges || 0}
          </p>
          <p className="text-xs text-[#5A467A]">Claimed Badges</p>
        </div>
      </div>

      {/* Earned Badges */}
      <div className="ll-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-lg text-[#24143D]">Earned Badges</h2>
          <Link to="/app/achievements" className="text-xs font-bold text-[#6941A5] hover:underline">
            View Trophy Room
          </Link>
        </div>
        {badges.length === 0 ? (
          <p className="text-sm text-[#5A467A] py-6 text-center">
            No badges unlocked yet. Complete your first learning activity!
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {badges.map((b) => (
              <div
                key={b.key}
                className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F5F1FA] border border-[#E2D4F6]"
              >
                <div
                  className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0"
                  style={{ backgroundColor: b.color || '#6941A5' }}
                >
                  <DynamicIcon name={b.icon} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#24143D] truncate">{b.title}</p>
                  <p className="text-[11px] font-semibold text-[#6941A5]">
                    {b.claimed ? 'Claimed' : 'Ready to claim'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={logout}
          className="px-5 py-2.5 rounded-xl border border-rose-200 text-rose-600 text-sm font-semibold hover:bg-rose-50 inline-flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" /> Log out
        </button>
      </div>

      <GuestSignupModal
        open={signupModalOpen}
        onClose={() => setSignupModalOpen(false)}
        description="Create your free LearnLoop account to upload a profile photo and save your learning identity permanently."
      />
    </div>
  );
}
