
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import Spinner from '../../components/Spinner';
import { useToast } from '../../contexts/ToastContext';

const AdminGalleryForm: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const isEditing = Boolean(id);
    const { addToast } = useToast();

    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [description, setDescription] = useState('');
    const [eventDate, setEventDate] = useState('');
    const [coverImageUrl, setCoverImageUrl] = useState<string | null>(null);
    const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
    
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const slugify = (text: string) =>
        text.toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^\w-]+/g, '');

    useEffect(() => {
        if (isEditing) {
            setLoading(true);
            const fetchGallery = async () => {
                const { data, error } = await supabase
                    .from('galleries')
                    .select('*')
                    .eq('id', id)
                    .single();
                
                if (error) {
                    setError('Gagal memuat galeri.');
                    addToast(`Error: ${error.message}`, 'error');
                    console.error(error);
                } else if (data) {
                    setTitle(data.title);
                    setSlug(data.slug);
                    setDescription(data.description || '');
                    setEventDate(data.event_date ? data.event_date.split('T')[0] : '');
                    setCoverImageUrl(data.cover_image_url);
                }
                setLoading(false);
            };
            fetchGallery();
        }
    }, [id, isEditing, addToast]);
    
    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newTitle = e.target.value;
        setTitle(newTitle);
        setSlug(slugify(newTitle));
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setCoverImageFile(e.target.files[0]);
            setCoverImageUrl(URL.createObjectURL(e.target.files[0]));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !slug.trim()) {
            addToast('Judul dan Slug tidak boleh kosong.', 'error');
            return;
        }
        setSaving(true);
        setError(null);
        
        let finalCoverImageUrl = coverImageUrl;

        if (coverImageFile) {
            const fileName = `${Date.now()}-${slugify(coverImageFile.name)}`;
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('gallery-images')
                .upload(`covers/${fileName}`, coverImageFile, { upsert: true });

            if (uploadError) {
                setError(`Gagal mengunggah gambar: ${uploadError.message}`);
                addToast(`Gagal mengunggah gambar: ${uploadError.message}`, 'error');
                setSaving(false);
                return;
            }
            const { data: { publicUrl } } = supabase.storage.from('gallery-images').getPublicUrl(uploadData.path);
            finalCoverImageUrl = publicUrl;
        }

        const galleryData = {
            title,
            slug,
            description,
            event_date: eventDate || null,
            cover_image_url: finalCoverImageUrl,
        };

        let response;
        if (isEditing) {
            response = await supabase.from('galleries').update(galleryData).eq('id', id);
        } else {
            response = await supabase.from('galleries').insert([galleryData]);
        }
        
        if (response.error) {
            setError(`Gagal menyimpan galeri: ${response.error.message}`);
            addToast(`Error: ${response.error.message}`, 'error');
        } else {
            addToast(`Galeri "${title}" berhasil disimpan.`, 'success');
            navigate('/smklppmri-admin/galleries');
        }

        setSaving(false);
    };

    if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">{isEditing ? 'Edit Galeri' : 'Buat Galeri Baru'}</h1>
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md space-y-6 max-w-4xl mx-auto">
                {error && <p className="text-red-500 bg-red-100 p-3 rounded-md hidden">{error}</p>}

                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700">Judul Acara</label>
                    <input type="text" id="title" value={title} onChange={handleTitleChange} required className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-brand-blue focus:border-brand-blue sm:text-sm" />
                </div>
                <div>
                    <label htmlFor="slug" className="block text-sm font-medium text-gray-700">Slug (URL)</label>
                    <input type="text" id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} required className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-brand-blue focus:border-brand-blue sm:text-sm bg-gray-50" />
                    <p className="mt-1 text-xs text-gray-500">Slug akan dibuat otomatis dari judul, tapi bisa diubah.</p>
                </div>
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">Deskripsi</label>
                    <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-brand-blue focus:border-brand-blue sm:text-sm"></textarea>
                </div>
                <div>
                    <label htmlFor="eventDate" className="block text-sm font-medium text-gray-700">Tanggal Acara</label>
                    <input type="date" id="eventDate" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-brand-blue focus:border-brand-blue sm:text-sm" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Gambar Sampul</label>
                    <div className="mt-2 flex items-center space-x-6">
                        <div className="shrink-0">
                            {coverImageUrl ? (
                                <img className="h-20 w-20 object-cover rounded-md" src={coverImageUrl} alt="Cover preview" />
                            ) : (
                                <div className="h-20 w-20 bg-gray-100 rounded-md flex items-center justify-center">
                                    <svg className="h-12 w-12 text-gray-300" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                </div>
                            )}
                        </div>
                        <label className="block">
                            <span className="sr-only">Pilih gambar sampul</span>
                            <input type="file" onChange={handleFileChange} accept="image/*" className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-brand-blue hover:file:bg-blue-100"/>
                        </label>
                    </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" onClick={() => navigate('/smklppmri-admin/galleries')} className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">Batal</button>
                    <button type="submit" disabled={saving} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-blue hover:bg-blue-700 disabled:bg-gray-400">
                        {saving && <Spinner size="sm" className="mr-2 text-white" />}
                        {saving ? 'Menyimpan...' : 'Simpan Galeri'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AdminGalleryForm;
