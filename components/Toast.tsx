
import React, { useEffect } from 'react';
import { ToastMessage, useToast } from '../contexts/ToastContext';
import { X } from './icons';

interface ToastProps {
  toast: ToastMessage;
}

const Toast: React.FC<ToastProps> = ({ toast }) => {
  const { removeToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      removeToast(toast.id);
    }, 5000); // Auto-dismiss after 5 seconds

    return () => {
      clearTimeout(timer);
    };
  }, [toast.id, removeToast]);

  const typeClasses = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
  };

  return (
    <div
      className={`relative w-full max-w-sm p-4 text-white rounded-md shadow-lg flex items-start justify-between ${typeClasses[toast.type]} animate-fade-in-right`}
    >
      <span>{toast.message}</span>
      <button onClick={() => removeToast(toast.id)} className="ml-4 -mr-2 p-1 rounded-md hover:bg-white/20 transition-colors">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toast;
