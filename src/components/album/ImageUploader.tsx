'use client';

import { useRef, useCallback } from 'react';
import { Button, message } from 'antd';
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

  const processFiles = useCallback(async (files: FileList | File[]) => {
    const fileList = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (fileList.length === 0) {
      message.warning('请选择图片文件');
      return;
    }

    const images = await storage.getImages(albumId);
    let order = images.length;

    let completed = 0;
    
    for (const file of fileList) {
      const reader = new FileReader();
      await new Promise<void>((resolve) => {
        reader.onload = async () => {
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
  }, [albumId, onUploadComplete]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    await processFiles(files);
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
      <Button 
        icon={<UploadOutlined />} 
        onClick={handleClick}
        className="!cursor-pointer"
      >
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
    img.onerror = () => {
      resolve(base64);
    };
    img.src = base64;
  });
}
