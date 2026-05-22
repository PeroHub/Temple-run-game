
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sky, Stars, Loader } from '@react-three/drei';
import Scene from './components/Scene';
import AudioManager from './components/AudioManager';
import HUD from './components/UI/HUD';
import Overlay from './components/UI/Overlay';
import { useGameStore } from './store';

const App: React.FC = () => {
  const status = useGameStore((state) => state.status);

  return (
    <div className="w-full h-screen bg-slate-900 relative">
      <Suspense fallback={null}>
        <Canvas
          shadows
          camera={{ position: [0, 5, 10], fov: 60 }}
          dpr={[1, 2]}
        >
          <color attach="background" args={['#050505']} />
          
          {/* Lighting & Environment */}
          <ambientLight intensity={0.4} />
          <hemisphereLight intensity={0.6} color="#3b82f6" groundColor="#000000" />
          <directionalLight
            position={[10, 20, 10]}
            intensity={1.5}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-camera-far={100}
            shadow-camera-left={-20}
            shadow-camera-right={20}
            shadow-camera-top={20}
            shadow-camera-bottom={-20}
          />
          <Sky distance={450000} sunPosition={[0, 1, 0]} inclination={0} azimuth={0.25} />
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          
          <Scene />
          <AudioManager />
        </Canvas>
      </Suspense>

      {/* UI Overlays */}
      <HUD />
      <Overlay status={status} />
      
      <Loader />
    </div>
  );
};

export default App;
