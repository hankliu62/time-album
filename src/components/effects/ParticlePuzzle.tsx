/**
 * 粒子拼图效果组件
 * 
 * 特性：
 * - 图片切换时产生粒子爆炸效果
 * - 1500个粒子模拟拼图散开效果
 * - 粒子逐渐消失后显示新图片
 * - 视觉冲击力强的转场动画
 */
'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ParticlePuzzleProps {
  images: string[];
  currentIndex: number;
  onImageClick?: (index: number) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export function ParticlePuzzle({ images, currentIndex, onImageClick }: ParticlePuzzleProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showParticles, setShowParticles] = useState(false);
  const [showImage, setShowImage] = useState(true);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (images.length === 0) return;

    // Cleanup previous animation
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    // Reset states
    setShowParticles(false);
    setShowImage(true);

    // Trigger animation after a small delay
    const timeoutId = setTimeout(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Set canvas size
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      // Get accent color from CSS variable
      const style = getComputedStyle(document.documentElement);
      const accentColor = style.getPropertyValue('--color-accent').trim() || '#06b6d4';
      const r = parseInt(accentColor.slice(1, 3), 16);
      const g = parseInt(accentColor.slice(3, 5), 16);
      const b = parseInt(accentColor.slice(5, 7), 16);

      // Generate particles
      const particleCount = 1500;
      const particles: Particle[] = [];
      
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 15,
          vy: (Math.random() - 0.5) * 15,
          size: Math.random() * 3 + 1,
          alpha: Math.random(),
        });
      }

      // Start particle animation
      setShowParticles(true);
      setShowImage(false);

      let frame = 0;
      const animate = () => {
        if (!ctx || !canvas) return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.95;
          p.vy *= 0.95;
          p.alpha *= 0.97;

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha})`;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        });

        if (frame < 45) {
          frame++;
          animationRef.current = requestAnimationFrame(animate);
        } else {
          // Show image after particles
          setShowImage(true);
          setShowParticles(false);
        }
      };

      animate();
    }, 100);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      clearTimeout(timeoutId);
    };
  }, [currentIndex, images]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (images.length === 0) return null;

  return (
    <div 
      className="relative w-full h-full flex items-center justify-center overflow-hidden" 
      style={{ backgroundColor: 'var(--color-primary)' }}
    >
      {/* Particle canvas */}
      {showParticles && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
        />
      )}
      
      {/* Main image */}
      <AnimatePresence mode="wait">
        {showImage && (
          <motion.img
            key={currentIndex}
            src={images[currentIndex]}
            alt=""
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-[85vw] max-h-[75vh] object-contain rounded-lg z-10 cursor-pointer"
            style={{
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)',
            }}
            onClick={() => onImageClick?.(currentIndex)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
