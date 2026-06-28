import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import {
  User, ShieldAlert, Bell, Settings as SettingsIcon,
  KeyRound, CheckCircle2, Lock, Eye, AlertTriangle, EyeOff, Loader2, Camera, MapPin, Calendar, Activity, LogOut
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Settings = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  // --- Profile & Preferences State ---
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || '',
    location: user?.location || '',
    profilePicture: user?.profilePicture || '',
    level: user?.level || 'Beginner'
  });

  const [prefData, setPrefData] = useState({
    theme: user?.preferences?.theme || 'system',
    languages: user?.preferences?.languages?.join(', ') || 'JavaScript, Python',
    focusAreas: user?.preferences?.focusAreas?.join(', ') || 'Algorithms, Data Structures'
  });

  const [notifData, setNotifData] = useState({
    email: user?.notificationPreferences?.email ?? true,
    activity: user?.notificationPreferences?.activity ?? true,
    updates: user?.notificationPreferences?.updates ?? true
  });

  // --- Security State ---
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpSuccess, setOtpSuccess] = useState(false);

  const [passData, setPassData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passLoad, setPassLoad] = useState(false);

  // 2FA State
  const [is2FAEnabled, setIs2FAEnabled] = useState(user?.twoFactorEnabled ?? false);
  const [otpContext, setOtpContext] = useState('view_password'); // 'view_password' or 'enable_2fa'

  // Sync state if user context updates late
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '', email: user.email || '', bio: user.bio || '',
        location: user.location || '', profilePicture: user.profilePicture || '', level: user.level || 'Beginner'
      });
      setPrefData({
        theme: user.preferences?.theme || 'system',
        languages: user.preferences?.languages?.join(', ') || 'JavaScript, Python',
        focusAreas: user.preferences?.focusAreas?.join(', ') || 'Algorithms, Data Structures'
      });
      setNotifData({
        email: user.notificationPreferences?.email ?? true,
        activity: user.notificationPreferences?.activity ?? true,
        updates: user.notificationPreferences?.updates ?? true
      });
      setIs2FAEnabled(user.twoFactorEnabled ?? false);
    }
  }, [user]);

  const showMessage = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 5000);
  };

  // --- API Handlers ---
  const handleSaveProfile = async (e) => {
    e?.preventDefault();
    try {
      setSaving(true);
      const res = await authAPI.updateProfile({ ...profileData });
      updateUser(res.data.user);
      showMessage('Profile updated successfully!');
    } catch (err) {
      showMessage(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePreferences = async (e) => {
    e?.preventDefault();
    try {
      setSaving(true);
      const res = await authAPI.updateProfile({
        preferences: {
          theme: prefData.theme,
          languages: prefData.languages.split(',').map(s => s.trim()).filter(Boolean),
          focusAreas: prefData.focusAreas.split(',').map(s => s.trim()).filter(Boolean)
        }
      });
      updateUser(res.data.user);
      showMessage('Preferences updated successfully!');
    } catch (err) {
      showMessage('Failed to update preferences', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotifications = async () => {
    try {
      setSaving(true);
      const res = await authAPI.updateProfile({ notificationPreferences: notifData });
      updateUser(res.data.user);
      showMessage('Notification settings updated!');
    } catch (err) {
      showMessage('Failed to update notifications', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRequestOtp = async (context) => {
    try {
      setOtpContext(context);
      setOtpLoading(true);
      await authAPI.sendOTP();
      setShowOtpModal(true);
      setOtpError('');
    } catch (err) {
      showMessage(err.response?.data?.message || 'Failed to send OTP.', 'error');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleToggle2FA = async () => {
    if (is2FAEnabled) {
      // Disabling 2FA
      try {
        setSaving(true);
        const res = await authAPI.updateProfile({ twoFactorEnabled: false });
        updateUser(res.data.user);
        showMessage('Two-Factor Authentication disabled.');
      } catch (err) {
        showMessage('Failed to disable 2FA', 'error');
      } finally { setSaving(false); }
    } else {
      // Enabling 2FA requires OTP confirmation
      handleRequestOtp('enable_2fa');
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 6) return setOtpError('Please enter a 6-digit OTP');
    try {
      setOtpLoading(true); setOtpError('');
      await authAPI.verifyOTP(otp);

      if (otpContext === 'enable_2fa') {
        // Proceed to enable 2FA
        const res = await authAPI.updateProfile({ twoFactorEnabled: true });
        updateUser(res.data.user);
        setOtpSuccess(true);
        setTimeout(() => { setOtpSuccess(false); setShowOtpModal(false); setOtp(''); }, 3000);
        showMessage('Two-Factor Authentication successfully enabled!');
      } else {
        // View Password Context
        setOtpSuccess(true);
        setTimeout(() => { setOtpSuccess(false); setShowOtpModal(false); setOtp(''); }, 30000);
      }
    } catch (err) {
      setOtpError(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passData.newPassword !== passData.confirmPassword) return showMessage("Passwords don't match", 'error');
    try {
      setPassLoad(true);
      await authAPI.changePassword({ currentPassword: passData.currentPassword, newPassword: passData.newPassword });
      showMessage('Password updated successfully!');
      setPassData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showMessage(err.response?.data?.message || 'Failed to update password', 'error');
    } finally {
      setPassLoad(false);
    }
  };

  const SIDEBAR_TABS = [
    { id: 'profile', icon: User, label: 'Profile Overview' },
    { id: 'preferences', icon: SettingsIcon, label: 'Preferences' },
    { id: 'notifications', icon: Bell, label: 'Notifications' },
    { id: 'security', icon: ShieldAlert, label: 'Security & Passwords' }
  ];

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 min-h-screen">

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Account Settings</h1>
        <p className="mt-2 text-sm text-slate-600">Manage your profile, preferences, and security settings.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Navigation */}
        <div className="w-full md:w-64 shrink-0">
          <nav className="flex flex-col space-y-1">
            {SIDEBAR_TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${isActive ? 'bg-indigo-50 text-indigo-700 bg-opacity-80 shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                >
                  <Icon size={18} className={isActive ? 'text-indigo-600' : 'text-slate-400'} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
          <div className="mt-8 pt-4 border-t border-slate-200">
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className="flex items-center gap-3 px-4 py-3 w-full text-left rounded-xl font-medium text-red-600 hover:bg-red-50 transition-all"
            >
              <LogOut size={18} />
              Log Out
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 max-w-3xl">

          {/* Global Message Banner */}
          {msg.text && (
            <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 text-sm font-bold shadow-sm animate-in fade-in slide-in-from-top-2 ${msg.type === 'error' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
              }`}>
              {msg.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
              {msg.text}
            </div>
          )}

          {/* TAB: PROFILE */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              {/* Header Info Area */}
              <div className="bg-slate-50 p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 border-b border-slate-200">
                <div className="relative group cursor-pointer group">
                  {profileData.profilePicture ? (
                    <img src={profileData.profilePicture} alt="Avatar" className="w-24 h-24 rounded-full object-cover ring-4 ring-white shadow-md" />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center text-3xl font-black ring-4 ring-white shadow-md">
                      {profileData.name?.charAt(0) || user?.email?.charAt(0)}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="text-white w-6 h-6" />
                  </div>
                </div>
                <div className="text-center sm:text-left">
                  <h2 className="text-2xl font-bold text-slate-800">{user?.name || 'Developer'}</h2>
                  <p className="text-sm text-slate-500 flex items-center justify-center sm:justify-start gap-1 mt-1">
                    <MapPin size={14} /> {profileData.location || 'Location Not Set'}
                  </p>
                  <div className="flex gap-4 mt-3 justify-center sm:justify-start">
                    <span className="text-xs bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                      <Activity size={12} /> {profileData.level}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar size={12} /> Joined {formatDate(user?.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Personal Information</h3>
                <form onSubmit={handleSaveProfile} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
                      <input type="text" value={profileData.name} onChange={e => setProfileData({ ...profileData, name: e.target.value })} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-indigo-500 focus:bg-white transition-colors" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Email Address</label>
                      <input type="email" value={profileData.email} onChange={e => setProfileData({ ...profileData, email: e.target.value })} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-indigo-500 focus:bg-white transition-colors" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Location</label>
                    <input type="text" value={profileData.location} onChange={e => setProfileData({ ...profileData, location: e.target.value })} placeholder="e.g. San Francisco, CA" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-indigo-500 focus:bg-white transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Bio</label>
                    <textarea rows={3} value={profileData.bio} onChange={e => setProfileData({ ...profileData, bio: e.target.value })} placeholder="Write a short description about yourself..." className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-indigo-500 focus:bg-white transition-colors resize-none"></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Profile Image URL (Optional)</label>
                    <input type="text" value={profileData.profilePicture} onChange={e => setProfileData({ ...profileData, profilePicture: e.target.value })} placeholder="https://..." className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-indigo-500 focus:bg-white transition-colors" />
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button type="submit" disabled={saving} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-xl transition-all shadow-sm shadow-indigo-200 flex items-center gap-2">
                      {saving && <Loader2 size={16} className="animate-spin" />} Save Profile
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* TAB: PREFERENCES */}
          {activeTab === 'preferences' && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2"><SettingsIcon className="text-indigo-600" /> Preferences & Focus</h2>
              <form onSubmit={handleSavePreferences} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Preferred Languages</label>
                  <p className="text-xs text-slate-500 mb-2">Comma separated list (e.g. JavaScript, Python, C++)</p>
                  <input type="text" value={prefData.languages} onChange={e => setPrefData({ ...prefData, languages: e.target.value })} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-indigo-500 focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Focus Areas</label>
                  <p className="text-xs text-slate-500 mb-2">What data structures/algorithms do you want to focus on?</p>
                  <input type="text" value={prefData.focusAreas} onChange={e => setPrefData({ ...prefData, focusAreas: e.target.value })} placeholder="Arrays, DP, React..." className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-indigo-500 focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Dashboard Theme</label>
                  <select value={prefData.theme} onChange={e => setPrefData({ ...prefData, theme: e.target.value })} className="w-full sm:w-1/2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-indigo-500 focus:bg-white transition-colors">
                    <option value="system">System Default</option>
                    <option value="light">Light Mode</option>
                    <option value="dark">Dark Mode</option>
                  </select>
                </div>
                <div className="pt-4">
                  <button type="submit" disabled={saving} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-xl transition-all shadow-sm shadow-indigo-200 flex items-center gap-2">
                    {saving && <Loader2 size={16} className="animate-spin" />} Save Preferences
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB: NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2"><Bell className="text-indigo-600" /> Notification Settings</h2>

              <div className="space-y-5 mb-8">
                <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <div>
                    <h4 className="font-bold text-slate-800">Email Notifications</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Receive digests, reports, and critical alerts via email.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={notifData.email} onChange={e => setNotifData({ ...notifData, email: e.target.checked })} />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <div>
                    <h4 className="font-bold text-slate-800">Activity Alerts</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Push notifications when you complete challenges.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={notifData.activity} onChange={e => setNotifData({ ...notifData, activity: e.target.checked })} />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <div>
                    <h4 className="font-bold text-slate-800">Product Updates</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Hear about new CodeMentor features and newsletters.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={notifData.updates} onChange={e => setNotifData({ ...notifData, updates: e.target.checked })} />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
              </div>

              <button onClick={handleSaveNotifications} disabled={saving} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-xl transition-all shadow-sm shadow-indigo-200 flex items-center gap-2">
                {saving && <Loader2 size={16} className="animate-spin" />} Save Notification Settings
              </button>
            </div>
          )}

          {/* TAB: SECURITY */}
          {activeTab === 'security' && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-6 sm:p-8">
                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <ShieldAlert className="text-indigo-600" /> Security & Passwords
                </h2>

                {/* Two-Factor Authentication Toggle */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <ShieldAlert size={18} /> Two-Factor Authentication (2FA)
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 max-w-md">
                      Add an extra layer of security to your account. You'll need to enter an OTP sent to your email each time you log in.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={is2FAEnabled} onChange={handleToggle2FA} disabled={saving} />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                {/* View Password Feature (Secure Temporary Reveal) */}
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-indigo-900 flex items-center gap-2">
                      <Eye size={18} /> View Current Password
                    </h3>
                    <p className="text-sm text-indigo-700 mt-1 max-w-md">
                      For security, you must verify your identity via email OTP before accessing your encrypted credentials.
                    </p>
                  </div>
                  <button
                    onClick={() => handleRequestOtp('view_password')}
                    disabled={otpLoading}
                    className="bg-white border border-indigo-200 hover:bg-indigo-100 text-indigo-700 px-4 py-2 font-bold rounded-lg shadow-sm transition-colors text-sm flex items-center gap-2 whitespace-nowrap"
                  >
                    {otpLoading && otpContext === 'view_password' ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
                    Verify Identity
                  </button>
                </div>

                <hr className="border-slate-100 mb-8" />

                {/* Change Password */}
                <div>
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <KeyRound size={18} className="text-slate-500" /> Change Password
                  </h3>
                  <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Current Password</label>
                      <input type="password" required className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-indigo-500"
                        value={passData.currentPassword} onChange={e => setPassData({ ...passData, currentPassword: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">New Password</label>
                      <input type="password" required className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-indigo-500"
                        value={passData.newPassword} onChange={e => setPassData({ ...passData, newPassword: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Confirm New Password</label>
                      <input type="password" required className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-indigo-500"
                        value={passData.confirmPassword} onChange={e => setPassData({ ...passData, confirmPassword: e.target.value })} />
                    </div>
                    <div className="pt-2">
                      <button type="submit" disabled={passLoad} className="bg-slate-900 hover:bg-black text-white px-5 py-2.5 rounded-lg font-bold text-sm transition-colors">
                        {passLoad ? 'Updating...' : 'Update Password'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* --- OTP MODAL --- */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            {!otpSuccess ? (
              <div className="p-6">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mb-4 text-indigo-600">
                  <ShieldAlert size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Security Verification</h3>
                <p className="text-sm text-slate-600 mb-6">We've sent a 6-digit OTP to {user?.email}. Expires in 10 minutes.</p>
                {otpError && <p className="text-red-600 text-sm font-bold bg-red-50 p-2 rounded mb-4 border border-red-100">{otpError}</p>}
                <input
                  type="text" placeholder="Enter OTP" maxLength={6}
                  value={otp} onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-center text-2xl font-black tracking-[0.5em] focus:outline-indigo-500 mb-6"
                />
                <div className="flex gap-3">
                  <button onClick={() => setShowOtpModal(false)} className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl">Cancel</button>
                  <button onClick={handleVerifyOtp} disabled={otpLoading || otp.length !== 6} className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl disabled:opacity-50">Verify Identity</button>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4 mx-auto text-emerald-600"><CheckCircle2 size={32} /></div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">
                  {otpContext === 'enable_2fa' ? '2FA Enabled!' : 'Identity Verified'}
                </h3>

                {otpContext === 'enable_2fa' ? (
                  <p className="text-sm text-slate-600 mt-2">Two-Factor Authentication is now actively protecting your account!</p>
                ) : (
                  <>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 my-6 text-left">
                      <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2"><EyeOff size={16} className="text-indigo-600" /> Encrypted Protocol Active</p>
                      <p className="text-sm text-slate-600">CodeMentor uses one-way bcrypt hashing. We do not store your password in visual text. Since your identity is verified, we recommend changing your password below.</p>
                    </div>
                    <div className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-4 animate-pulse">Session Auto-Closes in 30s</div>
                    <button onClick={() => { setShowOtpModal(false); setOtpSuccess(false); setOtp(''); }} className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl">Proceed to Password Reset</button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
