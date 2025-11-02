
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './views/Home';
import GalleryDetail from './views/GalleryDetail';
import AdminLogin from './views/admin/AdminLogin';
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './views/admin/AdminDashboard';
import AdminGalleriesList from './views/admin/AdminGalleriesList';
import AdminGalleryForm from './views/admin/AdminGalleryForm';
import AdminPhotoManager from './views/admin/AdminPhotoManager';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import ToastContainer from './components/ToastContainer';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <HashRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/gallery/:slug" element={<GalleryDetail />} />

            {/* Admin Routes */}
            <Route path="/smklppmri-admin/login" element={<AdminLogin />} />
            <Route path="/smklppmri-admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="galleries" element={<AdminGalleriesList />} />
              <Route path="galleries/new" element={<AdminGalleryForm />} />
              <Route path="galleries/edit/:id" element={<AdminGalleryForm />} />
              <Route path="galleries/:id/photos" element={<AdminPhotoManager />} />
            </Route>
          </Routes>
        </HashRouter>
        <ToastContainer />
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
