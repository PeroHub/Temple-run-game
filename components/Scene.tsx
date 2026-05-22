
import React, { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import Player from './Player';
import TrackManager from './TrackManager';
import { useGameStore } from '../store';
import { GameStatus, PLAYER_SPEED_INC } from '../constants';
import { soundManager } from '../utils/soundManager';

const Scene: React.FC = () => {
  const status = useGameStore((state) => state.status);
  const speed = useGameStore((state) => state.speed);
  const updateDistance = useGameStore((state) => state.updateDistance);
  const increaseSpeed = useGameStore((state) => state.increaseSpeed);
  const endGame = useGameStore((state) => state.endGame);

  const playerRef = useRef<THREE.Group>(null);
  const [playerPositionZ, setPlayerPositionZ] = useState(0);

  useEffect(() => {
    if (status === GameStatus.GAMEOVER) {
      soundManager.playGameOver();
    }
  }, [status]);

  useFrame((state, delta) => {
    if (status !== GameStatus.PLAYING) return;

    // Movement: Player always moves forward along Z
    const distanceDelta = speed * delta;
    setPlayerPositionZ((prev) => prev - distanceDelta);
    updateDistance(distanceDelta);
    increaseSpeed(PLAYER_SPEED_INC * delta);

    // Smooth camera follow
    if (playerRef.current) {
      const p = playerRef.current.position;
      state.camera.position.lerp(new THREE.Vector3(p.x * 0.5, p.y + 4.5, p.z + 8), 0.1);
      state.camera.lookAt(p.x * 0.2, p.y + 1, p.z - 5);
    }
  });

  return (
    <group>
      <Player ref={playerRef} zPosition={playerPositionZ} onCollide={endGame} />
      <TrackManager playerZ={playerPositionZ} />
      
      {/* Fog for depth */}
      <fog attach="fog" args={['#050505', 10, 100]} />
    </group>
  );
};

export default Scene;
