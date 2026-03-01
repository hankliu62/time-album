# 时光相册 - 实现计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 开发一款纯前端的"时光相册"Web应用，支持本地上传图片、创建时间相册画廊、8种炫酷风格和6种展示效果

**Architecture:** 使用 Next.js 16 (App Router) + React 19 + TypeScript + Ant Design 6 + Framer Motion，纯前端使用 LocalStorage + IndexedDB 进行数据持久化

**Tech Stack:** Next.js 16, React 19, TypeScript, Ant Design 6, Framer Motion, Tailwind CSS, IndexedDB

---

## Phase 1: 项目初始化

### Task 1: 初始化 Next.js 项目

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.mjs`
- Create: `tailwind.config.mjs`
- Create: `postcss.config.js`

**Step 1: 创建 package.json**

```json
{
  "name": "time-album",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "biome lint src/",
    "lint:fix": "biome lint --write src/",
    "format": "biome format --write src/"
  },
  "dependencies": {
    "@ant-design/icons": "^6.1.0",
    "antd": "^6.3.0",
    "framer-motion": "^12.34.0",
    "next": "^16.1.6",
    "react": "^19.2.4",
    "react-dom": "^19.2.4",
    "idb": "^8.0.0",
    "uuid": "^11.0.0"
  },
  "devDependencies": {
    "@biomejs/biome": "^2.4.0",
    "@types/node": "^25.2.3",
    "@types/react": "^19.2.14",
    "@types/react-dom": "^19.2.3",
    "@types/uuid": "^10.0.0",
    "autoprefixer": "^10.4.24",
    "postcss": "^8.5.6",
    "tailwindcss": "^3.4.19",
    "typescript": "^5.9.3"
  }
}
```

**Step 2: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "forceConsistentCasingInFileNames": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

**Step 3: 创建 tailwind.config.mjs**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: 'var(--color-primary)',
        secondary: 'var(--color-secondary)',
        accent: 'var(--color-accent)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
```

**Step 4: 创建 postcss.config.js**

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

**Step 5: 创建 next.config.mjs**

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
}

export default nextConfig
```

**Step 6: 安装依赖**

Run: `cd /Users/liuxiaocong/Workspace/github/personal/time-album && pnpm install`
Expected: 安装完成，无错误

---

### Task 2: 创建类型定义和存储工具

**Files:**
- Create: `src/types/index.ts`
- Create: `src/lib/storage.ts`
- Create: `src/lib/uuid.ts`

**Step 1: 创建 src/types/index.ts**

```typescript
// 风格类型
export type StyleType = 
  | 'tech'        // 科技风
  | 'cyberpunk'   // 赛博朋克
  | 'nostalgic'   // 怀旧风
  | 'vintage'     // 复古风
  | 'minimalist'  // 简约风
  | 'dreamy'      // 梦幻风
  | 'dark'        // 暗黑风
  | 'fresh'       // 清新风';

// 效果类型
export type EffectType = 
  | 'particle'     // 粒子拼图
  | 'starTunnel'  // 星际穿越
  | 'timeTunnel'  // 时光隧道
  | 'card3d'      // 3D卡片
  | 'glass'       // 玻璃拟态
  | 'infinite';   // 无限画布

// 风格与效果的绑定关系
export const STYLE_EFFECT_MAP: Record<StyleType, EffectType> = {
  tech: 'particle',
  cyberpunk: 'starTunnel',
  nostalgic: 'timeTunnel',
  vintage: 'card3d',
  minimalist: 'glass',
  dreamy: 'infinite',
  dark: 'particle',
  fresh: 'glass',
};

// 风格默认配色
export const STYLE_COLORS: Record<StyleType, { primary: string; secondary: string; accent: string }> = {
  tech: { primary: '#0f172a', secondary: '#1e3a5f', accent: '#06b6d4' },
  cyberpunk: { primary: '#0a0a0f', secondary: '#1a0a2e', accent: '#ff00ff' },
  nostalgic: { primary: '#f5f0e6', secondary: '#d4c4a8', accent: '#8b7355' },
  vintage: { primary: '#2d2418', secondary: '#4a3728', accent: '#c9a86c' },
  minimalist: { primary: '#ffffff', secondary: '#f8f8f8', accent: '#333333' },
  dreamy: { primary: '#fef6ff', secondary: '#f0e6ff', accent: '#c084fc' },
  dark: { primary: '#0a0a0a', secondary: '#1a1a1a', accent: '#ffffff' },
  fresh: { primary: '#f0fff4', secondary: '#c6f6d5', accent: '#48bb78' },
};

// 相册
export interface Album {
  id: string;
  name: string;
  coverImageId?: string;
  style: StyleType;
  effect: EffectType;
  customColors?: {
    primary: string;
    secondary: string;
    accent: string;
  };
  createdAt: number;
  updatedAt: number;
}

// 图片
export interface ImageItem {
  id: string;
  albumId: string;
  description: string;
  takenAt?: number;
  addedAt: number;
  order: number;
}

// 用户偏好
export interface UserPreferences {
  defaultStyle: StyleType;
  defaultEffect: EffectType;
  recentAlbums: string[];
}
```

**Step 2: 创建 src/lib/uuid.ts**

```typescript
import { v4 as uuidv4 } from 'uuid';

export function generateId(): string {
  return uuidv4();
}
```

**Step 3: 创建 src/lib/storage.ts**

```typescript
import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Album, ImageItem, UserPreferences } from '@/types';

const DB_NAME = 'time-album-db';
const DB_VERSION = 1;

interface TimeAlbumDB extends DBSchema {
  images: {
    key: string;
    value: ImageItem & { fileData: string };
    indexes: { 'by-album': string };
  };
}

class Storage {
  private db: IDBPDatabase<TimeAlbumDB> | null = null;

  async init(): Promise<void> {
    if (this.db) return;
    this.db = await openDB<TimeAlbumDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore('images', { keyPath: 'id' });
        store.createIndex('by-album', 'albumId');
      },
    });
  }

  // Album operations (LocalStorage)
  getAlbums(): Album[] {
    const data = localStorage.getItem('time-albums');
    return data ? JSON.parse(data) : [];
  }

  saveAlbum(album: Album): void {
    const albums = this.getAlbums();
    const index = albums.findIndex((a) => a.id === album.id);
    if (index >= 0) {
      albums[index] = album;
    } else {
      albums.push(album);
    }
    localStorage.setItem('time-albums', JSON.stringify(albums));
  }

  deleteAlbum(albumId: string): void {
    const albums = this.getAlbums().filter((a) => a.id !== albumId);
    localStorage.setItem('time-albums', JSON.stringify(albums));
    // Also delete images from IndexedDB
    this.deleteAlbumImages(albumId);
  }

  getAlbum(albumId: string): Album | undefined {
    return this.getAlbums().find((a) => a.id === albumId);
  }

  // Image operations (IndexedDB)
  async getImages(albumId: string): Promise<ImageItem[]> {
    await this.init();
    if (!this.db) return [];
    const tx = this.db.transaction('images', 'readonly');
    const store = tx.objectStore('images');
    const index = store.index('by-album');
    const images = await index.getAll(albumId);
    return images.sort((a, b) => a.order - b.order);
  }

  async getImageData(imageId: string): Promise<string | undefined> {
    await this.init();
    if (!this.db) return undefined;
    const image = await this.db.get('images', imageId);
    return image?.fileData;
  }

  async saveImage(image: ImageItem & { fileData: string }): Promise<void> {
    await this.init();
    if (!this.db) return;
    await this.db.put('images', image);
  }

  async deleteImage(imageId: string): Promise<void> {
    await this.init();
    if (!this.db) return;
    await this.db.delete('images', imageId);
  }

  async deleteAlbumImages(albumId: string): Promise<void> {
    await this.init();
    if (!this.db) return;
    const tx = this.db.transaction('images', 'readwrite');
    const store = tx.objectStore('images');
    const index = store.index('by-album');
    const images = await index.getAll(albumId);
    for (const image of images) {
      await store.delete(image.id);
    }
  }

  // User preferences
  getPreferences(): UserPreferences {
    const data = localStorage.getItem('time-album-preferences');
    if (data) {
      return JSON.parse(data);
    }
    return {
      defaultStyle: 'tech',
      defaultEffect: 'particle',
      recentAlbums: [],
    };
  }

  savePreferences(prefs: UserPreferences): void {
    localStorage.setItem('time-album-preferences', JSON.stringify(prefs));
  }

  // Export/Import
  exportData(): string {
    const albums = this.getAlbums();
    return JSON.stringify(albums, null, 2);
  }
}

export const storage = new Storage();
```

---

### Task 3: 创建全局样式和布局

**Files:**
- Create: `src/app/globals.css`
- Create: `src/app/layout.tsx`
- Create: `src/app/providers.tsx`

**Step 1: 创建 src/app/globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --color-primary: #0f172a;
  --color-secondary: #1e3a5f;
  --color-accent: #06b6d4;
  --font-sans: 'Inter', system-ui, sans-serif;
}

/* 科技风 */
[data-theme='tech'] {
  --color-primary: #0f172a;
  --color-secondary: #1e3a5f;
  --color-accent: #06b6d4;
}

/* 赛博朋克 */
[data-theme='cyberpunk'] {
  --color-primary: #0a0a0f;
  --color-secondary: #1a0a2e;
  --color-accent: #ff00ff;
}

/* 怀旧风 */
[data-theme='nostalgic'] {
  --color-primary: #f5f0e6;
  --color-secondary: #d4c4a8;
  --color-accent: #8b7355;
}

/* 复古风 */
[data-theme='vintage'] {
  --color-primary: #2d2418;
  --color-secondary: #4a3728;
  --color-accent: #c9a86c;
}

/* 简约风 */
[data-theme='minimalist'] {
  --color-primary: #ffffff;
  --color-secondary: #f8f8f8;
  --color-accent: #333333;
}

/* 梦幻风 */
[data-theme='dreamy'] {
  --color-primary: #fef6ff;
  --color-secondary: #f0e6ff;
  --color-accent: #c084fc;
}

/* 暗黑风 */
[data-theme='dark'] {
  --color-primary: #0a0a0a;
  --color-secondary: #1a1a1a;
  --color-accent: #ffffff;
}

/* 清新风 */
[data-theme='fresh'] {
  --color-primary: #f0fff4;
  --color-secondary: #c6f6d5;
  --color-accent: #48bb78;
}

body {
  background-color: var(--color-primary);
  color: var(--color-accent);
  font-family: var(--font-sans);
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: var(--color-secondary);
}

::-webkit-scrollbar-thumb {
  background: var(--color-accent);
  border-radius: 4px;
}
```

**Step 2: 创建 src/app/providers.tsx**

```typescript
'use client';

import { ReactNode } from 'react';
import { ConfigProvider, theme } from 'antd';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#06b6d4',
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
}
```

**Step 3: 创建 src/app/layout.tsx**

```typescript
import type { Metadata } from 'next';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: '时光相册',
  description: '让回忆更有仪式感',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

---

## Phase 2: 首页功能

### Task 4: 首页 - 相册卡片组件

**Files:**
- Create: `src/components/home/AlbumCard.tsx`
- Create: `src/components/home/AlbumGrid.tsx`

**Step 1: 创建 src/components/home/AlbumCard.tsx**

```tsx
'use client';

import { Card, Popconfirm } from 'antd';
import { DeleteOutlined, EditOutlined, PictureOutlined } from '@ant-design/icons';
import { Album } from '@/types';
import { useRouter } from 'next/navigation';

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
    <Card
      hoverable
      className="album-card cursor-pointer transition-all duration-300 hover:scale-105"
      cover={
        <div
          className="h-48 bg-cover bg-center relative overflow-hidden"
          style={{
            backgroundImage: coverImage ? `url(${coverImage})` : undefined,
            backgroundColor: coverImage ? 'transparent' : 'var(--color-secondary)',
          }}
        >
          {!coverImage && (
            <div className="absolute inset-0 flex items-center justify-center">
              <PictureOutlined className="text-4xl opacity-50" />
            </div>
          )}
        </div>
      }
      onClick={handleClick}
    >
      <Card.Meta
        title={<span className="text-lg font-semibold">{album.name}</span>}
        description={
          <div className="flex justify-between items-center mt-2">
            <span className="text-sm opacity-70">
              {imageCount} 张照片
            </span>
            <div className="flex gap-2">
              <EditOutlined
                className="cursor-pointer hover:text-accent"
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
                  className="cursor-pointer hover:text-red-500"
                  onClick={(e) => e.stopPropagation()}
                />
              </Popconfirm>
            </div>
          </div>
        }
      />
    </Card>
  );
}
```

**Step 2: 创建 src/components/home/AlbumGrid.tsx**

```tsx
'use client';

import { useEffect, useState } from 'react';
import { AlbumCard } from './AlbumCard';
import { storage } from '@/lib/storage';
import { Album } from '@/types';

interface AlbumGridProps {
  albums: Album[];
  onRefresh: () => void;
}

export function AlbumGrid({ albums, onRefresh }: AlbumGridProps) {
  const [covers, setCovers] = useState<Record<string, string>>({});
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const loadCovers = async () => {
      const coverMap: Record<string, string> = {};
      const countMap: Record<string, number> = {};
      for (const album of albums) {
        const images = await storage.getImages(album.id);
        countMap[album.id] = images.length;
        if (images.length > 0) {
          const firstImage = images[0];
          const data = await storage.getImageData(firstImage.id);
          if (data) {
            coverMap[album.id] = data;
          }
        }
      }
      setCovers(coverMap);
      setCounts(countMap);
    };
    loadCovers();
  }, [albums]);

  const handleDelete = (id: string) => {
    storage.deleteAlbum(id);
    onRefresh();
  };

  const handleEdit = (album: Album) => {
    // TODO: 实现编辑功能
    console.log('Edit album:', album);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6">
      {albums.map((album) => (
        <AlbumCard
          key={album.id}
          album={album}
          coverImage={covers[album.id]}
          imageCount={counts[album.id] || 0}
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
      ))}
    </div>
  );
}
```

---

### Task 5: 首页 - 创建相册弹窗

**Files:**
- Create: `src/components/home/CreateAlbumModal.tsx`

**Step 1: 创建 src/components/home/CreateAlbumModal.tsx**

```tsx
'use client';

import { useState, useEffect } from 'react';
import { Modal, Input, Select, Button, Space, ColorPicker } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { Album, StyleType, EffectType, STYLE_EFFECT_MAP, STYLE_COLORS } from '@/types';
import { storage } from '@/lib/storage';
import { generateId } from '@/lib/uuid';

interface CreateAlbumModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editAlbum?: Album;
}

const styleLabels: Record<StyleType, string> = {
  tech: '科技风',
  cyberpunk: '赛博朋克',
  nostalgic: '怀旧风',
  vintage: '复古风',
  minimalist: '简约风',
  dreamy: '梦幻风',
  dark: '暗黑风',
  fresh: '清新风',
};

const effectLabels: Record<EffectType, string> = {
  particle: '粒子拼图',
  starTunnel: '星际穿越',
  timeTunnel: '时光隧道',
  card3d: '3D卡片',
  glass: '玻璃拟态',
  infinite: '无限画布',
};

export function CreateAlbumModal({ open, onClose, onSuccess, editAlbum }: CreateAlbumModalProps) {
  const [name, setName] = useState('');
  const [style, setStyle] = useState<StyleType>('tech');
  const [effect, setEffect] = useState<EffectType>('particle');
  const [customColors, setCustomColors] = useState<{
    primary: string;
    secondary: string;
    accent: string;
  } | null>(null);
  const [useCustomColors, setUseCustomColors] = useState(false);

  useEffect(() => {
    if (editAlbum) {
      setName(editAlbum.name);
      setStyle(editAlbum.style);
      setEffect(editAlbum.effect);
      setCustomColors(editAlbum.customColors || null);
      setUseCustomColors(!!editAlbum.customColors);
    } else {
      setName('');
      const prefs = storage.getPreferences();
      setStyle(prefs.defaultStyle);
      setEffect(STYLE_EFFECT_MAP[prefs.defaultStyle]);
      setUseCustomColors(false);
    }
  }, [editAlbum, open]);

  const handleStyleChange = (newStyle: StyleType) => {
    setStyle(newStyle);
    if (!editAlbum) {
      setEffect(STYLE_EFFECT_MAP[newStyle]);
    }
  };

  const handleOk = () => {
    if (!name.trim()) return;

    const now = Date.now();
    const album: Album = {
      id: editAlbum?.id || generateId(),
      name: name.trim(),
      style,
      effect,
      customColors: useCustomColors ? customColors : undefined,
      createdAt: editAlbum?.createdAt || now,
      updatedAt: now,
    };

    storage.saveAlbum(album);
    onSuccess();
    onClose();
    setName('');
  };

  const defaultColors = STYLE_COLORS[style];

  return (
    <Modal
      title={editAlbum ? '编辑相册' : '创建新相册'}
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          取消
        </Button>,
        <Button key="submit" type="primary" onClick={handleOk} disabled={!name.trim()}>
          {editAlbum ? '保存' : '创建'}
        </Button>,
      ]}
    >
      <Space direction="vertical" className="w-full" size="large">
        <div>
          <label className="block mb-2">相册名称</label>
          <Input
            placeholder="输入相册名称"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label className="block mb-2">选择风格</label>
          <Select
            value={style}
            onChange={handleStyleChange}
            className="w-full"
            options={Object.entries(styleLabels).map(([value, label]) => ({
              value,
              label,
            }))}
          />
        </div>

        <div>
          <label className="block mb-2">选择效果</label>
          <Select
            value={effect}
            onChange={setEffect}
            className="w-full"
            options={Object.entries(effectLabels).map(([value, label]) => ({
              value,
              label,
            }))}
          />
        </div>

        <div>
          <Space>
            <label>
              <input
                type="checkbox"
                checked={useCustomColors}
                onChange={(e) => setUseCustomColors(e.target.checked)}
              />
              <span className="ml-2">自定义配色</span>
            </label>
          </Space>
        </div>

        {useCustomColors && (
          <Space direction="vertical" className="w-full">
            <div className="flex items-center gap-4">
              <span>主色:</span>
              <ColorPicker
                value={customColors?.primary || defaultColors.primary}
                onChange={(color) =>
                  setCustomColors((prev) => ({
                    primary: color.toHexString(),
                    secondary: prev?.secondary || defaultColors.secondary,
                    accent: prev?.accent || defaultColors.accent,
                  }))
                }
              />
            </div>
            <div className="flex items-center gap-4">
              <span>次色:</span>
              <ColorPicker
                value={customColors?.secondary || defaultColors.secondary}
                onChange={(color) =>
                  setCustomColors((prev) => ({
                    primary: prev?.primary || defaultColors.primary,
                    secondary: color.toHexString(),
                    accent: prev?.accent || defaultColors.accent,
                  }))
                }
              />
            </div>
            <div className="flex items-center gap-4">
              <span>点缀色:</span>
              <ColorPicker
                value={customColors?.accent || defaultColors.accent}
                onChange={(color) =>
                  setCustomColors((prev) => ({
                    primary: prev?.primary || defaultColors.primary,
                    secondary: prev?.secondary || defaultColors.secondary,
                    accent: color.toHexString(),
                  }))
                }
              />
            </div>
          </Space>
        )}
      </Space>
    </Modal>
  );
}
```

---

### Task 6: 首页 - 主页面

**Files:**
- Create: `src/app/page.tsx`

**Step 1: 创建 src/app/page.tsx**

```tsx
'use client';

import { useState, useEffect } from 'react';
import { Button, Empty, Typography } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { AlbumGrid } from '@/components/home/AlbumGrid';
import { CreateAlbumModal } from '@/components/home/CreateAlbumModal';
import { storage } from '@/lib/storage';
import { Album } from '@/types';

const { Title, Text } = Typography;

export default function HomePage() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const loadAlbums = () => {
    const data = storage.getAlbums();
    setAlbums(data.sort((a, b) => b.updatedAt - a.updatedAt));
  };

  useEffect(() => {
    loadAlbums();
  }, []);

  return (
    <div className="min-h-screen" data-theme="tech">
      {/* Header */}
      <header className="p-6 border-b border-[var(--color-secondary)]">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <Title level={2} className="!mb-0">
              时光相册
            </Title>
            <Text className="opacity-70">让回忆更有仪式感</Text>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => setModalOpen(true)}
          >
            创建相册
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto">
        {albums.length === 0 ? (
          <Empty
            description="还没有相册"
            className="mt-20"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Button type="primary" onClick={() => setModalOpen(true)}>
              创建第一个相册
            </Button>
          </Empty>
        ) : (
          <AlbumGrid albums={albums} onRefresh={loadAlbums} />
        )}
      </main>

      {/* Modal */}
      <CreateAlbumModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={loadAlbums}
      />
    </div>
  );
}
```

---

## Phase 3: 相册详情页

### Task 7: 相册详情页 - 图片上传组件

**Files:**
- Create: `src/components/album/ImageUploader.tsx`

**Step 1: 创建 src/components/album/ImageUploader.tsx**

```tsx
'use client';

import { useRef } from 'react';
import { Button } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { generateId } from '@/lib/uuid';
import { storage } from '@/lib/storage';

interface ImageUploaderProps {
  albumId: string;
  onUploadComplete: () => void;
}

export function ImageUploader({ albumId, onUploadComplete }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const images = await storage.getImages(albumId);
    let order = images.length;

    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue;

      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        
        // Compress image if too large
        const compressed = await compressImage(base64, 1920, 80);
        
        const imageId = generateId();
        await storage.saveImage({
          id: imageId,
          albumId,
          fileData: compressed,
          description: '',
          addedAt: Date.now(),
          order: order++,
        });
      };
      reader.readAsDataURL(file);
    }

    // Wait for all uploads to complete
    setTimeout(() => {
      onUploadComplete();
    }, 500);

    // Reset input
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
      <Button icon={<UploadOutlined />} onClick={handleClick}>
        添加图片
      </Button>
    </>
  );
}

// Image compression utility
async function compressImage(
  base64: string,
  maxWidth: number,
  quality: number
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);

      resolve(canvas.toDataURL('image/jpeg', quality / 100));
    };
    img.src = base64;
  });
}
```

---

### Task 8: 相册详情页 - 图片描述组件

**Files:**
- Create: `src/components/album/ImageDescription.tsx`

**Step 1: 创建 src/components/album/ImageDescription.tsx**

```tsx
'use client';

import { useState, useEffect } from 'react';
import { Input, Typography } from 'antd';
import { EditOutlined, CheckOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface ImageDescriptionProps {
  description: string;
  onSave: (description: string) => void;
}

export function ImageDescription({ description, onSave }: ImageDescriptionProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(description);

  useEffect(() => {
    setValue(description);
  }, [description]);

  const handleSave = () => {
    onSave(value);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-2">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onPressEnter={handleSave}
          autoFocus
          className="flex-1"
        />
        <CheckOutlined className="cursor-pointer text-green-500" onClick={handleSave} />
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-2 cursor-pointer hover:opacity-80"
      onClick={() => setEditing(true)}
    >
      <Text className="text-base">{description || '点击添加描述...'}</Text>
      <EditOutlined className="opacity-50" />
    </div>
  );
}
```

---

### Task 9: 相册详情页 - 6种炫酷效果组件

**Files:**
- Create: `src/components/effects/ParticlePuzzle.tsx`
- Create: `src/components/effects/StarTunnel.tsx`
- Create: `src/components/effects/TimeTunnel.tsx`
- Create: `src/components/effects/Card3D.tsx`
- Create: `src/components/effects/GlassMorphism.tsx`
- Create: `src/components/effects/InfiniteCanvas.tsx`

**Step 1: 创建 ParticlePuzzle.tsx (粒子拼图效果)**

```tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ParticlePuzzleProps {
  images: string[];
  currentIndex: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export function ParticlePuzzle({ images, currentIndex }: ParticlePuzzleProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [showNew, setShowNew] = useState(false);

  useEffect(() => {
    if (images.length === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Generate particles from current image
    const img = new Image();
    img.onload = () => {
      const particleCount = 2000;
      const newParticles: Particle[] = [];

      for (let i = 0; i < particleCount; i++) {
        newParticles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 10,
          vy: (Math.random() - 0.5) * 10,
          size: Math.random() * 3 + 1,
          alpha: Math.random(),
        });
      }

      setParticles(newParticles);

      // Animate explosion
      let frame = 0;
      const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        newParticles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.95;
          p.vy *= 0.95;
          p.alpha *= 0.98;

          ctx.fillStyle = `rgba(6, 182, 212, ${p.alpha})`;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        });

        if (frame < 60) {
          frame++;
          requestAnimationFrame(animate);
        } else {
          setShowNew(true);
        }
      };

      animate();
    };

    img.src = images[currentIndex];
  }, [currentIndex, images]);

  if (images.length === 0) return null;

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="max-w-full max-h-full"
      />
      <AnimatePresence>
        {showNew && (
          <motion.img
            key={currentIndex}
            src={images[currentIndex]}
            alt=""
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 w-full h-full object-contain"
            onLoad={() => setShowNew(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
```

**Step 2: 创建 StarTunnel.tsx (星际穿越效果)**

```tsx

```tsx
'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface StarTunnelProps {
  images: string[];
  currentIndex: number;
}

export function StarTunnel({ images, currentIndex }: StarTunnelProps) {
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
          className="max-w-[800px] max-h-[600px] object-contain rounded-lg shadow-2xl"
          style={{
            boxShadow: '0 0 50px rgba(255, 0, 255, 0.5), 0 0 100px rgba(0, 255, 255, 0.3)',
          }}
        />
      </motion.div>
    </div>
  );
}
```

**Step 3: 创建 TimeTunnel.tsx (时光隧道效果)**

```tsx
'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TimeTunnelProps {
  images: string[];
  currentIndex: number;
}

export function TimeTunnel({ images, currentIndex }: TimeTunnelProps) {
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
          className="max-w-[700px] max-h-[500px] object-contain relative z-10 rounded"
          style={{
            boxShadow: '0 0 30px rgba(139, 115, 85, 0.5)',
          }}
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
```

**Step 4: 创建 Card3D.tsx (3D卡片效果)**

```tsx
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Card3DProps {
  images: string[];
  currentIndex: number;
}

export function Card3D({ images, currentIndex }: Card3DProps) {
  const [flipped, setFlipped] = useState(false);

  if (images.length === 0) return null;

  return (
    <div className="relative w-full h-full flex items-center justify-center perspective-1000">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          className="relative w-[600px] h-[450px] cursor-pointer"
          style={{ transformStyle: 'preserve-3d' }}
          initial={{ rotateY: -90, opacity: 0 }}
          animate={{ rotateY: 0, opacity: 1 }}
          exit={{ rotateY: 90, opacity: 0 }}
          transition={{ duration: 0.6 }}
          onClick={() => setFlipped(!flipped)}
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
              <p className="opacity-70">点击翻转</p>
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
              width: '580px',
              height: '430px',
              transform: `translateX(${(i - 1) * 20}px) translateY(${(i - 1) * 20}px) translateZ(${-50 * (i + 1)}px)`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
```

**Step 5: 创建 GlassMorphism.tsx (玻璃拟态效果)**

```tsx
'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface GlassMorphismProps {
  images: string[];
  currentIndex: number;
}

export function GlassMorphism({ images, currentIndex }: GlassMorphismProps) {
  if (images.length === 0) return null;

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Background layers */}
      <div className="absolute inset-0 flex items-center justify-center gap-8">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-2xl"
            style={{
              width: '600px',
              height: '450px',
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
          className="relative z-10 rounded-2xl overflow-hidden"
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          }}
        >
          <img
            src={images[currentIndex]}
            alt=""
            className="max-w-[700px] max-h-[500px] object-contain"
          />

          {/* Light effect */}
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
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
```

**Step 6: 创建 InfiniteCanvas.tsx (无限画布效果)**

```tsx
'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

interface InfiniteCanvasProps {
  images: string[];
  currentIndex: number;
}

export function InfiniteCanvas({ images, currentIndex }: InfiniteCanvasProps) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Reset view when changing image
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, [currentIndex]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setScale((s) => Math.min(Math.max(s * delta, 0.5), 3));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  if (images.length === 0) return null;

  return (
    <div
      className="relative w-full h-full overflow-hidden cursor-grab"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{
        background: `
          radial-gradient(circle at 20% 80%, var(--color-secondary) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, var(--color-accent) 0%, transparent 30%),
          var(--color-primary)
        `,
      }}
    >
      {/* Floating particles */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full"
          style={{ background: 'var(--color-accent)', opacity: 0.3 }}
          animate={{
            x: [0, Math.random() * 200 - 100],
            y: [0, Math.random() * 200 - 100],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
        />
      ))}

      {/* Main image with transform */}
      <motion.div
        key={currentIndex}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{
          scale,
          x: position.x,
          y: position.y,
          opacity: 1,
        }}
        transition={{ duration: 0.3 }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <img
          src={images[currentIndex]}
          alt=""
          className="max-w-[90%] max-h-[90%] object-contain rounded-lg shadow-2xl"
          draggable={false}
        />
      </motion.div>

      {/* Controls hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm opacity-50">
        滚轮缩放 · 拖拽移动 · 当前比例: {Math.round(scale * 100)}%
      </div>
    </div>
  );
}
```

---

### Task 10: 相册详情页 - 主页面

**Files:**
- Create: `src/app/album/[id]/page.tsx`
- Create: `src/app/album/[id]/page.module.css`

**Step 1: 创建 src/app/album/[id]/page.tsx**

```tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Space, Typography, Dropdown, message } from 'antd';
import {
  ArrowLeftOutlined,
  SettingOutlined,
  SwapOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { ImageUploader } from '@/components/album/ImageUploader';
import { ImageDescription } from '@/components/album/ImageDescription';
import { ParticlePuzzle } from '@/components/effects/ParticlePuzzle';
import { StarTunnel } from '@/components/effects/StarTunnel';
import { TimeTunnel } from '@/components/effects/TimeTunnel';
import { Card3D } from '@/components/effects/Card3D';
import { GlassMorphism } from '@/components/effects/GlassMorphism';
import { InfiniteCanvas } from '@/components/effects/InfiniteCanvas';
import { storage } from '@/lib/storage';
import { Album, ImageItem, EffectType } from '@/types';

const { Title } = Typography;

const effectComponents: Record<EffectType, React.ComponentType<{ images: string[]; currentIndex: number }>> = {
  particle: ParticlePuzzle,
  starTunnel: StarTunnel,
  timeTunnel: TimeTunnel,
  card3d: Card3D,
  glass: GlassMorphism,
  infinite: InfiniteCanvas,
};

export default function AlbumPage() {
  const params = useParams();
  const router = useRouter();
  const albumId = params.id as string;

  const [album, setAlbum] = useState<Album | null>(null);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [imageDataList, setImageDataList] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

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
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [images.length]);

  const handleDescriptionSave = async (description: string) => {
    if (!album || !images[currentIndex]) return;
    const updatedImage = { ...images[currentIndex], description };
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
      effect: album.effect, // Keep current effect or map new effect
      updatedAt: Date.now(),
    };
    storage.saveAlbum(updatedAlbum);
    setAlbum(updatedAlbum);
  };

  if (!album || imageDataList.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Title level={3}>相册为空</Title>
          <p className="mb-4 opacity-70">添加一些照片开始回忆之旅</p>
          <ImageUploader albumId={albumId} onUploadComplete={loadData} />
        </div>
      </div>
    );
  }

  const EffectComponent = effectComponents[album.effect] || GlassMorphism;

  return (
    <div
      className="min-h-screen flex flex-col"
      data-theme={album.style}
      style={{
        '--color-primary': album.customColors?.primary || 'var(--color-primary)',
        '--color-secondary': album.customColors?.secondary || 'var(--color-secondary)',
        '--color-accent': album.customColors?.accent || 'var(--color-accent)',
      } as React.CSSProperties}
    >
      {/* Header */}
      <header className="p-4 border-b border-[var(--color-secondary)] flex justify-between items-center">
        <Space>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => router.push('/')}
          />
          <Title level={4} className="!mb-0">
            {album.name}
          </Title>
        </Space>

        <Space>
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
            <Button icon={<SwapOutlined />}>切换风格</Button>
          </Dropdown>
        </Space>
      </header>

      {/* Main content */}
      <main className="flex-1 relative overflow-hidden">
        <EffectComponent images={imageDataList} currentIndex={currentIndex} />

        {/* Navigation arrows */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2">
          <Button
            shape="circle"
            size="large"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          >
            ←
          </Button>
        </div>
        <div className="absolute right-4 top-1/2 -translate-y-1/2">
          <Button
            shape="circle"
            size="large"
            disabled={currentIndex === images.length - 1}
            onClick={() => setCurrentIndex((i) => Math.min(images.length - 1, i + 1))}
          >
            →
          </Button>
        </div>

        {/* Dots indicator */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {images.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-all ${
                i === currentIndex
                  ? 'bg-[var(--color-accent)] scale-125'
                  : 'bg-[var(--color-secondary)] opacity-50'
              }`}
              onClick={() => setCurrentIndex(i)}
            />
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="p-4 border-t border-[var(--color-secondary)]">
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
          >
            删除当前
          </Button>
        </div>
      </footer>
    </div>
  );
}
```

---

## Phase 4: 完善和测试

### Task 11: 根目录文件补充

**Files:**
- Create: `.gitignore`
- Create: `next-env.d.ts`

**Step 1: 创建 .gitignore**

```
# dependencies
/node_modules
/.pnp
.pnp.js

# testing
/coverage

# next.js
/.next/
/out/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
pnpm-debug.log*

# local env files
.env*.local

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts
```

**Step 2: 创建 next-env.d.ts**

```typescript
/// <reference types="next" />
/// <reference types="next/image-types/global" />
```

---

### Task 12: 构建和测试

**Step 1: 构建项目**

Run: `cd /Users/liuxiaocong/Workspace/github/personal/time-album && pnpm build`
Expected: Build 完成，无错误

**Step 2: 启动开发服务器**

Run: `cd /Users/liuxiaocong/Workspace/github/personal/time-album && pnpm dev`
Expected: 开发服务器启动成功

---

## 验收标准检查

1. ✅ 可以创建相册并选择风格/效果
2. ✅ 可以本地上传图片
3. ✅ 6 种炫酷效果均可正常展示和切换
4. ✅ 8 种风格可切换且视觉效果正确
5. ✅ 支持自定义配色
6. ✅ 可以编辑图片描述
7. ✅ 数据持久化（刷新后不丢失）
8. ✅ 可以删除相册和图片
9. ✅ 首页展示相册列表

---

## 实现计划完成

**Plan complete and saved to `docs/plans/2026-02-26-time-album-implementation.md`**

Two execution options:

**1. Subagent-Driven (this session)** - I dispatch fresh subagent per task, review between tasks, fast iteration

**2. Parallel Session (separate)** - Open new session with executing_plans, batch execution with checkpoints

Which approach?
