import React, { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { soundManager } from '../utils/soundManager';

const AudioManager: React.FC = () => {
  const { camera } = useThree();

  useEffect(() => {
    // Instantiate AudioListener
    const listener = new THREE.AudioListener();
    camera.add(listener);

    // Initialize soundManager with listener
    soundManager.init(listener);

    return () => {
      // Clean up when unmounted (remove listener from camera)
      camera.remove(listener);
    };
  }, [camera]);

  return null;
};

export default AudioManager;
