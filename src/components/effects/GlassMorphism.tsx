/**
 * 毛玻璃效果组件
 *
 * 特性：
 * - 使用 backdrop-filter 实现毛玻璃背景
 * - 多层渐变背景产生深度感
 * - 光效扫过动画增加视觉层次
 * - 模糊过渡动画平滑切换
 */
'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ExpandOutlined } from '@ant-design/icons';

interface GlassMorphismProps {
  images: string[];
  currentIndex: number;
  onImageClick?: (index: number) => void;
}

export function GlassMorphism({ images, currentIndex, onImageClick }: GlassMorphismProps) {
  if (images.length === 0) return null;

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Background layers */}
      <div className="absolute inset-0 flex items-center justify-center z-1">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-2xl"
            style={{
              width: '860px',
              height: '620px',
              background: 'var(--color-secondary)',
              opacity: 0.3,
            }}
            animate={{
              x: Math.sin(i) * 50,
              y: Math.cos(i) * 30,
              scale: 0.9 + i * 0.05,
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              repeatType: 'reverse',
              delay: i * 0.2,
            }}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 50, backdropFilter: 'blur(20px)' }}
          animate={{ opacity: 1, y: 0, backdropFilter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -50, backdropFilter: 'blur(20px)' }}
          transition={{ duration: 0.5 }}
          className="relative z-10 rounded-2xl overflow-hidden cursor-pointer"
          style={{
            width: '840px',
            height: '600px',
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            border: '1px solid var(--color-accent)',
          }}
          onClick={() => onImageClick?.(currentIndex)}
        >
          <img
            src={images[currentIndex]}
            alt=""
            className="w-full h-full object-cover"
          />

          {/* Light effect - 水平方向 */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent"
            animate={{
              x: ['-100%', '100%'],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatDelay: 1,
            }}
          />

          {/* Light effect - 垂直方向 */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-tl from-transparent via-white/15 to-transparent"
            animate={{
              y: ['-100%', '100%'],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              repeatDelay: 0.5,
            }}
          />

          {/* Click hint */}
          <div
            className="absolute bottom-2 right-2 opacity-0 hover:opacity-100 transition-opacity"
            style={{ color: 'var(--color-accent)' }}
          >
            <ExpandOutlined /> 点击预览
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
