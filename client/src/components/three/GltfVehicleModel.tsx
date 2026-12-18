import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface GltfVehicleModelProps {
  url: string;
  targetSize?: number;
  lowDetail?: boolean;
}

/**
 * Loads a real .glb / .gltf 3D vehicle model, auto-centers it on the studio floor,
 * normalizes its scale so Bolero, Eicher, and Heavy Lorry sit at consistent proportions,
 * and configures shadows for crisp PBR lighting.
 */
export function GltfVehicleModel({
  url,
  targetSize = 5.4,
  lowDetail = false,
}: GltfVehicleModelProps) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = targetSize / maxDim;
    clone.scale.setScalar(scale);

    // Recompute bounds after scaling so tyres rest cleanly on y = 0
    const scaledBox = new THREE.Box3().setFromObject(clone);
    const scaledCenter = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);
    clone.position.set(-scaledCenter.x, -scaledBox.min.y, -scaledCenter.z);

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = !lowDetail;
        mesh.receiveShadow = !lowDetail;
      }
    });

    return clone;
  }, [scene, targetSize, lowDetail]);

  useEffect(() => {
    return () => {
      normalized.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
        }
      });
    };
  }, [normalized]);

  return <primitive object={normalized} />;
}
