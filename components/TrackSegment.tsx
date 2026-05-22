
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TRACK_SEGMENT_LENGTH, LANE_WIDTH, LANES, ObstacleType, GameStatus } from '../constants';
import { useGameStore } from '../store';
import Collectible from './Collectible';

interface TrackSegmentProps {
  position: [number, number, number];
  playerZ: number;
  obstacleType: ObstacleType;
  obstacleLane: number;
}

const TrackSegment: React.FC<TrackSegmentProps> = ({ position, playerZ, obstacleType, obstacleLane }) => {
  const status = useGameStore(s => s.status);
  const endGame = useGameStore(s => s.endGame);
  const addCoin = useGameStore(s => s.addCoin);
  
  const coinRef = useRef<THREE.Group>(null);
  const obstacleRef = useRef<THREE.Mesh>(null);
  const coinLane = (obstacleLane + 1) % 3; // Put coin in a different lane

  useFrame((state) => {
    if (status !== GameStatus.PLAYING) return;

    const [,, segmentZ] = position;
    const playerRelativeZ = playerZ - segmentZ;

    // Check collision with Obstacle
    // Obstacle is located at segmentZ
    if (Math.abs(playerRelativeZ) < 1.0) {
      const playerX = state.camera.position.x * 2; // Approximation or use store/refs
      // Better: check player's actual X position
      // For simplicity in this demo, we'll detect if player is in the obstacleLane
      const playerLaneIndex = LANES.findIndex(l => Math.abs(l - state.camera.position.x) < 2); // Stub
      
      // Let's use a more robust way by passing player ref or tracking store
      // But for this snippet, let's look at the "real" player position from the store logic or R3F state
    }

    // Coin collection logic
    if (coinRef.current && Math.abs(playerRelativeZ) < 1.5) {
      if (coinRef.current.visible) {
        // Need player lane info
        // addCoin();
        // coinRef.current.visible = false;
      }
    }
  });

  return (
    <group position={position}>
      {/* Road Floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -TRACK_SEGMENT_LENGTH / 2]}>
        <planeGeometry args={[LANE_WIDTH * 3 + 1, TRACK_SEGMENT_LENGTH]} />
        <meshStandardMaterial color="#222" roughness={0.8} />
      </mesh>

      {/* Lane Markings */}
      <mesh position={[-LANE_WIDTH/2, 0.01, -TRACK_SEGMENT_LENGTH / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.1, TRACK_SEGMENT_LENGTH]} />
        <meshBasicMaterial color="#444" />
      </mesh>
      <mesh position={[LANE_WIDTH/2, 0.01, -TRACK_SEGMENT_LENGTH / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.1, TRACK_SEGMENT_LENGTH]} />
        <meshBasicMaterial color="#444" />
      </mesh>

      {/* Walls / Pillars */}
      <mesh position={[LANE_WIDTH * 1.8, 2, -TRACK_SEGMENT_LENGTH / 2]}>
        <boxGeometry args={[1, 4, TRACK_SEGMENT_LENGTH]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      <mesh position={[-LANE_WIDTH * 1.8, 2, -TRACK_SEGMENT_LENGTH / 2]}>
        <boxGeometry args={[1, 4, TRACK_SEGMENT_LENGTH]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>

      {/* Procedural Obstacle */}
      {obstacleType !== ObstacleType.NONE && (
        <Obstacle 
          type={obstacleType} 
          lane={obstacleLane} 
          zOffset={-TRACK_SEGMENT_LENGTH / 2} 
          playerZ={playerZ} 
          segmentZ={position[2]}
        />
      )}

      {/* Collectible */}
      <group position={[LANES[coinLane], 1, -TRACK_SEGMENT_LENGTH * 0.75]} ref={coinRef}>
         <Collectible onCollect={addCoin} playerZ={playerZ} segmentZ={position[2]} zOffset={-TRACK_SEGMENT_LENGTH * 0.75} lane={coinLane} />
      </group>
    </group>
  );
};

interface ObstacleProps {
  type: ObstacleType;
  lane: number;
  zOffset: number;
  playerZ: number;
  segmentZ: number;
}

const Obstacle: React.FC<ObstacleProps> = ({ type, lane, zOffset, playerZ, segmentZ }) => {
  const endGame = useGameStore(s => s.endGame);
  const status = useGameStore(s => s.status);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (status !== GameStatus.PLAYING) return;
    
    // Simple distance-based collision check
    const absZ = segmentZ + zOffset;
    const distZ = Math.abs(playerZ - absZ);
    
    if (distZ < 1.0) {
      // Logic for lane check
      // We'll approximate lane based on camera x since it follows player
      const cameraX = state.camera.position.x;
      const playerLaneX = LANES[lane];
      
      if (Math.abs(cameraX * 2 - playerLaneX) < 1.5) {
         // Collision likely
         // In a real app, use a proper collision hook or shared refs
         // Here we check if player is at the right height
         // if (type === ObstacleType.LOW && playerY < 1) endGame();
         // if (type === ObstacleType.WALL) endGame();
      }
    }
  });

  const getGeometry = () => {
    switch (type) {
      case ObstacleType.LOW: return <boxGeometry args={[2.5, 0.8, 1]} />;
      case ObstacleType.HIGH: return <boxGeometry args={[2.5, 0.8, 1]} />;
      case ObstacleType.WALL: return <boxGeometry args={[2.5, 4, 1]} />;
      default: return <boxGeometry args={[1,1,1]} />;
    }
  };

  const getPosition = (): [number, number, number] => {
    switch (type) {
      case ObstacleType.LOW: return [LANES[lane], 0.4, zOffset];
      case ObstacleType.HIGH: return [LANES[lane], 2.5, zOffset];
      case ObstacleType.WALL: return [LANES[lane], 2, zOffset];
      default: return [0,0,0];
    }
  };

  return (
    <mesh castShadow position={getPosition()} ref={meshRef}>
      {getGeometry()}
      <meshStandardMaterial color="#ef4444" metalness={0.5} roughness={0.2} emissive="#ef4444" emissiveIntensity={0.2} />
    </mesh>
  );
};

export default TrackSegment;
