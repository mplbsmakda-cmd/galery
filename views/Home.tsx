
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { Gallery } from '../types';
import PublicHeader from '../components/PublicHeader';
import Footer from '../components/Footer';
import { Search, GalleryIcon } from '../components/icons';
import { getTransformedImageUrl } from '../utils/image';

const GalleryCardSkeleton: React.FC = () => (
    <div className="bg-white rounded-lg shadow-lg animate-pulse">
        <div className="w-full h-40 bg-gray-300 rounded-t-lg"></div>
        <div className="p-4">
            <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
        </div>
    </div>
);

const GalleryCard: React.FC<{ gallery: Gallery }> = ({ gallery }) => {
  const optimizedCoverUrl = getTransformedImageUrl(gallery.cover_image_url || 'https://picsum.photos/400/300', { width: 400, height: 300, resize: 'cover', quality: 80 });

  return (
    <Link to={`/gallery/${gallery.slug}`} className="group block overflow-hidden rounded-lg shadow-lg hover:shadow-2xl transition-shadow duration-300 bg-white">
      <div className="relative overflow-hidden aspect-w-4 aspect-h-3">
        <img
          src={optimizedCoverUrl}
          alt={gallery.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-800 group-hover:text-brand-blue transition-colors">{gallery.title}</h3>
        {gallery.event_date && (
            <p className="text-sm text-gray-500 mt-1">{new Date(gallery.event_date).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        )}
      </div>
    </Link>
  );
};

const Home: React.FC = () => {
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState('all');

  useEffect(() => {
    const fetchGalleries = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('galleries')
        .select('*')
        .eq('is_published', true)
        .order('event_date', { ascending: false });

      if (error) {
        setError(error.message);
        console.error('Error fetching galleries:', error);
      } else {
        setGalleries(data as Gallery[]);
      }
      setLoading(false);
    };

    fetchGalleries();
  }, []);

  const years = useMemo(() => {
    const yearSet = new Set(galleries.map(g => g.event_date ? new Date(g.event_date).getFullYear().toString() : ''));
    return ['all', ...Array.from(yearSet).filter(Boolean).sort((a: string, b: string) => b.localeCompare(a))];
  }, [galleries]);

  const filteredGalleries = useMemo(() => {
    return galleries.filter(gallery => {
      const matchesSearch = gallery.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesYear = selectedYear === 'all' || (gallery.event_date && new Date(gallery.event_date).getFullYear().toString() === selectedYear);
      return matchesSearch && matchesYear;
    });
  }, [galleries, searchTerm, selectedYear]);

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-grow container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-blue tracking-tight">Galeri Acara Sekolah</h1>
            <p className="mt-2 text-lg text-gray-600">Momen dan kenangan berharga dari kegiatan di SMK LPPMRI 2 Kedungreja.</p>
        </div>
        
        <div className="mb-8 flex flex-col md:flex-row gap-4 items-center justify-between sticky top-[65px] bg-gray-50/95 p-4 z-30 backdrop-blur-sm rounded-lg shadow-sm">
            <div className="relative w-full md:w-1/2">
                <input
                    type="text"
                    placeholder="Cari acara..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-brand-blue focus:border-transparent transition"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400"/>
            </div>
            <div className="w-full md:w-auto">
                <select 
                    value={selectedYear} 
                    onChange={e => setSelectedYear(e.target.value)}
                    className="w-full md-w-48 px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-brand-blue focus:border-transparent transition appearance-none bg-white pr-8"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}

                >
                    {years.map(year => (
                        <option key={year} value={year}>{year === 'all' ? 'Semua Tahun' : year}</option>
                    ))}
                </select>
            </div>
        </div>

        {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => <GalleryCardSkeleton key={i} />)}
            </div>
        ) : error ? (
          <p className="text-center text-red-500">{error}</p>
        ) : filteredGalleries.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredGalleries.map((gallery) => (
              <GalleryCard key={gallery.id} gallery={gallery} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <GalleryIcon className="mx-auto h-16 w-16 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-800">Galeri Tidak Ditemukan</h3>
            <p className="mt-1 text-sm text-gray-500">Coba ubah kata kunci pencarian atau filter tahun Anda.</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Home;
