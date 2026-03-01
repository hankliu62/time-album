// 风格类型
export type StyleType = 
  | 'tech'        // 科技风
  | 'cyberpunk'   // 赛博朋克
  | 'nostalgic'   // 怀旧风
  | 'vintage'     // 复古风
  | 'minimalist'  // 简约风
  | 'dreamy'      // 梦幻风
  | 'dark'        // 暗黑风
  | 'fresh';      // 清新风

// 效果类型
export type EffectType = 
  | 'particle'     // 粒子拼图
  | 'starTunnel'   // 星际穿越
  | 'timeTunnel'   // 时光隧道
  | 'card3d'       // 3D卡片
  | 'glass'        // 玻璃拟态
  | 'infinite'     // 无限画布
  | 'masonry'     // 瀑布流
  | 'circular';    // 环形画廊

// 风格与效果的绑定关系
export const STYLE_EFFECT_MAP: Record<StyleType, EffectType> = {
  tech: 'particle',
  cyberpunk: 'starTunnel',
  nostalgic: 'timeTunnel',
  vintage: 'card3d',
  minimalist: 'glass',
  dreamy: 'infinite',
  dark: 'particle',
  fresh: 'circular',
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
