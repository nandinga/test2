
import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import Scene from './components/Scene';
import UI from './components/UI';
import { TreeMorphState } from './types';

export default function App() {
  const [treeState, setTreeState] = useState<TreeMorphState>(TreeMorphState.SCATTERED);
  const [userImages, setUserImages] = useState<string[]>([]);

  const LoadingFallback = () => (
    <div className="w-full h-full flex justify-center items-center text-white bg-black">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-yellow-500 mx-auto mb-4"></div>
        <p className="text-lg text-yellow-200 tracking-wider">Conjuring Christmas Magic...</p>
      </div>
    </div>
  );

  return (
    <div className="relative w-screen h-screen bg-black">
      <Suspense fallback={<LoadingFallback />}>
        <Canvas
          camera={{ position: [0, 2, 12], fov: 60 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          dpr={[1, 2]}
        >
          <Scene treeState={treeState} userImages={userImages} />
        </Canvas>
        <UI 
          treeState={treeState} 
          setTreeState={setTreeState} 
          onImageUpload={(imageBase64) => setUserImages(prev => [...prev, imageBase64])} 
        />
      </Suspense>
    </div>
  );
}
