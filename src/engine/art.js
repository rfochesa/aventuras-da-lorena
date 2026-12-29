import * as THREE from 'three';

// Todas as peças de arte, pelo nome do arquivo em src/assets/arte.
const files = import.meta.glob('../assets/arte/*.webp', { eager: true, query: '?inline', import: 'default' });
export const ART = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.webp', ''), url]));
const ready = {};

export async function loadArt() {
  const loader = new THREE.TextureLoader();
  await Promise.all(Object.entries(ART).map(async ([name, url]) => {
    const t = await loader.loadAsync(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    ready[name] = t;
  }));
}

export const texture = (name) => ready[name];
export const sizeOf = (name) => [ready[name].image.width, ready[name].image.height];
