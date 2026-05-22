
import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LANES, GameStatus } from '../constants';
import { soundManager } from '../utils/soundManager';

interface CollectibleProps {
  onCollect: () => void;
  playerZ: number;
  segmentZ: number;
  zOffset: number;
  lane: number;
}

const Collectible: React.FC<CollectibleProps> = ({ onCollect, playerZ, segmentZ, zOffset, lane }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [collected, setCollected] = useState(false);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 3;
    }

    if (!collected) {
      const absZ = segmentZ + zOffset;
      const distZ = Math.abs(playerZ - absZ);
      
      if (distZ < 1.5) {
        // Simple lane matching
        const cameraX = state.camera.position.x;
        if (Math.abs(cameraX * 2 - LANES[lane]) < 1.5) {
          setCollected(true);
          soundManager.playCoin();
          onCollect();
        }
      }
    }
  });

  if (collected) return null;

  return (
    // Fix: Moved rotation from cylinderGeometry to mesh to fix the TypeScript error.
    <mesh castShadow ref={meshRef} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.4, 0.4, 0.1, 16]} />
      <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.1} emissive="#fbbf24" emissiveIntensity={0.5} />
    </mesh>
  );
};

export default Collectible;
