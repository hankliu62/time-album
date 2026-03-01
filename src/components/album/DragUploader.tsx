'use client';

import { useCallback, useState, useEffect } from 'react';
import { message } from 'antd';
import { generateId } from '@/lib/uuid';
import { storage } from '@/lib/storage';

interface DragUploaderProps {
  albumId: string;
  onUploadComplete: () => void;
  children: React.ReactNode;
}

export function DragUploader({ albumId, onUploadComplete, children }: DragUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);

  const processFiles = useCallback(async (files: FileList) => {
    const fileList = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (fileList.length === 0) {
      message.warning('请拖拽图片文件');
      return;
    }

    const images = await storage.getImages(albumId);
    let order = images.length;

    let completed = 0;
    
    for (const file of fileList) {
      const reader = new FileReader();
      await new Promise<void>((resolve) => {
        reader.onload = async () => {
          try {
            const base64 = reader.result as string;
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
            completed++;
          } catch (err) {
            console.error('Upload error:', err);
            completed++;
          }
          resolve();
        };
        reader.onerror = () => {
          completed++;
          resolve();
        };
        reader.readAsDataURL(file);
      });
    }

    message.success(`成功上传 ${completed} 张图片`);
    onUploadComplete();
    setIsDragging(false);
  }, [albumId, onUploadComplete]);

  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer?.types.includes('Files')) {
        setIsDragging(true);
      }
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.clientX === 0 || e.clientY === 0) {
        setIsDragging(false);
      }
    };

    const handleDrop = async (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      
      const files = e.dataTransfer?.files;
      if (files && files.length > 0) {
        await processFiles(files);
      }
    };

    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('dragenter', handleDragEnter);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('drop', handleDrop);

    return () => {
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('dragenter', handleDragEnter);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('drop', handleDrop);
    };
  }, [processFiles]);

  return (
    <div className="min-h-screen flex flex-col">
      {children}
      
      {/* Drop overlay */}
      {isDragging && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
          }}
        >
          <div className="text-center">
            <div 
              className="w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: '#06b6d4',
              }}
            >
              <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-xl font-medium" style={{ color: '#06b6d4' }}>
              释放鼠标上传图片
            </p>
          </div>
        </div>
      )}
    </div>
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
    img.onerror = () => {
      resolve(base64);
    };
    img.src = base64;
  });
}
