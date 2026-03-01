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
