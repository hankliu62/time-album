/**
 * 时间隧道效果组件
 * 
 * 特性：
 * - 同心圆环模拟隧道透视感
 * - 图片从模糊到清晰的时间倒流效果
 * - 缩放过渡动画模拟穿越隧道
 * - 脉冲动画增强纵深感
 */
'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TimeTunnelProps {
  images: string[];
  currentIndex: number;
  onImageClick?: (index: number) => void;
}

export function TimeTunnel({ images, currentIndex, onImageClick }: TimeTunnelProps) {
  const [blur, setBlur] = useState(20);

  useEffect(() => {
    setBlur(20);
    const timer = setTimeout(() => setBlur(0), 100);
    return () => clearTimeout(timer);
  }, [currentIndex]);

  if (images.length === 0) return null;

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Tunnel rings */}
      <div className="absolute inset-0 flex items-center justify-center">
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full border border-[var(--color-accent)] opacity-20"
            style={{
              width: `${(i + 1) * 80}px`,
              height: `${(i + 1) * 80}px`,
              animation: `pulse ${2 + i * 0.2}s ease-in-out infinite`,
              animationDelay: `${i * 0.1}s`,
            }}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.img
          key={currentIndex}
          src={images[currentIndex]}
          alt=""
          initial={{ opacity: 0, scale: 3, filter: 'blur(20px)' }}
          animate={{ opacity: 1, scale: 1, filter: `blur(${blur}px)` }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ duration: 0.8 }}
          className="object-contain relative z-10 rounded cursor-pointer"
          style={{
            width: '840px',
            height: '600px',
          }}
          onClick={() => onImageClick?.(currentIndex)}
        />
      </AnimatePresence>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.2; }
          50% { transform: scale(1.1); opacity: 0.1; }
        }
      `}</style>
    </div>
  );
}
