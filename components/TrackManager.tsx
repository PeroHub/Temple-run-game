
import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import TrackSegment from './TrackSegment';
import { TRACK_SEGMENT_LENGTH, INITIAL_SEGMENTS, MAX_SEGMENTS, ObstacleType } from '../constants';

interface SegmentData {
  id: string;
  z: number;
  type: 'straight' | 'obstacle' | 'turn';
  obstacleType: ObstacleType;
  obstacleLane: number;
}

const TrackManager: React.FC<{ playerZ: number }> = ({ playerZ }) => {
  const [segments, setSegments] = useState<SegmentData[]>([]);
  const lastZ = useRef(0);

  // Initial segments
  useEffect(() => {
    const initial: SegmentData[] = [];
    for (let i = 0; i < INITIAL_SEGMENTS; i++) {
      const z = -i * TRACK_SEGMENT_LENGTH;
      initial.push({
        id: Math.random().toString(),
        z,
        type: i < 3 ? 'straight' : 'obstacle',
        obstacleType: i < 3 ? ObstacleType.NONE : (Math.random() > 0.5 ? ObstacleType.LOW : ObstacleType.WALL),
        obstacleLane: Math.floor(Math.random() * 3)
      });
      lastZ.current = z;
    }
    setSegments(initial);
  }, []);

  // Update segments as player moves
  useEffect(() => {
    if (segments.length === 0) return;

    // Check if we need to remove old and add new
    const firstSegment = segments[0];
    if (playerZ < firstSegment.z - TRACK_SEGMENT_LENGTH) {
      setSegments(prev => {
        const next = [...prev.slice(1)];
        const newZ = lastZ.current - TRACK_SEGMENT_LENGTH;
        
        // Randomize next segment difficulty
        const rand = Math.random();
        let obsType = ObstacleType.NONE;
        if (rand > 0.4) obsType = ObstacleType.LOW;
        if (rand > 0.7) obsType = ObstacleType.WALL;
        if (rand > 0.9) obsType = ObstacleType.HIGH;

        next.push({
          id: Math.random().toString(),
          z: newZ,
          type: 'obstacle',
          obstacleType: obsType,
          obstacleLane: Math.floor(Math.random() * 3)
        });
        lastZ.current = newZ;
        return next;
      });
    }
  }, [playerZ, segments]);

  return (
    <group>
      {segments.map((s) => (
        <TrackSegment 
          key={s.id} 
          position={[0, 0, s.z]} 
          playerZ={playerZ}
          obstacleType={s.obstacleType}
          obstacleLane={s.obstacleLane}
        />
      ))}
    </group>
  );
};

export default TrackManager;
