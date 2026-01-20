import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex relative">
      {/* Mobile Background - Gradient with decorative elements */}
      <div className="lg:hidden absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 overflow-hidden">
        {/* Abstract Shapes for Mobile */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600 rounded-full opacity-15 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-slate-700 rounded-full opacity-15 blur-3xl"></div>
        <div className="absolute top-1/3 right-1/3 w-48 h-48 bg-blue-700 rounded-full opacity-10 blur-3xl"></div>
        
        {/* 3D Spheres for Mobile */}
        <div className="absolute top-20 right-10 w-12 h-12 bg-blue-500 rounded-full opacity-30 shadow-2xl"></div>
        <div className="absolute bottom-32 left-8 w-16 h-16 bg-slate-600 rounded-full opacity-30 shadow-2xl"></div>
      </div>

      {/* Left Side - Promotional Section (Desktop Only) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
          {/* Abstract Shapes */}
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-600 rounded-full opacity-20 blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-slate-700 rounded-full opacity-20 blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-700 rounded-full opacity-15 blur-3xl"></div>
          
          {/* 3D Spheres */}
          <div className="absolute top-32 right-32 w-16 h-16 bg-blue-500 rounded-full opacity-40 shadow-2xl"></div>
          <div className="absolute bottom-40 left-40 w-20 h-20 bg-slate-600 rounded-full opacity-40 shadow-2xl"></div>
          <div className="absolute top-1/3 right-1/4 w-12 h-12 bg-blue-400 rounded-full opacity-35 shadow-xl"></div>
        </div>
        
        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <div className="mt-8">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-4 py-2 inline-block mb-8">
              <span className="text-white font-semibold text-sm">ADMIN PORTAL</span>
            </div>
            
            <h1 className="text-4xl font-bold mb-6 leading-tight">
              Admin Dashboard Access
            </h1>
            
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              Manage your workforce with comprehensive admin controls. Create shifts, assign employees, and oversee your organization's scheduling operations from a centralized dashboard.
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center relative z-10 lg:bg-white">
        {/* Mobile: White card with shadow, Desktop: White background */}
        <div className="w-full max-w-md lg:bg-white bg-white lg:shadow-none shadow-2xl rounded-2xl lg:rounded-none p-6 sm:p-8 lg:p-12 mx-4 sm:mx-6 lg:mx-0 my-8 lg:my-0">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-900 lg:text-gray-900 mb-2">Admin Sign In</h2>
            <p className="text-sm text-gray-500">Access your admin dashboard with your credentials</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-md bg-red-50 p-4 border border-red-200">
                <div className="text-sm text-red-800">{error}</div>
              </div>
            )}
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <div className="mt-2 flex items-center">
                <input
                  id="show-password"
                  name="show-password"
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="show-password" className="ml-2 block text-sm text-gray-700">
                  Show password
                </label>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="group w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-base py-3.5 px-6 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 shadow-md hover:shadow-lg disabled:hover:shadow-md transform hover:-translate-y-0.5 disabled:hover:translate-y-0"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Signing in...</span>
                </span>
              ) : (
                <>
                  <span>Sign In</span>
                  <svg 
                    className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M13 7l5 5m0 0l-5 5m5-5H6" 
                    />
                  </svg>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;