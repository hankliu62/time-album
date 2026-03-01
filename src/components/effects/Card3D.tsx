/**
 * 3D 卡片效果组件
 *
 * 特性：
 * - 3D 翻转动画展示图片
 * - 单击翻转卡片显示背面信息
 * - 双击预览原图
 * - 多层叠加产生卡片堆叠效果
 */
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Card3DProps {
  images: string[];
  currentIndex: number;
  onImageClick?: (index: number) => void;
}

export function Card3D({ images, currentIndex, onImageClick }: Card3DProps) {
  const [flipped, setFlipped] = useState(false);

  if (images.length === 0) return null;

  const handleClick = () => {
    if (flipped) {
      setFlipped(false);
    } else {
      // Double click to preview
      onImageClick?.(currentIndex);
    }
  };

  const handleDoubleClick = () => {
    onImageClick?.(currentIndex);
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center perspective-1000">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          className="relative cursor-pointer"
          style={{
            transformStyle: 'preserve-3d',
            width: '720px',
            height: '540px',
          }}
          initial={{ rotateY: -90, opacity: 0 }}
          animate={{ rotateY: 0, opacity: 1 }}
          exit={{ rotateY: 90, opacity: 0 }}
          transition={{ duration: 0.6 }}
          onClick={handleClick}
          onDoubleClick={handleDoubleClick}
        >
          {/* Front */}
          <div
            className="absolute inset-0 backface-hidden rounded-lg overflow-hidden"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <img
              src={images[currentIndex]}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>

          {/* Back (description or second image) */}
          <div
            className="absolute inset-0 backface-hidden rounded-lg flex items-center justify-center"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              backgroundColor: 'var(--color-secondary)',
            }}
          >
            <div className="text-center p-8">
              <h3 className="text-2xl font-serif mb-4" style={{ color: 'var(--color-accent)' }}>
                第 {currentIndex + 1} 张
              </h3>
              <p className="opacity-70">单击翻转 / 双击预览</p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Stacked cards effect */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-lg border-2 border-[var(--color-accent)] opacity-20"
            style={{
              width: '760px',
              height: '560px',
              transform: `translateX(${(i - 1) * 20}px) translateY(${(i - 1) * 20}px) translateZ(${-50 * (i + 1)}px)`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
