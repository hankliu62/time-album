/**
 * 无限画布效果组件
 * 
 * 特性：
 * - 粒子背景动画增加氛围感
 * - 粒子连线效果产生星空效果
 * - 支持滚轮缩放图片
 * - 支持拖拽移动图片位置
 * - 适用于大图浏览场景
 */
'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface InfiniteCanvasProps {
  images: string[];
  currentIndex: number;
  onImageClick?: (index: number) => void;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
}

export function InfiniteCanvas({ images, currentIndex, onImageClick }: InfiniteCanvasProps) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [imgError, setImgError] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);

  // Initialize particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Create particles
    const particles: Particle[] = [];
    const particleCount = 80;
    
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 0.5,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        opacity: Math.random() * 0.5 + 0.2,
      });
    }
    particlesRef.current = particles;

    // Animation loop
    let frame = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw gradient background
      const gradient = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, canvas.width
      );
      const accentColor = getComputedStyle(document.documentElement)
        .getPropertyValue('--color-accent').trim() || '#06b6d4';
      const r = parseInt(accentColor.slice(1, 3), 16);
      const g = parseInt(accentColor.slice(3, 5), 16);
      const b = parseInt(accentColor.slice(5, 7), 16);
      
      gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.15)`);
      gradient.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, 0.05)`);
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw and update particles
      particlesRef.current.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;

        // Wrap around
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Draw particle with glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.opacity})`;
        ctx.fill();

        // Glow effect
        const glowGradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4);
        glowGradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${p.opacity * 0.3})`);
        glowGradient.addColorStop(1, 'transparent');
        ctx.fillStyle = glowGradient;
        ctx.fillRect(p.x - p.size * 4, p.y - p.size * 4, p.size * 8, p.size * 8);
      });

      // Draw connecting lines
      particlesRef.current.forEach((p1, i) => {
        particlesRef.current.slice(i + 1).forEach((p2) => {
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.1 * (1 - dist / 150)})`;
            ctx.stroke();
          }
        });
      });

      frame++;
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  // Reset when image changes
  useEffect(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
    setImgError(false);
  }, [currentIndex]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setScale((s) => Math.min(Math.max(s * delta, 0.3), 4));
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDragging(true);
    setStartPos({ x: e.clientX - position.x, y: e.clientY - position.y });
  }, [position]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    e.stopPropagation();
    setPosition({
      x: e.clientX - startPos.x,
      y: e.clientY - startPos.y,
    });
  }, [isDragging, startPos]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  if (images.length === 0) return null;

  const currentImage = images[currentIndex];

  return (
    <div
      className="w-full h-full relative overflow-hidden"
      onWheel={handleWheel}
      style={{ 
        backgroundColor: 'var(--color-primary)',
      }}
    >
      {/* Animated particle canvas background */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full -z-10"
      />

      {/* Image wrapper */}
      <div 
        className="w-full h-full flex items-center justify-center select-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ 
          cursor: isDragging ? 'grabbing' : 'grab',
          touchAction: 'none',
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ 
            opacity: 1, 
            scale: 1,
            x: position.x,
            y: position.y,
          }}
          transition={{ 
            opacity: { duration: 0.4 },
            scale: { duration: 0.4 },
            x: isDragging ? { duration: 0 } : { duration: 0.15, ease: 'easeOut' },
            y: isDragging ? { duration: 0 } : { duration: 0.15, ease: 'easeOut' },
          }}
          style={{ scale }}
        >
          {currentImage && !imgError && (
            <img
              key={currentIndex}
              src={currentImage}
              alt={`Photo ${currentIndex + 1}`}
              className="max-w-[80vw] max-h-[70vh] object-contain rounded-lg cursor-pointer"
              style={{
                display: 'block',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)',
              }}
              onError={() => setImgError(true)}
              onClick={() => onImageClick?.(currentIndex)}
              draggable={false}
            />
          )}
          
          {imgError && (
            <div className="text-red-500 p-8">
              图片加载失败
            </div>
          )}
        </motion.div>
      </div>

      {/* Hint */}
      <div 
        className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-sm z-50 backdrop-blur-md"
        style={{
          backgroundColor: 'rgba(39, 39, 42, 0.8)',
          color: 'var(--color-accent)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        滚轮缩放 · 拖拽移动 · {Math.round(scale * 100)}%
      </div>
    </div>
  );
}
