
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-800 text-white mt-auto">
      <div className="container mx-auto py-6 px-4 sm:px-6 lg:px-8 text-center">
        <p>&copy; {new Date().getFullYear()} SMK LPPMRI 2 KEDUNGREJA. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
