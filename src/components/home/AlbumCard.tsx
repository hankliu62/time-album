'use client';

import { Card, Popconfirm } from 'antd';
import { DeleteOutlined, EditOutlined, PictureOutlined } from '@ant-design/icons';
import { Album } from '@/types';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

interface AlbumCardProps {
  album: Album;
  coverImage?: string;
  imageCount: number;
  onDelete: (id: string) => void;
  onEdit: (album: Album) => void;
}

export function AlbumCard({ album, coverImage, imageCount, onDelete, onEdit }: AlbumCardProps) {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/album/${album.id}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -8 }}
      className="cursor-pointer"
    >
      <Card
        hoverable
        className="album-card transition-all duration-300 !border-0"
        style={{ 
          backgroundColor: 'var(--color-secondary)',
          overflow: 'hidden',
        }}
        cover={
          <div
            className="h-48 bg-cover bg-center relative overflow-hidden group"
            style={{
              backgroundImage: coverImage ? `url(${coverImage})` : undefined,
              backgroundColor: coverImage ? 'transparent' : 'var(--color-secondary)',
            }}
          >
            {!coverImage && (
              <div className="absolute inset-0 flex items-center justify-center">
                <PictureOutlined 
                  className="text-4xl transition-transform duration-300 group-hover:scale-110" 
                  style={{ color: 'var(--color-accent)', opacity: 0.3 }}
                />
              </div>
            )}
            {/* Hover overlay */}
            <div 
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center"
              style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
            >
              <span 
                className="text-white text-sm font-medium px-4 py-2 rounded-full"
                style={{ backgroundColor: 'var(--color-accent)' }}
              >
                查看相册
              </span>
            </div>
          </div>
        }
        onClick={handleClick}
      >
        <Card.Meta
          title={
            <span 
              className="text-lg font-semibold transition-colors duration-200 hover:opacity-80"
              style={{ 
                fontFamily: 'var(--font-heading)',
                color: 'var(--color-accent)'
              }}
            >
              {album.name}
            </span>
          }
          description={
            <div className="flex justify-between items-center mt-2">
              <span 
                className="text-sm"
                style={{ 
                  color: 'var(--color-accent)',
                  opacity: 0.6
                }}
              >
                {imageCount} 张照片
              </span>
              <div className="flex gap-3">
                <EditOutlined
                  className="cursor-pointer transition-all duration-200 hover:scale-125"
                  style={{ color: 'var(--color-accent)' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(album);
                  }}
                />
                <Popconfirm
                  title="确定删除这个相册吗？"
                  onConfirm={(e) => {
                    e?.stopPropagation();
                    onDelete(album.id);
                  }}
                  onCancel={(e) => e?.stopPropagation()}
                >
                  <DeleteOutlined
                    className="cursor-pointer transition-all duration-200 hover:scale-125"
                    style={{ color: '#ef4444' }}
                    onClick={(e) => e.stopPropagation()}
                  />
                </Popconfirm>
              </div>
            </div>
          }
        />
      </Card>
    </motion.div>
  );
}
