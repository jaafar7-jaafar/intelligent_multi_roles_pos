import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  useEffect(() => {
    if (user) {
      if (user.role === 'admin')   navigate('/admin');
      else if (user.role === 'waiter')  navigate('/waiter');
      else if (user.role === 'kitchen') navigate('/kitchen');
    }
  }, [user, navigate]);

  // FIX: login() is async — must await it
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await login(email, password);
      if (!result.success) {
        setError(result.error || 'Invalid credentials');
        setLoading(false);
      }
      // On success, useEffect above handles redirect
    } catch (err) {
      setError('Server error. Is the backend running?');
      setLoading(false);
    }
  };

  const quickLogin = (emailVal, passVal) => {
    setEmail(emailVal);
    setPassword(passVal);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-violet-600 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 shadow-lg">🍴</div>
          <h1 className="text-3xl font-bold text-gray-800">RestoPOS</h1>
          <p className="text-gray-500 mt-1">Restaurant Management System</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Welcome back 👋</h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email" required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password" required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all" />
            </div>
            <button type="submit" disabled={loading}
              className={`w-full py-3 rounded-xl font-semibold text-white transition-all duration-200 ${
                loading ? 'bg-violet-400 cursor-not-allowed' : 'bg-violet-600 hover:bg-violet-700'
              }`}>
              {loading ? '⏳ Signing in...' : 'Sign In →'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-xs text-gray-500 text-center mb-3 font-medium">🧪 DEMO — Quick Login</p>
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => quickLogin('admin@demo.com', '123456')}
                className="flex flex-col items-center gap-1 p-3 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 transition-colors">
                <span className="text-lg">👨‍💼</span><span className="text-xs font-medium">Admin</span>
              </button>
              <button onClick={() => quickLogin('waiter@demo.com', '123456')}
                className="flex flex-col items-center gap-1 p-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors">
                <span className="text-lg">🤵</span><span className="text-xs font-medium">Waiter</span>
              </button>
              <button onClick={() => quickLogin('kitchen@demo.com', '123456')}
                className="flex flex-col items-center gap-1 p-3 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 transition-colors">
                <span className="text-lg">👨‍🍳</span><span className="text-xs font-medium">Kitchen</span>
              </button>
            </div>
            <p className="text-xs text-gray-400 text-center mt-2">Click a role, then press Sign In</p>
          </div>
        </div>

        <p className="text-center mt-4 text-sm text-gray-500">
          View our{' '}
          <a href="/menu" className="text-violet-600 hover:underline font-medium">Digital Menu →</a>
        </p>
      </div>
    </div>
  );
}

export default Login;
