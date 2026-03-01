/**
 * 星空隧道效果组件
 * 
 * 特性：
 * - 3D 透视效果模拟穿越星空隧道
 * - 旋转动画产生空间穿梭感
 * - 缩放和旋转结合的过渡效果
 * - 科幻风格的视觉体验
 */
'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface StarTunnelProps {
  images: string[];
  currentIndex: number;
  onImageClick?: (index: number) => void;
}

export function StarTunnel({ images, currentIndex, onImageClick }: StarTunnelProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Add star tunnel CSS animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes tunnel {
        0% {
          transform: translateZ(-2000px) rotateX(0deg);
          opacity: 0;
        }
        50% {
          opacity: 1;
        }
        100% {
          transform: translateZ(0px) rotateX(360deg);
          opacity: 1;
        }
      }
      .tunnel-effect {
        animation: tunnel 1.5s ease-out forwards;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, [currentIndex]);

  if (images.length === 0) return null;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center perspective-1000"
    >
      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, scale: 0.5, rotateX: -90 }}
        animate={{ opacity: 1, scale: 1, rotateX: 0 }}
        exit={{ opacity: 0, scale: 2, rotateX: 90 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="tunnel-effect"
        style={{
          transformStyle: 'preserve-3d',
        }}
      >
        <img
          src={images[currentIndex]}
          alt=""
          className="object-contain rounded-lg cursor-pointer"
          style={{
            width: '960px',
            height: '720px',
          }}
          onClick={() => onImageClick?.(currentIndex)}
        />
      </motion.div>
    </div>
  );
}
