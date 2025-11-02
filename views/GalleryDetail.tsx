
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { Gallery, Photo } from '../types';
import PublicHeader from '../components/PublicHeader';
import Footer from '../components/Footer';
import Lightbox from '../components/Lightbox';
import { getTransformedImageUrl } from '../utils/image';

const PhotoSkeleton: React.FC = () => (
    <div className="w-full h-64 bg-gray-300 rounded-lg animate-pulse"></div>
);

const GalleryDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [gallery, setGallery] = useState<Gallery | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchGalleryDetails = async () => {
      if (!slug) return;
      setLoading(true);
      setError(null);

      const { data: galleryData, error: galleryError } = await supabase
        .from('galleries')
        .select('*')
        .eq('slug', slug)
        .single();
      
      if (galleryError || !galleryData || !galleryData.is_published) {
        setError(galleryError?.message || 'Galeri tidak ditemukan atau belum dipublikasikan.');
        setLoading(false);
        return;
      }

      setGallery(galleryData as Gallery);

      const { data: photosData, error: photosError } = await supabase
        .from('photos')
        .select('*')
        .eq('gallery_id', galleryData.id)
        .order('order_index', { ascending: true });

      if (photosError) {
        setError(photosError.message);
      } else {
        setPhotos(photosData as Photo[]);
      }

      setLoading(false);
    };

    fetchGalleryDetails();
  }, [slug]);

  const openLightbox = (index: number) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
  };
  
  const closeLightbox = () => setLightboxOpen(false);

  const goToNext = useCallback(() => {
    if (photos.length === 0) return;
    setCurrentIndex((prevIndex) => (prevIndex + 1) % photos.length);
  }, [photos.length]);

  const goToPrev = useCallback(() => {
    if (photos.length === 0) return;
    setCurrentIndex((prevIndex) => (prevIndex - 1 + photos.length) % photos.length);
  }, [photos.length]);
  
  const renderContent = () => {
      if (loading) {
          return (
              <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
                  {Array.from({ length: 12 }).map((_, i) => <PhotoSkeleton key={i} />)}
              </div>
          );
      }
      
      if (error) {
        return (
            <div className="flex-grow flex flex-col justify-center items-center text-center p-8">
                <h2 className="text-2xl font-bold text-red-600 mb-4">{error}</h2>
                <Link to="/" className="px-6 py-2 bg-brand-blue text-white rounded-md hover:bg-blue-700 transition">Kembali ke Beranda</Link>
            </div>
        )
      }

      if (!gallery) {
        return (
             <div className="flex-grow flex flex-col justify-center items-center text-center p-8">
                <h2 className="text-2xl font-bold text-red-600 mb-4">Galeri tidak ditemukan</h2>
                <Link to="/" className="px-6 py-2 bg-brand-blue text-white rounded-md hover:bg-blue-700 transition">Kembali ke Beranda</Link>
            </div>
        )
      }
      
       return photos.length > 0 ? (
           <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {photos.map((photo, index) => {
                const optimizedPhotoUrl = getTransformedImageUrl(photo.image_url, { width: 500, quality: 75 });
                return (
                    <div key={photo.id} onClick={() => openLightbox(index)} className="cursor-pointer overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 break-inside-avoid">
                        <img
                        src={optimizedPhotoUrl}
                        alt={photo.caption || `Foto ${index + 1}`}
                        loading="lazy"
                        className="w-full h-auto object-cover transform hover:scale-105 transition-transform duration-300"
                        />
                    </div>
                );
            })}
          </div>
        ) : (
            <p className="text-center text-gray-500 text-lg">Belum ada foto di galeri ini.</p>
        );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-grow container mx-auto p-4 sm:p-6 lg:p-8">
        {!loading && gallery && (
            <div className="mb-8 text-center">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-blue">{gallery.title}</h1>
            {gallery.event_date && (
                <p className="text-md text-gray-500 mt-2">{new Date(gallery.event_date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            )}
            {gallery.description && <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">{gallery.description}</p>}
            </div>
        )}

        {renderContent()}

        {lightboxOpen && (
            <Lightbox 
                isOpen={lightboxOpen}
                onClose={closeLightbox}
                photos={photos}
                currentIndex={currentIndex}
                onNext={goToNext}
                onPrev={goToPrev}
            />
        )}
      </main>
      <Footer />
    </div>
  );
};

export default GalleryDetail;
