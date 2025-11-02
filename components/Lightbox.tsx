
import React, { Fragment, useEffect, useCallback } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Photo } from '../types';
import { ChevronLeft, ChevronRight, X } from './icons';
import { getTransformedImageUrl } from '../utils/image';

interface LightboxProps {
  isOpen: boolean;
  onClose: () => void;
  photos: Photo[];
  currentIndex: number;
  onNext: () => void;
  onPrev: () => void;
}

const Lightbox: React.FC<LightboxProps> = ({ isOpen, onClose, photos, currentIndex, onNext, onPrev }) => {
  const photo = photos[currentIndex];

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') onNext();
    if (e.key === 'ArrowLeft') onPrev();
    if (e.key === 'Escape') onClose();
  }, [onNext, onPrev, onClose]);

  useEffect(() => {
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);


  if (!photo) return null;

  const fullSizeImageUrl = getTransformedImageUrl(photo.image_url, { width: 1920, quality: 90 });

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-80" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-5xl transform transition-all">
                 <div className="absolute top-2 left-4 text-white text-sm bg-black/30 px-2 py-1 rounded-md">
                    {currentIndex + 1} / {photos.length}
                 </div>
                <div className="relative">
                  <img
                    src={fullSizeImageUrl}
                    alt={photo.caption || 'Gallery image'}
                    className="w-full h-auto max-h-[90vh] object-contain rounded-lg shadow-2xl"
                  />
                   {photo.caption && (
                      <Dialog.Title as="p" className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 text-white text-sm p-3 text-center rounded-b-lg">
                        {photo.caption}
                      </Dialog.Title>
                    )}
                </div>
                
                <button
                  type="button"
                  className="absolute -top-2 -right-2 md:-top-4 md:-right-4 z-10 flex items-center justify-center w-10 h-10 bg-white/20 hover:bg-white/40 text-white rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 transition"
                  onClick={onClose}
                  aria-label="Close"
                >
                  <X className="h-6 w-6" />
                </button>

                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="absolute top-1/2 -left-4 md:-left-16 transform -translate-y-1/2 flex items-center justify-center w-12 h-12 bg-white/20 hover:bg-white/40 text-white rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 transition"
                      onClick={onPrev}
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-8 w-8" />
                    </button>
                    <button
                      type="button"
                      className="absolute top-1/2 -right-4 md:-right-16 transform -translate-y-1/2 flex items-center justify-center w-12 h-12 bg-white/20 hover:bg-white/40 text-white rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 transition"
                      onClick={onNext}
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-8 w-8" />
                    </button>
                  </>
                )}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default Lightbox;
