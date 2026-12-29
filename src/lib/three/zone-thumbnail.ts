"use client";

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import { renderThumbnail } from "@/lib/three/prepare-model";

/**
 * Saca una miniatura nueva del GLB con cada parte pintada del color de su zona (material → hex).
 * Corre en el navegador del admin al guardar, para que las cards muestren los colores elegidos.
 */
export async function renderZoneThumbnail(glbUrl: string, materialColors: Record<string, string>): Promise<Blob> {
  const gltf = await new GLTFLoader().loadAsync(glbUrl);
  gltf.scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      const hex = m?.name ? materialColors[m.name] : undefined;
      if (hex && (m as THREE.MeshStandardMaterial).color) (m as THREE.MeshStandardMaterial).color.set(hex);
    }
  });
  const scene = new THREE.Scene();
  scene.add(gltf.scene);
  return renderThumbnail(scene);
}
