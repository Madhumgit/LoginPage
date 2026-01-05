import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api';
import AuthCard from '../components/AuthCard';

export default function Signup() {
  const [step, setStep] = useState(1); // 1: Request form, 2: OTP verify
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    phone: '',
    password: '',
    otp: ''
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const requestOTP = async (e) => {
    e.preventDefault();
    try {
      await api.post('/signup/otp/request', {
        email: formData.email,
        username: formData.username,
        phone: formData.phone,
        password: formData.password
      });
      toast.success('OTP sent to your email!');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to send OTP');
    }
  };

  const verifyOTP = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/signup/otp/verify', {
        email: formData.email,
        otp: formData.otp
      });
      toast.success('Account created successfully!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid OTP');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <div className="absolute inset-0 bg-black opacity-50"></div>

      <AuthCard title={step === 1 ? 'Create Account' : 'Verify OTP'}>
        <p className="text-gray-400 text-center mb-8">
          {step === 1 ? 'Sign up with your details' : 'Check your email for the OTP'}
        </p>

        {step === 1 ? (
          <form onSubmit={requestOTP} className="space-y-5">
            <input name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-gray-900/70 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" required />
            <input name="username" type="text" placeholder="Username" value={formData.username} onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-gray-900/70 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" required />
            <input name="phone" type="text" placeholder="Phone (optional)" value={formData.phone} onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-gray-900/70 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" />
            <input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-gray-900/70 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" required />
            <button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3.5 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all">
              Send OTP
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOTP} className="space-y-6">
            <input type="text" placeholder="Enter OTP" value={formData.otp} onChange={(e) => setFormData({...formData, otp: e.target.value})}
              className="w-full px-4 py-3 rounded-xl bg-gray-900/70 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" required />
            <button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3.5 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all">
              Complete Signup
            </button>
          </form>
        )}

        <p className="text-center text-gray-400 mt-6 text-sm">
          Already have an account?{' '}
          <Link to="/" className="text-purple-400 hover:text-purple-300 hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </AuthCard>
    </div>
  );
}