/**
 * 瀑布流画廊效果组件
 * 
 * 特性：
 * - 瀑布流布局展示所有图片
 * - 响应式列数自动调整
 * - 图片懒加载优化性能
 * - 加载骨架屏提升用户体验
 * - 适合展示大量图片的场景
 */
'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface MasonryGalleryProps {
  images: string[];
  currentIndex: number;
  onImageClick?: (index: number) => void;
}

// 懒加载图片组件
function LazyImage({
  src,
  alt,
  onClick,
}: {
  src: string;
  alt: string;
  onClick?: () => void;
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: '100px',
        threshold: 0.1,
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={imgRef}
      className="relative overflow-hidden rounded-lg cursor-pointer mb-4"
      onClick={onClick}
    >
      {/* Loading skeleton */}
      <AnimatePresence>
        {!isLoaded && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center min-h-[200px]"
            style={{
              backgroundColor: 'var(--color-secondary)',
              zIndex: 1,
            }}
          >
            <div className="flex flex-col items-center gap-2">
              <div
                className="w-8 h-8 border-2 rounded-full animate-spin"
                style={{
                  borderColor: 'var(--color-accent)',
                  borderTopColor: 'transparent',
                }}
              />
              <span
                className="text-xs opacity-60"
                style={{ color: 'var(--color-accent)' }}
              >
                加载中...
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image */}
      {isInView && (
        <motion.img
          src={src}
          alt={alt}
          initial={{ opacity: 0 }}
          animate={{ opacity: isLoaded ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="w-full h-auto block"
          style={{
            opacity: isLoaded ? 1 : 0,
            minHeight: '200px',
          }}
          onLoad={() => setIsLoaded(true)}
          loading="lazy"
        />
      )}

      {/* Hover overlay */}
      <div
        className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-200 flex items-center justify-center pointer-events-none"
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
        }}
      >
        <span className="text-white text-sm pointer-events-auto">点击预览</span>
      </div>
    </div>
  );
}

// Custom Masonry component
function CustomMasonry({
  images,
  columns,
  onImageClick,
}: {
  images: string[];
  columns: number;
  onImageClick?: (index: number) => void;
}) {
  // Distribute images into columns
  const columnImages = useMemo(() => {
    const cols: string[][] = Array.from({ length: columns }, () => []);
    images.forEach((src, index) => {
      cols[index % columns].push(src);
    });
    return cols;
  }, [images, columns]);

  return (
    <div
      className="flex gap-4 w-full"
      style={{
        columns: columns,
        columnGap: '16px',
      }}
    >
      {columnImages.map((colImages, colIndex) => (
        <div
          key={colIndex}
          className="flex flex-col"
          style={{
            breakInside: 'avoid',
          }}
        >
          {colImages.map((src, imgIndex) => {
            const globalIndex = colIndex + imgIndex * columns;
            return (
              <LazyImage
                key={globalIndex}
                src={src}
                alt={`Photo ${globalIndex + 1}`}
                onClick={() => onImageClick?.(globalIndex)}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function MasonryGallery({ images, onImageClick }: MasonryGalleryProps) {
  const [columns, setColumns] = useState(3);
  const containerRef = useRef<HTMLDivElement>(null);

  // Responsive columns
  useEffect(() => {
    const updateColumns = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setColumns(2);
      } else if (width < 1024) {
        setColumns(3);
      } else if (width < 1280) {
        setColumns(4);
      } else {
        setColumns(5);
      }
    };

    updateColumns();
    window.addEventListener('resize', updateColumns);
    return () => window.removeEventListener('resize', updateColumns);
  }, []);

  if (images.length === 0) return null;

  console.log('MasonryGallery rendering:', { imagesCount: images.length, columns });

  return (
    <div
      ref={containerRef}
      className="w-full h-full overflow-auto p-4"
      style={{
        backgroundColor: 'var(--color-primary)',
      }}
    >
      <CustomMasonry
        images={images}
        columns={columns}
        onImageClick={onImageClick}
      />
    </div>
  );
}
