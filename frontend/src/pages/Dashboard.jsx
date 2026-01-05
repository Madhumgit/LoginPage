import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('access_token');
    navigate('/');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <div className="bg-gray-800/90 backdrop-blur-md rounded-2xl shadow-2xl p-10 border border-gray-700 text-center">
        <h1 className="text-4xl font-bold text-white mb-4">Welcome!</h1>
        <p className="text-gray-300 text-lg mb-8">You are successfully logged in 🎉</p>
        <button onClick={logout}
          className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-semibold transition-all">
          Logout
        </button>
      </div>
    </div>
  );
}