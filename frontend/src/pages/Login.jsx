import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api';

export default function Login() {
  const [isOTPMode, setIsOTPMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [email, setEmail] = useState('');
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const navigate = useNavigate();

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/login/password', { login: loginId, password });
      localStorage.setItem('access_token', res.data.access_token);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed');
    }
  };

  const requestOTP = async (e) => {
    e.preventDefault();
    try {
      await api.post('/login/otp/request', { email });
      setOtpSent(true);
      toast.success('OTP sent to your email');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to send OTP');
    }
  };

  const verifyOTP = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/login/otp/verify', { email, otp });
      localStorage.setItem('access_token', res.data.access_token);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid OTP');
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen overflow-hidden bg-black">
      {/* Subtle radial glow background */}
      <div className="absolute inset-0 bg-gradient-radial from-cyan-900/30 via-transparent to-transparent opacity-50"></div>

      {/* Glassmorphism Card */}
      <div className="relative w-full max-w-md p-10 bg-white/5 backdrop-blur-2xl rounded-3xl border border-white/10 shadow-2xl">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-3">HI Madhu</h1>
          <p className="text-cyan-200/80 text-lg">Log in to your account </p>
        </div>

        {/* Forms */}
        {!isOTPMode ? (
          <form onSubmit={handlePasswordLogin} className="space-y-6">
            <input
              type="text"
              placeholder="Email or Username"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-cyan-200/50 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/30 transition-all backdrop-blur-sm"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-cyan-200/50 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/30 transition-all backdrop-blur-sm"
              required
            />
            <button className="w-full py-4 bg-gradient-to-r from-cyan-500 to-teal-600 text-white font-bold rounded-2xl hover:from-cyan-400 hover:to-teal-500 transform hover:scale-105 transition-all duration-300 shadow-xl shadow-cyan-500/30">
              Login
            </button>
          </form>
        ) : !otpSent ? (
          <form onSubmit={requestOTP} className="space-y-6">
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-cyan-200/50 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/30 transition-all backdrop-blur-sm"
              required
            />
            <button className="w-full py-4 bg-gradient-to-r from-cyan-500 to-teal-600 text-white font-bold rounded-2xl hover:from-cyan-400 hover:to-teal-500 transform hover:scale-105 transition-all duration-300 shadow-xl shadow-cyan-500/30">
              Send OTP
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOTP} className="space-y-6">
            <input
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength="6"
              className="w-full text-center text-3xl tracking-widest py-5 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-cyan-200/50 focus:outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/30 transition-all backdrop-blur-sm"
              required
            />
            <button className="w-full py-4 bg-gradient-to-r from-cyan-500 to-teal-600 text-white font-bold rounded-2xl hover:from-cyan-400 hover:to-teal-500 transform hover:scale-105 transition-all duration-300 shadow-xl shadow-cyan-500/30">
              Verify & Login
            </button>
          </form>
        )}

        {/* Links */}
<div className="mt-8 text-center space-y-4">
  <button
    onClick={() => {
      setIsOTPMode(!isOTPMode);
      if (otpSent) setOtpSent(false);
    }}
    className="text-cyan-300 hover:text-cyan-200 text-sm font-medium transition"
  >
    {isOTPMode ? '← Back to Password Login' : 'Login with OTP'}
  </button>

  {!isOTPMode && (
    <Link to="/forgot-password" className="block text-cyan-300 hover:text-cyan-200 text-sm font-medium transition">
      Forgot Password?
    </Link>
  )}

 
</div>

{/* Signup text */}
<p className="text-center text-cyan-200/60 mt-6 text-sm">
  Don't have an account?{' '}
  <Link to="/signup" className="text-cyan-300 hover:text-cyan-200 font-medium transition">
    Sign up
  </Link>
</p>
      </div>
    </div>
  );
}