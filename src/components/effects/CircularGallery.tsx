/**
 * 3D 弯曲画廊效果组件
 *
 * 特性：
 * - 使用 OGL WebGL 库实现高性能渲染
 * - 3D 弯曲隧道效果
 * - 拖拽/滚轮切换图片
 * - 图片波浪动画效果
 * - 无限循环滚动
 */
'use client';

import { useEffect, useRef } from 'react';
import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from 'ogl';

type GL = Renderer['gl'];

function lerp(p1: number, p2: number, t: number): number {
  return p1 + (p2 - p1) * t;
}

function createImageTexture(gl: GL, imageSrc: string): Promise<Texture> {
  return new Promise((resolve, reject) => {
    const texture = new Texture(gl, { generateMipmaps: true });
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;
    img.onload = () => {
      texture.image = img;
      resolve(texture);
    };
    img.onerror = reject;
  });
}

interface MediaItem {
  image: string;
  index: number;
  length: number;
  gl: GL;
  scene: Transform;
  viewport: { width: number; height: number };
  screen: { width: number; height: number };
  bend: number;
  program: Program;
  plane: Mesh;
  texture?: Texture;
  scale: number;
  padding: number;
  width: number;
  widthTotal: number;
  x: number;
  extra: number;
  speed: number;
  isBefore: boolean;
  isAfter: boolean;
}

class Media {
  item: MediaItem;

  constructor(item: MediaItem) {
    this.item = item;
  }

  async init() {
    const { gl, image } = this.item;

    this.item.texture = await createImageTexture(gl, image);

    this.item.program = new Program(gl, {
      depthTest: false,
      depthWrite: false,
      vertex: `
        precision highp float;
        attribute vec3 position;
        attribute vec2 uv;
        uniform mat4 modelViewMatrix;
        uniform mat4 projectionMatrix;
        uniform float uTime;
        uniform float uSpeed;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.z = (sin(p.x * 4.0 + uTime) * 1.5 + cos(p.y * 2.0 + uTime) * 1.5) * (0.1 + uSpeed * 0.5);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragment: `
        precision highp float;
        uniform vec2 uImageSizes;
        uniform vec2 uPlaneSizes;
        uniform sampler2D tMap;
        uniform float uBorderRadius;
        varying vec2 vUv;

        float roundedBoxSDF(vec2 p, vec2 b, float r) {
          vec2 d = abs(p) - b;
          return length(max(d, vec2(0.0))) + min(max(d.x, d.y), 0.0) - r;
        }

        void main() {
          vec2 ratio = vec2(
            min((uPlaneSizes.x / uPlaneSizes.y) / (uImageSizes.x / uImageSizes.y), 1.0),
            min((uPlaneSizes.y / uPlaneSizes.x) / (uImageSizes.y / uImageSizes.x), 1.0)
          );
          vec2 uv = vec2(
            vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
            vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
          );
          vec4 color = texture2D(tMap, uv);

          float d = roundedBoxSDF(vUv - 0.5, vec2(0.5 - uBorderRadius), uBorderRadius);
          float edgeSmooth = 0.002;
          float alpha = 1.0 - smoothstep(-edgeSmooth, edgeSmooth, d);

          gl_FragColor = vec4(color.rgb, alpha);
        }
      `,
      uniforms: {
        tMap: { value: this.item.texture },
        uPlaneSizes: { value: [0, 0] },
        uImageSizes: { value: [0, 0] },
        uSpeed: { value: 0 },
        uTime: { value: 100 * Math.random() },
        uBorderRadius: { value: 0.02 }
      },
      transparent: true
    });

    if (this.item.texture?.image) {
      const img = this.item.texture.image as HTMLImageElement;
      this.item.program.uniforms.uImageSizes.value = [img.naturalWidth, img.naturalHeight];
    }
  }

  createMesh(geometry: Plane) {
    const { gl, scene, program } = this.item;

    this.item.plane = new Mesh(gl, {
      geometry,
      program
    });
    this.item.plane.setParent(scene);
  }

  update(scroll: { current: number; last: number }, direction: 'right' | 'left') {
    const { plane, viewport } = this.item;

    plane.position.x = this.item.x - scroll.current - this.item.extra;

    const x = plane.position.x;
    const H = viewport.width / 2;
    const { bend } = this.item;

    if (bend === 0) {
      plane.position.y = 0;
      plane.rotation.z = 0;
    } else {
      const B_abs = Math.abs(bend);
      const R = (H * H + B_abs * B_abs) / (2 * B_abs);
      const effectiveX = Math.min(Math.abs(x), H);

      const arc = R - Math.sqrt(R * R - effectiveX * effectiveX);
      if (bend > 0) {
        plane.position.y = -arc;
        plane.rotation.z = -Math.sign(x) * Math.asin(effectiveX / R);
      } else {
        plane.position.y = arc;
        plane.rotation.z = Math.sign(x) * Math.asin(effectiveX / R);
      }
    }

    this.item.speed = scroll.current - scroll.last;
    this.item.program.uniforms.uTime.value += 0.04;
    this.item.program.uniforms.uSpeed.value = this.item.speed;

    const planeOffset = plane.scale.x / 2;
    const viewportOffset = viewport.width / 2;
    this.item.isBefore = plane.position.x + planeOffset < -viewportOffset;
    this.item.isAfter = plane.position.x - planeOffset > viewportOffset;

    if (direction === 'right' && this.item.isBefore) {
      this.item.extra -= this.item.widthTotal;
      this.item.isBefore = this.item.isAfter = false;
    }
    if (direction === 'left' && this.item.isAfter) {
      this.item.extra += this.item.widthTotal;
      this.item.isBefore = this.item.isAfter = false;
    }
  }

  onResize() {
    const { plane, screen, viewport, index, length } = this.item;

    this.item.scale = screen.height / 1500;
    plane.scale.y = (viewport.height * (900 * this.item.scale)) / screen.height;
    plane.scale.x = (viewport.width * (700 * this.item.scale)) / screen.width;
    this.item.program.uniforms.uPlaneSizes.value = [plane.scale.x, plane.scale.y];

    this.item.padding = 2;
    this.item.width = plane.scale.x + this.item.padding;
    this.item.widthTotal = this.item.width * length;
    this.item.x = this.item.width * index;
  }

  destroy() {
    (this.item.plane.geometry as unknown as { destroy?: () => void })?.destroy?.();
    (this.item.program as unknown as { destroy?: () => void })?.destroy?.();
  }
}

interface CircularGalleryProps {
  images: string[];
  currentIndex: number;
  onImageClick?: (index: number) => void;
  bend?: number;
}

export function CircularGallery({ images, currentIndex, onImageClick, bend = 3 }: CircularGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<{
    destroy: () => void;
    scroll: { target: number };
    medias: Media[];
  } | null>(null);

  useEffect(() => {
    if (!containerRef.current || images.length === 0) return;

    const container = containerRef.current;

    // 初始化 WebGL
    const renderer = new Renderer({
      alpha: true,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio || 1, 2)
    });
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    container.appendChild(gl.canvas as HTMLCanvasElement);

    const camera = new Camera(gl);
    camera.fov = 45;
    camera.position.z = 20;

    const scene = new Transform();

    // 创建几何体
    const planeGeometry = new Plane(gl, {
      heightSegments: 50,
      widthSegments: 100
    });

    const galleryItems = images.concat(images);

    const screen = {
      width: container.clientWidth,
      height: container.clientHeight
    };
    renderer.setSize(screen.width, screen.height);
    camera.perspective({ aspect: screen.width / screen.height });
    const fov = (camera.fov * Math.PI) / 180;
    const height = 2 * Math.tan(fov / 2) * camera.position.z;
    const width = height * camera.aspect;
    const viewport = { width, height };

    // 创建 Media 实例
    const medias: Media[] = [];

    const initMedias = async () => {
      for (let i = 0; i < galleryItems.length; i++) {
        const baseItem: Omit<MediaItem, 'program' | 'plane' | 'texture'> & { texture?: Texture } = {
          image: galleryItems[i],
          index: i,
          length: galleryItems.length,
          gl,
          scene,
          viewport,
          screen,
          bend,
          scale: 0,
          padding: 0,
          width: 0,
          widthTotal: 0,
          x: 0,
          extra: 0,
          speed: 0,
          isBefore: false,
          isAfter: false
        };

        const media = new Media(baseItem as MediaItem);
        await media.init();
        media.createMesh(planeGeometry);
        media.onResize();
        medias.push(media);
      }
    };

    initMedias().then(() => {
      // 根据 currentIndex 设置初始滚动位置
      const initialItemWidth = medias[0]?.item.width || 200;
      const initialScroll = -currentIndex * initialItemWidth;

      // 滚动状态
      const scroll = {
        ease: 0.05,
        current: initialScroll,
        target: initialScroll,
        last: initialScroll
      };

      // 渲染循环
      let raf: number;
      const update = () => {
        scroll.current = lerp(scroll.current, scroll.target, scroll.ease);
        const direction = scroll.current > scroll.last ? 'right' : 'left';

        medias.forEach(media => {
          if (media.item.plane && media.item.program) {
            media.update(scroll, direction);
          }
        });

        renderer.render({ scene, camera });
        scroll.last = scroll.current;
        raf = window.requestAnimationFrame(update);
      };
      update();

      // 调整大小
      const onResize = () => {
        const newScreen = {
          width: container.clientWidth,
          height: container.clientHeight
        };
        renderer.setSize(newScreen.width, newScreen.height);
        camera.perspective({ aspect: newScreen.width / newScreen.height });

        const newFov = (camera.fov * Math.PI) / 180;
        const newHeight = 2 * Math.tan(newFov / 2) * camera.position.z;
        const newWidth = newHeight * camera.aspect;
        const newViewport = { width: newWidth, height: newHeight };

        medias.forEach(media => {
          media.item.screen = newScreen;
          media.item.viewport = newViewport;
          media.onResize();
        });
      };
      window.addEventListener('resize', onResize);

      // 交互事件
      let isDown = false;
      let startX = 0;
      let startY = 0;
      let scrollPosition = scroll.current;
      let hasMoved = false; // 标记是否发生过拖拽

      const onMouseDown = (e: MouseEvent) => {
        isDown = true;
        hasMoved = false;
        scrollPosition = scroll.current;
        startX = e.clientX;
        startY = e.clientY;
      };

      const onMouseMove = (e: MouseEvent) => {
        if (!isDown) return;
        const dx = Math.abs(e.clientX - startX);
        const dy = Math.abs(e.clientY - startY);
        // 如果移动超过 10px，认为是拖拽
        if (dx > 10 || dy > 10) {
          hasMoved = true;
        }
        const distance = (startX - e.clientX) * 0.012;
        scroll.target = scrollPosition + distance;
      };

      const onMouseUp = () => {
        if (!isDown) return;
        isDown = false;

        // 根据当前滚动位置计算实际显示的图片索引
        const itemWidth = medias[0]?.item.width || 200;
        // scroll.target 是负数（向左滚动），所以用负号转正
        const currentItemIndex = Math.round(-scroll.target / itemWidth);
        // 确保索引为正数
        const normalizedIndex = ((currentItemIndex % images.length) + images.length) % images.length;

        // 只有在拖拽了才切换图片
        if (hasMoved) {
          if (normalizedIndex !== currentIndex && onImageClick) {
            onImageClick(normalizedIndex);
          }
        } else {
          // 没有拖拽（点击），用实际显示的图片索引打开预览
          if (onImageClick) {
            onImageClick(normalizedIndex);
          }
        }
      };

      // 滚轮事件
      const onWheel = (e: WheelEvent) => {
        const delta = e.deltaY || (e as unknown as { wheelDelta?: number }).wheelDelta || 0;
        scroll.target += delta > 0 ? 5 : -5;
      };

      // 触摸事件
      const onTouchStart = (e: TouchEvent) => {
        isDown = true;
        hasMoved = false;
        scrollPosition = scroll.current;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      };

      const onTouchMove = (e: TouchEvent) => {
        if (!isDown) return;
        const dx = Math.abs(e.touches[0].clientX - startX);
        const dy = Math.abs(e.touches[0].clientY - startY);
        if (dx > 10 || dy > 10) {
          hasMoved = true;
        }
        const distance = (startX - e.touches[0].clientX) * 0.012;
        scroll.target = scrollPosition + distance;
      };

      const onTouchEnd = () => {
        if (!isDown) return;
        isDown = false;

        // 根据当前滚动位置计算实际显示的图片索引
        const itemWidth = medias[0]?.item.width || 200;
        // scroll.target 是负数（向左滚动），所以用负号转正
        const currentItemIndex = Math.round(-scroll.target / itemWidth);
        // 确保索引为正数
        const normalizedIndex = ((currentItemIndex % images.length) + images.length) % images.length;

        // 只有在拖拽了才切换图片
        if (hasMoved) {
          if (normalizedIndex !== currentIndex && onImageClick) {
            onImageClick(normalizedIndex);
          }
        } else {
          // 没有拖拽（点击），用实际显示的图片索引打开预览
          if (onImageClick) {
            onImageClick(normalizedIndex);
          }
        }
      };

      container.addEventListener('mousedown', onMouseDown);
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      container.addEventListener('wheel', onWheel, { passive: true });
      container.addEventListener('touchstart', onTouchStart);
      container.addEventListener('touchmove', onTouchMove);
      container.addEventListener('touchend', onTouchEnd);

      // 保存销毁函数
      appRef.current = {
        destroy: () => {
          window.cancelAnimationFrame(raf);
          window.removeEventListener('resize', onResize);
          container.removeEventListener('mousedown', onMouseDown);
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onMouseUp);
          container.removeEventListener('wheel', onWheel);
          container.removeEventListener('touchstart', onTouchStart);
          container.removeEventListener('touchmove', onTouchMove);
          container.removeEventListener('touchend', onTouchEnd);
          for (const media of medias) {
            media.destroy();
          }
          if (gl.canvas.parentNode) {
            gl.canvas.parentNode.removeChild(gl.canvas);
          }
          (renderer as unknown as { destroy?: () => void }).destroy?.();
        },
        scroll,
        medias
      };
    });

    return () => {
      appRef.current?.destroy();
    };
  }, [images, bend, onImageClick]);

  // 同步外部 currentIndex 变化
  useEffect(() => {
    if (appRef.current && images.length > 0 && containerRef.current) {
      const itemHeight = containerRef.current.clientHeight || 600;
      const itemWidth = 700 * (itemHeight / 1500) + 2;
      const targetScroll = -currentIndex * itemWidth;
      appRef.current.scroll.target = targetScroll;
    }
  }, [currentIndex, images.length]);

  if (images.length === 0) return null;

  return (
    <div
      ref={containerRef}
      className="w-full h-full overflow-hidden cursor-grab active:cursor-grabbing"
      style={{ backgroundColor: 'var(--color-primary)' }}
    >
      {/* Hint text */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-sm px-4 py-2 rounded-full z-10 pointer-events-none"
        style={{
          backgroundColor: 'var(--color-secondary)',
          color: 'var(--color-accent)',
          opacity: 0.8,
        }}
      >
        拖拽/滚轮切换 · {currentIndex + 1} / {images.length}
      </div>
    </div>
  );
}
