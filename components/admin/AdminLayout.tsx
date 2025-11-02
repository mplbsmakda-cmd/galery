
import React from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { HomeIcon, GalleryIcon, LogOut } from '../icons';

const AdminLayout: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/smklppmri-admin/login" />;
  }
  
  const navLinks = [
    { href: '/smklppmri-admin/dashboard', label: 'Dashboard', icon: HomeIcon },
    { href: '/smklppmri-admin/galleries', label: 'Galleries', icon: GalleryIcon },
  ];

  return (
    <div className="min-h-screen flex bg-gray-100">
      <aside className="w-64 bg-gray-800 text-white flex flex-col">
        <div className="h-16 flex items-center justify-center px-4 bg-gray-900">
            <h1 className="text-xl font-bold">Admin Panel</h1>
        </div>
        <nav className="flex-1 px-2 py-4 space-y-2">
            {navLinks.map((link) => {
                const isActive = location.pathname.startsWith(link.href);
                return (
                    <Link
                        key={link.href}
                        to={link.href}
                        className={`flex items-center px-4 py-2.5 text-sm font-medium rounded-md transition-colors ${
                            isActive ? 'bg-brand-blue text-white' : 'hover:bg-gray-700'
                        }`}
                    >
                        <link.icon className="h-5 w-5 mr-3" />
                        {link.label}
                    </Link>
                )
            })}
        </nav>
        <div className="p-4 border-t border-gray-700">
            <button
                onClick={logout}
                className="w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-md hover:bg-red-500 hover:text-white transition-colors"
            >
                <LogOut className="h-5 w-5 mr-3" />
                Logout
            </button>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
