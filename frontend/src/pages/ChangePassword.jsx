import { useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      return toast.error("Passwords don't match");
    }

    setLoading(true);
    try {
      await api.post('/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword
      });

      toast.success('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      navigate('/dashboard'); // redirect to dashboard after success
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Password change failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <div className="w-full max-w-md p-10 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10">
        <h1 className="text-3xl text-white font-bold text-center mb-8">
          Change Password
        </h1>

        <form onSubmit={handleChangePassword} className="space-y-6">
          <input
            type="password"
            placeholder="Current Password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-2xl text-white"
            required
          />
          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-2xl text-white"
            required
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-2xl text-white"
            required
          />
          <button
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-cyan-500 to-teal-600 rounded-2xl text-white font-bold"
          >
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
