'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button, Typography } from 'antd';
import { PlusOutlined, PictureOutlined, CameraOutlined } from '@ant-design/icons';
import { AlbumGrid } from '@/components/home/AlbumGrid';
import { CreateAlbumModal } from '@/components/home/CreateAlbumModal';
import { storage } from '@/lib/storage';
import { Album } from '@/types';
import { motion } from 'framer-motion';
import { getRoutePrefix } from '@/lib/route';

const { Title, Text } = Typography;

export default function HomePage() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editAlbum, setEditAlbum] = useState<Album | undefined>(undefined);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadAlbums = useCallback(() => {
    const data = storage.getAlbums();
    setAlbums(data.sort((a, b) => b.updatedAt - a.updatedAt));
  }, []);

  useEffect(() => {
    loadAlbums();
    setTimeout(() => setIsLoaded(true), 100);
  }, [loadAlbums]);

  const handleCreate = () => {
    setEditAlbum(undefined);
    setModalOpen(true);
  };

  const handleEdit = (album: Album) => {
    setEditAlbum(album);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditAlbum(undefined);
  };

  const handleModalSuccess = () => {
    loadAlbums();
    setModalOpen(false);
    setEditAlbum(undefined);
  };

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      data-theme="tech"
      style={{
        opacity: isLoaded ? 1 : 0,
        transition: 'opacity 0.5s ease-out',
        backgroundColor: 'var(--color-primary)',
      }}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-1/2 -right-1/4 w-[800px] h-[800px] rounded-full opacity-5"
          style={{ background: 'var(--color-accent)' }}
        />
        <div
          className="absolute -bottom-1/2 -left-1/4 w-[600px] h-[600px] rounded-full opacity-5"
          style={{ background: 'var(--color-accent)' }}
        />
      </div>

      {/* Header */}
      <header className="relative p-6 backdrop-blur-sm sticky top-0 z-50" style={{ backgroundColor: 'var(--color-primary)' }}>
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4 group cursor-pointer">
            {/* Logo */}
            <motion.img
              src={`${getRoutePrefix()}/logo.webp`}
              alt="时光相册"
              className="h-12 w-auto rounded-lg"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
            />
            <div>
              <Title
                level={2}
                className="!mb-0 transition-transform duration-300 group-hover:scale-105"
                style={{
                  fontFamily: 'var(--font-heading)',
                  color: 'var(--color-accent)',
                }}
              >
                时光相册
              </Title>
              <Text
                className="text-sm"
                style={{ color: 'var(--color-accent)', opacity: 0.6 }}
              >
                让回忆更有仪式感
              </Text>
            </div>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={handleCreate}
            className="!cursor-pointer hover:!scale-105 transition-transform duration-200 shadow-lg"
            style={{
              backgroundColor: 'var(--color-accent)',
              borderColor: 'var(--color-accent)',
              borderRadius: '12px',
            }}
          >
            创建相册
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="relative max-w-7xl mx-auto px-6 pb-12">
        {albums.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="flex flex-col items-center justify-center min-h-[60vh]"
          >
            {/* Empty state with illustration */}
            <div className="relative mb-8">
              <motion.div
                animate={{
                  y: [0, -10, 0],
                  rotate: [0, 2, -2, 0]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
                className="w-32 h-32 rounded-3xl flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--color-secondary)',
                  boxShadow: '0 20px 40px -12px rgba(0,0,0,0.3)',
                }}
              >
                <CameraOutlined className="text-5xl" style={{ color: 'var(--color-accent)', opacity: 0.6 }} />
              </motion.div>
              {/* Floating elements */}
              <motion.div
                animate={{
                  x: [0, 10, 0],
                  y: [0, -5, 0]
                }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -top-4 -right-4 w-8 h-8 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-accent)', opacity: 0.3 }}
              >
                <PictureOutlined style={{ color: 'var(--color-primary)' }} />
              </motion.div>
              <motion.div
                animate={{
                  x: [0, -8, 0],
                  y: [0, 8, 0]
                }}
                transition={{ duration: 3.5, repeat: Infinity, delay: 0.5 }}
                className="absolute -bottom-3 -left-3 w-6 h-6 rounded-full"
                style={{ backgroundColor: 'var(--color-accent)', opacity: 0.5 }}
              />
            </div>

            {/* Text content */}
            <Title
              level={2}
              className="!mb-2 text-center"
              style={{ color: 'var(--color-accent)' }}
            >
              记录每一刻美好
            </Title>
            <Text
              className="text-center mb-8 block max-w-md"
              style={{ color: 'var(--color-accent)', opacity: 0.6 }}
            >
              创建你的第一个相册，开始收藏生活中的珍贵瞬间
            </Text>

            {/* CTA Button */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                type="primary"
                size="large"
                icon={<PlusOutlined />}
                onClick={handleCreate}
                className="!cursor-pointer h-14 px-8 shadow-xl"
                style={{
                  backgroundColor: 'var(--color-accent)',
                  borderColor: 'var(--color-accent)',
                  borderRadius: '16px',
                  fontSize: '16px',
                }}
              >
                创建第一个相册
              </Button>
            </motion.div>

            {/* Tips */}
            <div className="mt-12 flex gap-8 text-center">
              <div>
                <div className="text-2xl font-semibold" style={{ color: 'var(--color-accent)' }}>∞</div>
                <div className="text-sm" style={{ color: 'var(--color-accent)', opacity: 0.5 }}>无限照片</div>
              </div>
              <div>
                <div className="text-2xl font-semibold" style={{ color: 'var(--color-accent)' }}>🖼️</div>
                <div className="text-sm" style={{ color: 'var(--color-accent)', opacity: 0.5 }}>瀑布流展示</div>
              </div>
              <div>
                <div className="text-2xl font-semibold" style={{ color: 'var(--color-accent)' }}>✨</div>
                <div className="text-sm" style={{ color: 'var(--color-accent)', opacity: 0.5 }}>多种特效</div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            <AlbumGrid
              albums={albums}
              onRefresh={loadAlbums}
              onEdit={handleEdit}
            />
          </motion.div>
        )}
      </main>

      {/* Modal */}
      <CreateAlbumModal
        open={modalOpen}
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
        editAlbum={editAlbum}
      />
    </div>
  );
}
