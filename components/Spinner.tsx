
import React from 'react';
import { Loader2 } from './icons';

interface SpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className = '' }) => {
    const sizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-8 h-8',
        lg: 'w-12 h-12',
    };
    return (
        <Loader2 className={`animate-spin text-brand-blue ${sizeClasses[size]} ${className}`} />
    );
};

export default Spinner;
