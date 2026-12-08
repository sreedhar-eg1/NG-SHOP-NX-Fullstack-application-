import { Component, computed, effect, input, signal } from '@angular/core';

import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'ngshop-product-gallery',
  imports: [DialogModule, ButtonModule],
  templateUrl: './product-gallery.component.html',
  styleUrl: './product-gallery.component.css',
})
export class ProductGalleryComponent {
  primaryImage = input<string>('');
  galleryImages = input<string[]>([]);
  altText = input<string>('Product Image');

  selectedIndex = signal(0);
  isZoomed = signal<boolean>(false);
  zoomOrigin = signal('50% 50%');
  lightboxVisible = signal<boolean>(false);

  allImages = computed(() => {
    const primary = this.primaryImage().trim();
    const extras = (this.galleryImages() ?? []).filter(Boolean);
    const combined = primary ? [primary, ...extras] : extras;

    return Array.from(new Set(combined));
  });

  activeImage = computed(() => {
    const imgs = this.allImages();
    const idx = this.selectedIndex();
    return imgs[idx] ?? imgs[0] ?? '';
  });

  constructor() {
    effect(() => {
      this.primaryImage();
      this.selectedIndex.set(0);
      this.isZoomed.set(false);
    });
  }

  onMouseMove(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const xPercent = ((event.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((event.clientY - rect.top) / rect.height) * 100;
    this.zoomOrigin.set(`${xPercent.toFixed(1)}% ${yPercent.toFixed(1)}%`);
  }

  resetZoom(): void {
    this.isZoomed.set(false);
    this.zoomOrigin.set('50% 50%');
  }

  selectImage(index: number): void {
    this.selectedIndex.set(index);
  }

  prevImage(): void {
    const len = this.allImages().length
    if (len <= 1) return
    this.selectedIndex.update((i) => (i - 1 + len) % len);
  }

  nextImage(): void {
     const len = this.allImages().length
    if (len <= 1) return
    this.selectedIndex.update((i) => (i + 1 + len) % len);
  }
}
