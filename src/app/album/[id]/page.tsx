'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Space, Typography, Dropdown, App, Image } from 'antd';
import { Image as AntImage } from 'antd';
import {
  ArrowLeftOutlined,
  SwapOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { ImageUploader } from '@/components/album/ImageUploader';
import { DragUploader } from '@/components/album/DragUploader';
import { ImageDescription } from '@/components/album/ImageDescription';
import { ParticlePuzzle } from '@/components/effects/ParticlePuzzle';
import { StarTunnel } from '@/components/effects/StarTunnel';
import { TimeTunnel } from '@/components/effects/TimeTunnel';
import { Card3D } from '@/components/effects/Card3D';
import { GlassMorphism } from '@/components/effects/GlassMorphism';
import { InfiniteCanvas } from '@/components/effects/InfiniteCanvas';
import { MasonryGallery } from '@/components/effects/MasonryGallery';
import { CircularGallery } from '@/components/effects/CircularGallery';
import { storage } from '@/lib/storage';
import { Album, ImageItem, EffectType } from '@/types';

const { Title } = Typography;
const { PreviewGroup } = AntImage;

const effectComponents: Record<EffectType, React.ComponentType<{ images: string[]; currentIndex: number; onImageClick?: (index: number) => void }>> = {
  particle: ParticlePuzzle,
  starTunnel: StarTunnel,
  timeTunnel: TimeTunnel,
  card3d: Card3D,
  glass: GlassMorphism,
  infinite: InfiniteCanvas,
  masonry: MasonryGallery,
  circular: CircularGallery,
};

export default function AlbumPage() {
  const params = useParams();
  const router = useRouter();
  const { message } = App.useApp();
  const albumId = params.id as string;

  const [album, setAlbum] = useState<Album | null>(null);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [imageDataList, setImageDataList] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);

  const loadData = useCallback(async () => {
    const albumData = storage.getAlbum(albumId);
    if (!albumData) {
      message.error('相册不存在');
      router.push('/');
      return;
    }
    setAlbum(albumData);

    const imageList = await storage.getImages(albumId);
    setImages(imageList);

    // Load image data
    const dataList: string[] = [];
    for (const img of imageList) {
      const data = await storage.getImageData(img.id);
      if (data) dataList.push(data);
    }
    setImageDataList(dataList);
  }, [albumId, router]);

  // Reset currentIndex when images change
  useEffect(() => {
    if (imageDataList.length > 0 && currentIndex >= imageDataList.length) {
      setCurrentIndex(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageDataList.length]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'ArrowRight') {
        setCurrentIndex((i) => Math.min(images.length - 1, i + 1));
      } else if (e.key === 'Escape') {
        setPreviewOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [images.length]);

  // Handle image click for preview
  const handleImageClick = (index: number) => {
    setPreviewIndex(index);
    setPreviewOpen(true);
  };

  const handleDescriptionSave = async (description: string) => {
    if (!album || !images[currentIndex]) return;
    const currentImage = images[currentIndex];
    const fileData = await storage.getImageData(currentImage.id);
    if (!fileData) return;
    const updatedImage = { ...currentImage, description, fileData };
    await storage.saveImage(updatedImage);
    setImages((prev) =>
      prev.map((img, i) => (i === currentIndex ? updatedImage : img))
    );
  };

  const handleDeleteCurrent = async () => {
    if (!images[currentIndex]) return;
    await storage.deleteImage(images[currentIndex].id);
    message.success('图片已删除');
    loadData();
  };

  const handleStyleChange = (newStyle: Album['style']) => {
    if (!album) return;
    const updatedAlbum = {
      ...album,
      style: newStyle,
      effect: album.effect,
      updatedAt: Date.now(),
    };
    storage.saveAlbum(updatedAlbum);
    setAlbum(updatedAlbum);
  };

  const handleEffectChange = (newEffect: Album['effect']) => {
    if (!album) return;
    const updatedAlbum = {
      ...album,
      style: album.style,
      effect: newEffect,
      updatedAt: Date.now(),
    };
    storage.saveAlbum(updatedAlbum);
    setAlbum(updatedAlbum);
  };

  if (!album) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Title level={3}>加载中...</Title>
        </div>
      </div>
    );
  }

  if (imageDataList.length === 0) {
    return (
      <div
        className="h-screen flex flex-col overflow-hidden"
        data-theme={album?.style || 'tech'}
      >
        {/* Header */}
        <header
          className="p-4 border-b flex justify-between items-center !cursor-default"
          style={{
            borderColor: 'var(--color-secondary)',
            backgroundColor: 'var(--color-primary)',
          }}
        >
          <Space>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => router.push('/')}
              className="!cursor-pointer hover:!scale-105 transition-transform duration-200"
            />
            <Title
              level={4}
              className="!mb-0"
              style={{
                fontFamily: 'var(--font-heading)',
                color: 'var(--color-accent)'
              }}
            >
              {album?.name || '相册'}
            </Title>
          </Space>
        </header>

        <DragUploader albumId={albumId} onUploadComplete={loadData}>
          <main className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Title level={3}>相册为空</Title>
              <p className="mb-4 opacity-70">拖拽图片到此处或点击下方按钮上传</p>
              <ImageUploader albumId={albumId} onUploadComplete={loadData} />
            </div>
          </main>
        </DragUploader>
      </div>
    );
  }

  const EffectComponent = effectComponents[album.effect] || GlassMorphism;

  return (
    <div
      className="h-screen flex flex-col overflow-hidden"
      data-theme={album.style}
    >
      {/* Header */}
      <header
        className="p-4 border-b flex justify-between items-center !cursor-default"
        style={{
          borderColor: 'var(--color-secondary)',
          backgroundColor: 'var(--color-primary)',
        }}
      >
        <Space>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => router.push('/')}
            className="!cursor-pointer hover:!scale-105 transition-transform duration-200"
          />
          <Title
            level={4}
            className="!mb-0"
            style={{
              fontFamily: 'var(--font-heading)',
              color: 'var(--color-accent)'
            }}
          >
            {album.name}
          </Title>
        </Space>

        <Space>
          <Dropdown
            menu={{
              items: [
                { key: 'particle', label: '粒子拼图', onClick: () => handleEffectChange('particle') },
                { key: 'starTunnel', label: '星际穿越', onClick: () => handleEffectChange('starTunnel') },
                { key: 'timeTunnel', label: '时光隧道', onClick: () => handleEffectChange('timeTunnel') },
                { key: 'card3d', label: '3D卡片', onClick: () => handleEffectChange('card3d') },
                { key: 'glass', label: '玻璃拟态', onClick: () => handleEffectChange('glass') },
                { key: 'infinite', label: '无限画布', onClick: () => handleEffectChange('infinite') },
                { key: 'masonry', label: '瀑布流', onClick: () => handleEffectChange('masonry') },
                { key: 'circular', label: '环形画廊', onClick: () => handleEffectChange('circular') },
              ],
            }}
          >
            <Button
              className="!cursor-pointer hover:!scale-105 transition-transform duration-200"
              style={{
                backgroundColor: 'var(--color-secondary)',
                borderColor: 'var(--color-secondary)',
                color: 'var(--color-accent)',
              }}
            >
              切换效果
            </Button>
          </Dropdown>
          <Dropdown
            menu={{
              items: [
                { key: 'tech', label: '科技风', onClick: () => handleStyleChange('tech') },
                { key: 'cyberpunk', label: '赛博朋克', onClick: () => handleStyleChange('cyberpunk') },
                { key: 'nostalgic', label: '怀旧风', onClick: () => handleStyleChange('nostalgic') },
                { key: 'vintage', label: '复古风', onClick: () => handleStyleChange('vintage') },
                { key: 'minimalist', label: '简约风', onClick: () => handleStyleChange('minimalist') },
                { key: 'dreamy', label: '梦幻风', onClick: () => handleStyleChange('dreamy') },
                { key: 'dark', label: '暗黑风', onClick: () => handleStyleChange('dark') },
                { key: 'fresh', label: '清新风', onClick: () => handleStyleChange('fresh') },
              ],
            }}
          >
            <Button
              icon={<SwapOutlined />}
              className="!cursor-pointer hover:!scale-105 transition-transform duration-200"
            >
              切换风格
            </Button>
          </Dropdown>
        </Space>
      </header>

      {/* Main content */}
      <DragUploader albumId={albumId} onUploadComplete={loadData}>
        <main className="flex-1 relative overflow-hidden">
          <EffectComponent
            images={imageDataList}
            currentIndex={currentIndex}
            onImageClick={handleImageClick}
          />

        {/* Navigation arrows */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
          <Button
            shape="circle"
            size="large"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="!cursor-pointer !transition-all !duration-200 hover:!scale-110 !border-0"
            style={{
              backgroundColor: 'var(--color-secondary)',
              color: 'var(--color-accent)',
              opacity: currentIndex === 0 ? 0.3 : 0.8,
            }}
          >
            ←
          </Button>
        </div>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 z-10">
          <Button
            shape="circle"
            size="large"
            disabled={currentIndex === images.length - 1}
            onClick={() => setCurrentIndex((i) => Math.min(images.length - 1, i + 1))}
            className="!cursor-pointer !transition-all !duration-200 hover:!scale-110 !border-0"
            style={{
              backgroundColor: 'var(--color-secondary)',
              color: 'var(--color-accent)',
              opacity: currentIndex === images.length - 1 ? 0.3 : 0.8,
            }}
          >
            →
          </Button>
        </div>

        {/* Dots indicator */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {images.map((_, i) => (
            <div
              key={i}
              className={`rounded-full transition-all duration-300 cursor-pointer ${
                i === currentIndex
                  ? 'scale-125'
                  : 'hover:scale-110'
              }`}
              style={{
                width: i === currentIndex ? '10px' : '8px',
                height: '8px',
                backgroundColor: i === currentIndex ? 'var(--color-accent)' : 'var(--color-secondary)',
                opacity: i === currentIndex ? 1 : 0.5,
              }}
              onClick={() => setCurrentIndex(i)}
            />
          ))}
        </div>
      </main>
      </DragUploader>

      {/* Footer */}
      <footer
        className="p-4 border-t"
        style={{
          borderColor: 'var(--color-secondary)',
          backgroundColor: 'var(--color-primary)',
        }}
      >
        <div className="max-w-4xl mx-auto">
          <ImageDescription
            description={images[currentIndex]?.description || ''}
            onSave={handleDescriptionSave}
          />
        </div>

        <div className="flex justify-center gap-4 mt-4">
          <ImageUploader albumId={albumId} onUploadComplete={loadData} />
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={handleDeleteCurrent}
            disabled={images.length === 0}
            className="!cursor-pointer"
          >
            删除当前
          </Button>
        </div>
      </footer>

      {/* Preview using Ant Design Image.PreviewGroup */}
      <PreviewGroup
        preview={{
          open: previewOpen,
          current: previewIndex,
          onOpenChange: (open) => setPreviewOpen(open),
        }}
      >
        <div style={{ display: 'none' }}>
          {imageDataList.map((src, index) => (
            <Image key={src + index} src={src} />
          ))}
        </div>
      </PreviewGroup>
    </div>
  );
}
