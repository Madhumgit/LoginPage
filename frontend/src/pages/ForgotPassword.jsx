import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api';
import AuthCard from '../components/AuthCard';

export default function ForgotPassword() {
  const [step, setStep] = useState(1); // 1: Request, 2: Reset
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const requestOTP = async (e) => {
    e.preventDefault();
    try {
      await api.post('/forgot-password', { email });
      toast.success('OTP sent to your email (if account exists)');
      setStep(2);
    } catch (err) {
      toast.error('Something went wrong');
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reset-password', { email, otp, new_password: newPassword });
      toast.success('Password reset successful! You can now log in.');
      window.location.href = '/';
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid OTP or expired');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <div className="absolute inset-0 bg-black opacity-50"></div>

      <AuthCard title={step === 1 ? 'Forgot Password' : 'Reset Password'}>
        <p className="text-gray-400 text-center mb-8">
          {step === 1 ? 'Enter your email to receive OTP' : 'Enter OTP and new password'}
        </p>

        {step === 1 ? (
          <form onSubmit={requestOTP} className="space-y-6">
            <input type="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-gray-900/70 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" required />
            <button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3.5 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all">
              Send OTP
            </button>
          </form>
        ) : (
          <form onSubmit={resetPassword} className="space-y-5">
            <input type="text" placeholder="OTP" value={otp} onChange={(e) => setOtp(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-gray-900/70 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" required />
            <input type="password" placeholder="New Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-gray-900/70 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" required />
            <button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3.5 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all">
              Reset Password
            </button>
          </form>
        )}

        <p className="text-center text-gray-400 mt-6 text-sm">
          <Link to="/" className="text-purple-400 hover:text-purple-300 hover:underline">
            ← Back to Login
          </Link>
        </p>
      </AuthCard>
    </div>
  );
}