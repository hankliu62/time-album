'use client';

import { useState, useEffect } from 'react';
import { Modal, Input, Select, Button, Space, ColorPicker } from 'antd';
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
  masonry: '瀑布流',
  circular: '环形画廊',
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
      customColors: useCustomColors && customColors ? customColors : undefined,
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
      <Space orientation="vertical" className="w-full" size="large">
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
          <Space orientation="vertical" className="w-full">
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
