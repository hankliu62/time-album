'use client';

import { useEffect, useState } from 'react';
import { AlbumCard } from './AlbumCard';
import { storage } from '@/lib/storage';
import { Album } from '@/types';

interface AlbumGridProps {
  albums: Album[];
  onRefresh: () => void;
  onEdit: (album: Album) => void;
}

export function AlbumGrid({ albums, onRefresh, onEdit }: AlbumGridProps) {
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

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6">
      {albums.map((album, index) => (
        <div 
          key={album.id}
          style={{
            animationDelay: `${index * 0.1}s`
          }}
        >
          <AlbumCard
            album={album}
            coverImage={covers[album.id]}
            imageCount={counts[album.id] || 0}
            onDelete={handleDelete}
            onEdit={onEdit}
          />
        </div>
      ))}
    </div>
  );
}
