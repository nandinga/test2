
import React, { useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, GodRays } from '@react-three/postprocessing';
import { TreeMorphState } from '../types';
import ChristmasTree from './ChristmasTree';
import { Mesh } from 'three';

interface SceneProps {
  treeState: TreeMorphState;
  userImages: string[];
}

const Scene: React.FC<SceneProps> = ({ treeState, userImages }) => {
  const godRaysSourceRef = useRef<Mesh>(null!);

  return (
    <>
      <color attach="background" args={['#010400']} />
      <fog attach="fog" args={['#010400', 10, 25]} />

      <ambientLight color="#ffc080" intensity={0.3} />
      <pointLight position={[0, 7.5, 0]} intensity={1.5} color="#ffdf8c" distance={20} decay={1.5} />
      <directionalLight position={[-10, 10, 5]} intensity={0.2} color="#ffecd1" />

      {/* This mesh is the source for the GodRays */}
      <mesh ref={godRaysSourceRef} position={[0, 7.2, 0]}>
        <sphereGeometry args={[0.2, 32, 32]} />
        <meshBasicMaterial color="#ffee00" />
      </mesh>

      <ChristmasTree treeState={treeState} userImages={userImages} />
      
      <EffectComposer>
        <Bloom luminanceThreshold={0.3} luminanceSmoothing={0.9} height={300} intensity={1.2} />
        <GodRays
          sun={godRaysSourceRef}
          blendFunction={2} // ADD
          samples={60}
          density={0.97}
          decay={0.97}
          weight={0.6}
          exposure={0.4}
        />
      </EffectComposer>

      <OrbitControls
        minDistance={5}
        maxDistance={20}
        autoRotate
        autoRotateSpeed={0.1}
        enablePan={false}
        maxPolarAngle={Math.PI / 1.8}
      />
    </>
  );
};

export default Scene;
