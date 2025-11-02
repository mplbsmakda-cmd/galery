
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import { Gallery, Photo } from '../../types';
import Spinner from '../../components/Spinner';
import { Trash2, UploadCloud } from '../../components/icons';
import { useToast } from '../../contexts/ToastContext';
import ConfirmModal from '../../components/admin/ConfirmModal';

const AdminPhotoManager: React.FC = () => {
    const { id: galleryId } = useParams<{ id: string }>();
    const [gallery, setGallery] = useState<Gallery | null>(null);
    const [photos, setPhotos] = useState<Photo[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [photoToDelete, setPhotoToDelete] = useState<Photo | null>(null);
    const { addToast } = useToast();

    // For drag and drop
    const dragPhoto = useRef<number | null>(null);
    const dragOverPhoto = useRef<number | null>(null);

    const fetchPhotos = useCallback(async () => {
        if (!galleryId) return;
        
        const { data: galleryData, error: galleryError } = await supabase
            .from('galleries')
            .select('title')
            .eq('id', galleryId)
            .single();

        if (galleryError) {
            setError(galleryError.message);
            setGallery(null);
        } else {
            setGallery(galleryData);
        }

        const { data, error: photosError } = await supabase
            .from('photos')
            .select('*')
            .eq('gallery_id', galleryId)
            .order('order_index', { ascending: true });

        if (photosError) {
            setError(photosError.message);
        } else {
            setPhotos(data);
        }
        setLoading(false);
    }, [galleryId]);

    useEffect(() => {
        fetchPhotos();
    }, [fetchPhotos]);
    
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0 || !galleryId) return;
        
        setUploading(true);
        addToast(`Mengunggah ${files.length} foto...`, 'info');
        
        const uploadPromises = Array.from(files).map(async (file: File, index) => {
            const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
            const filePath = `galleries/${galleryId}/${fileName}`;
            
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('gallery-images')
                .upload(filePath, file, { cacheControl: '3600', upsert: false });
            
            if (uploadError) {
                console.error('Upload error:', uploadError);
                throw new Error(`Gagal mengunggah ${file.name}: ${uploadError.message}`);
            }

            const { data: { publicUrl } } = supabase.storage.from('gallery-images').getPublicUrl(uploadData.path);
            
            const { error: insertError } = await supabase.from('photos').insert({
                gallery_id: galleryId,
                image_url: publicUrl,
                order_index: photos.length + index,
            });

            if (insertError) {
                console.error('Insert error:', insertError);
                // Try to clean up storage if DB insert fails
                await supabase.storage.from('gallery-images').remove([filePath]);
                throw new Error(`Gagal menyimpan foto ${file.name} ke database.`);
            }
        });

        try {
            await Promise.all(uploadPromises);
            addToast('Semua foto berhasil diunggah!', 'success');
        } catch(err: any) {
            addToast(err.message, 'error');
        } finally {
            setUploading(false);
            fetchPhotos();
        }
    };
    
    const handleDeleteConfirm = async () => {
        if (!photoToDelete) return;
        
        // Delete from DB first
        const { error: dbError } = await supabase.from('photos').delete().eq('id', photoToDelete.id);
        if (dbError) {
            addToast(`Error deleting photo from DB: ${dbError.message}`, 'error');
            setPhotoToDelete(null);
            return;
        }

        // Then delete from Storage
        try {
            const urlPath = new URL(photoToDelete.image_url).pathname;
            const filePath = urlPath.substring(urlPath.indexOf('/galleries'));
            const { error: storageError } = await supabase.storage.from('gallery-images').remove([filePath]);
             if (storageError) {
                // Log error but don't block user, DB entry is already gone.
                console.error('Storage deletion error:', storageError);
                addToast('Foto dihapus dari galeri, tapi gagal dihapus dari storage.', 'info');
            } else {
                addToast('Foto berhasil dihapus.', 'success');
            }
        } catch(e) {
            console.error('Could not parse image URL for deletion: ', e);
            addToast('Foto dihapus dari galeri, tapi path storage tidak valid.', 'info');
        }
        
        setPhotoToDelete(null);
        fetchPhotos();
    };
    
    const handleCaptionChange = async (photoId: string, newCaption: string) => {
        const { error } = await supabase.from('photos').update({ caption: newCaption }).eq('id', photoId);
        if (error) {
            addToast('Gagal menyimpan caption.', 'error');
        } else {
           addToast('Caption disimpan.', 'success');
           setPhotos(prevPhotos => prevPhotos.map(p => p.id === photoId ? {...p, caption: newCaption} : p));
        }
    };
    
    const handleSort = async () => {
        if (dragPhoto.current === null || dragOverPhoto.current === null) return;
        
        // Deep copy
        let photosClone = [...photos];
        const draggedPhotoContent = photosClone.splice(dragPhoto.current, 1)[0];
        photosClone.splice(dragOverPhoto.current, 0, draggedPhotoContent);

        // Reset refs
        dragPhoto.current = null;
        dragOverPhoto.current = null;
        
        // Optimistic UI update
        setPhotos(photosClone);
        
        const updates = photosClone.map((photo, index) => ({
            id: photo.id,
            order_index: index,
        }));

        const { error } = await supabase.from('photos').upsert(updates);

        if (error) {
            addToast('Gagal menyimpan urutan baru.', 'error');
            // Revert UI on failure
            fetchPhotos();
        } else {
            addToast('Urutan foto berhasil disimpan.', 'success');
        }
    };

    if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;

    return (
        <div>
            <ConfirmModal
                isOpen={!!photoToDelete}
                onClose={() => setPhotoToDelete(null)}
                onConfirm={handleDeleteConfirm}
                title="Hapus Foto"
                message="Apakah Anda yakin ingin menghapus foto ini secara permanen? Tindakan ini tidak dapat diurungkan."
            />

            <div className="mb-6">
                <Link to="/smklppmri-admin/galleries" className="text-sm text-brand-blue hover:underline">&larr; Kembali ke Daftar Galeri</Link>
                <h1 className="text-3xl font-bold text-gray-800">Kelola Foto: {gallery?.title || 'Galeri'}</h1>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-6">
                <label htmlFor="photo-upload" className={`block border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer ${uploading ? 'bg-gray-100 cursor-not-allowed' : 'hover:border-brand-blue'}`}>
                    <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-600">Seret & lepas file atau klik untuk memilih</p>
                    <input id="photo-upload" type="file" multiple onChange={handleFileUpload} disabled={uploading} className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"/>
                </label>
                 {uploading && (
                    <div className="mt-4">
                        <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                            <div className="bg-blue-600 h-2.5 rounded-full animate-pulse"></div>
                        </div>
                    </div>
                )}
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                 <h2 className="text-xl font-bold text-gray-800 mb-4">Foto Saat Ini ({photos.length})</h2>
                 <p className="text-sm text-gray-500 mb-4">Seret foto untuk mengubah urutan.</p>
                 {photos.length > 0 ? (
                     <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {photos.map((photo, index) => (
                            <div 
                                key={photo.id} 
                                className="relative group border rounded-lg overflow-hidden shadow cursor-grab active:cursor-grabbing"
                                draggable
                                onDragStart={() => (dragPhoto.current = index)}
                                onDragEnter={() => (dragOverPhoto.current = index)}
                                onDragEnd={handleSort}
                                onDragOver={(e) => e.preventDefault()}
                            >
                                <img src={photo.image_url} alt={photo.caption || ''} className="w-full h-40 object-cover pointer-events-none"/>
                                <div className="p-2">
                                    <input 
                                        type="text"
                                        defaultValue={photo.caption || ''}
                                        onBlur={(e) => handleCaptionChange(photo.id, e.target.value)}
                                        placeholder="Tambah caption..."
                                        className="w-full text-xs p-1 border border-gray-300 rounded focus:ring-1 focus:ring-brand-blue"
                                    />
                                </div>
                                <button onClick={() => setPhotoToDelete(photo)} className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                 ) : (
                    <p className="text-gray-500 text-center py-8">Belum ada foto di galeri ini. Silakan unggah beberapa foto.</p>
                 )}
            </div>
        </div>
    );
};

export default AdminPhotoManager;
