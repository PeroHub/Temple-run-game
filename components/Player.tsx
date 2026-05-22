
import React, { forwardRef, useState, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useKeyboardControls, Trail } from '@react-three/drei';
import { LANES, JUMP_FORCE, GRAVITY, GameStatus } from '../constants';
import { useGameStore } from '../store';
import { soundManager } from '../utils/soundManager';

interface PlayerProps {
  zPosition: number;
  onCollide: () => void;
}

const Player = forwardRef<THREE.Group, PlayerProps>(({ zPosition, onCollide }, ref) => {
  const [laneIndex, setLaneIndex] = useState(1); // 0=Left, 1=Center, 2=Right
  const [yPos, setYPos] = useState(0);
  const [yVel, setYVel] = useState(0);
  const [isJumping, setIsJumping] = useState(false);
  const [isSliding, setIsSliding] = useState(false);
  
  const status = useGameStore(s => s.status);
  const internalRef = useRef<THREE.Group>(null);

  // Sync forward ref
  useEffect(() => {
    if (typeof ref === 'function') ref(internalRef.current);
    else if (ref) ref.current = internalRef.current;
  }, [ref]);

  // Handle keyboard inputs
  useEffect(() => {
    if (status !== GameStatus.PLAYING) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') {
        setLaneIndex(prev => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        setLaneIndex(prev => Math.min(2, prev + 1));
      } else if ((e.key === 'ArrowUp' || e.key === 'w' || e.key === ' ') && !isJumping) {
        setYVel(JUMP_FORCE);
        setIsJumping(true);
        soundManager.playJump();
      } else if ((e.key === 'ArrowDown' || e.key === 's') && !isJumping) {
        setIsSliding(true);
        setTimeout(() => setIsSliding(false), 800);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, isJumping]);

  useFrame((_, delta) => {
    if (status !== GameStatus.PLAYING) return;

    // Smooth lane transition
    if (internalRef.current) {
      const targetX = LANES[laneIndex];
      internalRef.current.position.x = THREE.MathUtils.lerp(internalRef.current.position.x, targetX, 0.15);
      internalRef.current.position.z = zPosition;
    }

    // Jump Physics
    if (isJumping) {
      const newY = yPos + yVel * delta;
      const newVel = yVel + GRAVITY * delta;
      
      if (newY <= 0) {
        setYPos(0);
        setYVel(0);
        setIsJumping(false);
      } else {
        setYPos(newY);
        setYVel(newVel);
      }
    }

    if (internalRef.current) {
      internalRef.current.position.y = yPos;
    }
  });

  return (
    <group ref={internalRef}>
      {/* Player Model - Prototype Capsule */}
      <mesh castShadow position={[0, isSliding ? 0.4 : 1, 0]}>
        <capsuleGeometry args={[0.5, isSliding ? 0.4 : 1.5, 4, 8]} />
        <meshStandardMaterial color={isSliding ? "#facc15" : "#3b82f6"} metalness={0.6} roughness={0.2} />
      </mesh>
      
      {/* Visual Trail */}
      <Trail
        width={1.5}
        length={4}
        color={new THREE.Color("#3b82f6")}
        attenuation={(t) => t * t}
      />

      {/* Slide Visual */}
      {isSliding && (
        <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1, 2]} />
          <meshStandardMaterial transparent opacity={0.3} color="#facc15" />
        </mesh>
      )}
    </group>
  );
});

export default Player;
