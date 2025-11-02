
import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase';
import Spinner from '../../components/Spinner';

const StatCard: React.FC<{ title: string; value: number | string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4">
        <div className="bg-brand-blue text-white p-3 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
    </div>
);


const AdminDashboard: React.FC = () => {
    const [stats, setStats] = useState({ galleryCount: 0, photoCount: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);
            
            const { count: galleryCount, error: galleryError } = await supabase
                .from('galleries')
                .select('*', { count: 'exact', head: true });

            const { count: photoCount, error: photoError } = await supabase
                .from('photos')
                .select('*', { count: 'exact', head: true });

            if (!galleryError && !photoError) {
                setStats({ 
                    galleryCount: galleryCount || 0, 
                    photoCount: photoCount || 0,
                });
            }
            setLoading(false);
        };

        fetchStats();
    }, []);

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h1>
            {loading ? (
                <div className="flex justify-center items-center h-40"><Spinner size="lg"/></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <StatCard 
                        title="Total Galeri" 
                        value={stats.galleryCount}
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>}
                    />
                    <StatCard 
                        title="Total Foto" 
                        value={stats.photoCount}
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                    />
                </div>
            )}
            <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Selamat Datang di Admin Panel</h2>
                <p className="text-gray-600">
                    Ini adalah pusat kendali untuk mengelola semua galeri acara di website SMK LPPMRI 2 Kedungreja. 
                    Anda dapat membuat galeri baru, mengedit yang sudah ada, mengunggah foto, dan mempublikasikannya untuk dilihat oleh publik. 
                    Gunakan navigasi di sebelah kiri untuk memulai.
                </p>
                 <p className="mt-4 text-sm text-yellow-700 bg-yellow-100 p-3 rounded-md">
                    <strong>Catatan Penting:</strong> Pastikan Anda telah mempersiapkan foto-foto dengan kualitas terbaik sebelum mengunggah. 
                    Untuk membuat URL yang rapi (slug), sistem akan otomatis membuatnya dari judul galeri, namun Anda dapat mengeditnya jika perlu.
                </p>
            </div>
        </div>
    );
};

export default AdminDashboard;
