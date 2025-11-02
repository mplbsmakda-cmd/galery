
import React from 'react';
import { Link } from 'react-router-dom';

const PublicHeader: React.FC = () => {
  return (
    <header className="bg-brand-blue shadow-md sticky top-0 z-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-3">
            <img className="h-10 w-auto" src="https://lppmri-kedungreja.sch.id/wp-content/uploads/2023/07/logo-sekolah-baru-pisan-150x150.png" alt="SMK LPPMRI 2 KEDUNGREJA Logo" />
            <span className="text-xl font-bold text-white tracking-tight hidden sm:block">
              Galeri SMK LPPMRI 2 KEDUNGREJA
            </span>
          </Link>
          <div className="flex items-center">
            {/* Future navigation links can go here */}
          </div>
        </div>
      </div>
    </header>
  );
};

export default PublicHeader;
