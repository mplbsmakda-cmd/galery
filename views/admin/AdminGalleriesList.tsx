
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import { Gallery } from '../../types';
import Spinner from '../../components/Spinner';
import { Edit, Eye, EyeOff, ImagePlus, Trash2 } from '../../components/icons';
import { useToast } from '../../contexts/ToastContext';
import ConfirmModal from '../../components/admin/ConfirmModal';

const AdminGalleriesList: React.FC = () => {
    const [galleries, setGalleries] = useState<Gallery[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [galleryToDelete, setGalleryToDelete] = useState<Gallery | null>(null);
    const { addToast } = useToast();

    const fetchGalleries = useCallback(async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('galleries')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            setError(error.message);
            addToast(`Error: ${error.message}`, 'error');
        } else {
            setGalleries(data);
        }
        setLoading(false);
    }, [addToast]);

    useEffect(() => {
        fetchGalleries();
    }, [fetchGalleries]);

    const togglePublishStatus = async (gallery: Gallery) => {
        const newStatus = !gallery.is_published;
        const { error } = await supabase
            .from('galleries')
            .update({ is_published: newStatus })
            .eq('id', gallery.id);
        
        if (error) {
            addToast(`Gagal mengubah status: ${error.message}`, 'error');
        } else {
            addToast(`Galeri "${gallery.title}" telah di-${newStatus ? 'publish' : 'unpublish'}.`, 'success');
            fetchGalleries();
        }
    };

    const handleDeleteConfirm = async () => {
        if (!galleryToDelete) return;

        const { error } = await supabase
            .from('galleries')
            .delete()
            .eq('id', galleryToDelete.id);

        if (error) {
            addToast(`Gagal menghapus galeri: ${error.message}`, 'error');
        } else {
            addToast(`Galeri "${galleryToDelete.title}" berhasil dihapus.`, 'success');
            fetchGalleries();
        }
        setGalleryToDelete(null);
    };

    return (
        <div>
             <ConfirmModal
                isOpen={!!galleryToDelete}
                onClose={() => setGalleryToDelete(null)}
                onConfirm={handleDeleteConfirm}
                title="Hapus Galeri"
                message={`Apakah Anda yakin ingin menghapus galeri "${galleryToDelete?.title}"? Semua foto di dalamnya juga akan terhapus secara permanen. Tindakan ini tidak dapat diurungkan.`}
            />

            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Manajemen Galeri</h1>
                <Link to="/smklppmri-admin/galleries/new" className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-blue hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                    <ImagePlus className="w-5 h-5 mr-2 -ml-1" />
                    Buat Galeri Baru
                </Link>
            </div>
            
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>
                    ) : error && galleries.length === 0 ? (
                        <p className="p-4 text-red-500">{error}</p>
                    ) : (
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Judul</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal Acara</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {galleries.map((gallery) => (
                                    <tr key={gallery.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{gallery.title}</div>
                                            <div className="text-sm text-gray-500">/{gallery.slug}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {gallery.event_date ? new Date(gallery.event_date).toLocaleDateString('id-ID') : 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <button onClick={() => togglePublishStatus(gallery)} className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                                                gallery.is_published ? 'bg-green-100 text-green-800 hover:bg-green-200 focus:ring-green-500' : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200 focus:ring-yellow-500'
                                            }`}>
                                                {gallery.is_published ? 'Published' : 'Draft'}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex items-center justify-end space-x-3">
                                                <Link to={`/smklppmri-admin/galleries/${gallery.id}/photos`} className="text-indigo-600 hover:text-indigo-900" title="Kelola Foto">
                                                    <ImagePlus className="w-5 h-5"/>
                                                </Link>
                                                <Link to={`/smklppmri-admin/galleries/edit/${gallery.id}`} className="text-blue-600 hover:text-blue-900" title="Edit Galeri">
                                                    <Edit className="w-5 h-5"/>
                                                </Link>
                                                <button onClick={() => setGalleryToDelete(gallery)} className="text-red-600 hover:text-red-900" title="Hapus Galeri">
                                                    <Trash2 className="w-5 h-5"/>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminGalleriesList;
