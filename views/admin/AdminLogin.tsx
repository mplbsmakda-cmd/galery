
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Spinner from '../../components/Spinner';

const AdminLogin: React.FC = () => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/smklppmri-admin/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Simulate network delay for better UX
    setTimeout(() => {
      const success = login(password);
      if (!success) {
        setError('Password salah. Silakan coba lagi.');
      }
      setLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-2xl p-8">
        <div className="flex flex-col items-center mb-6">
            <img className="h-16 w-auto mb-4" src="https://lppmri-kedungreja.sch.id/wp-content/uploads/2023/07/logo-sekolah-baru-pisan-150x150.png" alt="SMK LPPMRI 2 KEDUNGREJA Logo" />
            <h2 className="text-2xl font-bold text-gray-800">Admin Panel Login</h2>
            <p className="text-gray-500 mt-1">Galeri Acara Sekolah</p>
        </div>
        
        {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md relative mb-4" role="alert">
                <span className="block sm:inline">{error}</span>
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm transition"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-blue hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue disabled:bg-gray-400 disabled:cursor-not-allowed transition"
            >
              {loading ? <Spinner size="sm" className="text-white"/> : 'Login'}
            </button>
          </div>
        </form>
         <div className="mt-6">
            <p className="text-xs text-center text-gray-500">
                <strong>Peringatan Keamanan:</strong> Halaman ini hanya untuk administrator. Semua aktivitas dicatat. Akses tidak sah dilarang keras.
            </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
