import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, ImageIcon } from 'lucide-react';
import type { OfferingItem, PortfolioItem } from '../types/ces';

interface OfferingGalleryProps {
  offering: OfferingItem;
  vendorName?: string;
}

/**
 * OfferingGallery — displays all images for a single offering.
 * Shows a preview strip when collapsed and a full lightbox when expanded.
 * Co-created with Zariah Morphoenix for the Heartlight Collective.
 */
export function OfferingGallery({ offering, vendorName }: OfferingGalleryProps) {
  const [expanded, setExpanded] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Gather all images from offering.images and offering.gallery
  const galleryImages: PortfolioItem[] = [
    ...(offering.gallery?.filter((p) => p.type === 'image') ?? []),
  ];

  // Also include offering.images (string URLs) as synthetic portfolio items
  const urlImages: PortfolioItem[] =
    offering.images?.map((url, idx) => ({
      id: `img_${idx}`,
      type: 'image' as const,
      url,
      caption: '',
    })) ?? [];

  const allImages = galleryImages.length > 0 ? galleryImages : urlImages;

  if (allImages.length === 0) {
    return null;
  }

  // Single image: show it inline without gallery toggle
  if (allImages.length === 1) {
    return (
      <div className="mt-3">
        <img
          src={allImages[0].url}
          alt={allImages[0].caption || offering.title}
          className="w-full max-h-48 rounded-xl object-cover border border-lavender/10"
        />
        {allImages[0].caption && (
          <p className="text-xs text-lavender/65 mt-1.5">{allImages[0].caption}</p>
        )}
      </div>
    );
  }

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setExpanded(true);
  };

  const nextImage = () => {
    setLightboxIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    setLightboxIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  return (
    <>
      {/* Preview strip */}
      <div className="mt-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {allImages.slice(0, 6).map((img, idx) => (
            <button
              key={img.id}
              onClick={() => openLightbox(idx)}
              className="shrink-0 group relative"
              type="button"
            >
              <img
                src={img.url}
                alt={img.caption || `${offering.title} photo ${idx + 1}`}
                className="w-16 h-16 rounded-lg object-cover border border-lavender/10 group-hover:border-gold-400/30 transition-all"
              />
            </button>
          ))}
        </div>
        <button
          onClick={() => openLightbox(0)}
          type="button"
          className="mt-2 inline-flex items-center gap-1.5 text-xs text-gold-300 hover:text-gold-200 transition-colors"
        >
          View Gallery <ImageIcon className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExpanded(false)}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full"
            >
              {/* Close */}
              <button
                onClick={() => setExpanded(false)}
                className="absolute -top-10 right-0 text-lavender/60 hover:text-cream transition-colors"
                type="button"
              >
                <X className="w-6 h-6" />
              </button>

              {/* Image */}
              <div className="rounded-2xl overflow-hidden border border-gold-400/20 bg-void-900/95">
                <img
                  src={allImages[lightboxIndex].url}
                  alt={allImages[lightboxIndex].caption || `${offering.title} photo ${lightboxIndex + 1}`}
                  className="w-full max-h-[70vh] object-contain"
                />
                {allImages[lightboxIndex].caption && (
                  <p className="px-4 py-3 text-sm text-lavender/80 text-center">
                    {allImages[lightboxIndex].caption}
                  </p>
                )}
              </div>

              {/* Navigation */}
              {allImages.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    type="button"
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-void-900/80 border border-lavender/20 text-cream hover:border-gold-400/40 transition-all flex items-center justify-center"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextImage}
                    type="button"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-void-900/80 border border-lavender/20 text-cream hover:border-gold-400/40 transition-all flex items-center justify-center"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  {/* Counter */}
                  <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs text-lavender/65">
                    {lightboxIndex + 1} of {allImages.length}
                    {vendorName && <span className="ml-2">· {vendorName}</span>}
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
