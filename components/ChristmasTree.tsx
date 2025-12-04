
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Image, Instance, Instances } from '@react-three/drei';
import { TreeMorphState } from '../types';

interface ChristmasTreeProps {
  treeState: TreeMorphState;
  userImages: string[];
}

// Config constants
const TREE_HEIGHT = 7;
const TREE_BASE_RADIUS = 2.5;
const SCATTER_RADIUS = 6;
const PINE_NEEDLE_COUNT = 3000;
const FAIRY_LIGHT_COUNT = 200;
const GOLD_ORNAMENT_COUNT = 40;
const RED_ORNAMENT_COUNT = 35;

// Utility for dual position generation
const generatePositions = (count: number, isTreeTopWeighted = false) => {
  return Array.from({ length: count }, () => {
    // 1. Tree Position (Cone)
    const h = Math.random() * TREE_HEIGHT;
    const radius = (1 - h / TREE_HEIGHT) * TREE_BASE_RADIUS * (0.8 + Math.random() * 0.4);
    const angle = Math.random() * Math.PI * 2;
    const treePosition = new THREE.Vector3(
      Math.cos(angle) * radius,
      h,
      Math.sin(angle) * radius
    );
    if(isTreeTopWeighted && Math.random() > 0.5) {
        treePosition.y = TREE_HEIGHT * (0.8 + Math.random() * 0.2);
        const newRadius = (1 - treePosition.y / TREE_HEIGHT) * TREE_BASE_RADIUS;
        treePosition.x = Math.cos(angle) * newRadius;
        treePosition.z = Math.sin(angle) * newRadius;
    }


    // 2. Scatter Position (Sphere)
    const r = SCATTER_RADIUS * Math.cbrt(Math.random());
    const phi = Math.acos(2 * Math.random() - 1);
    const theta = Math.random() * 2 * Math.PI;
    const scatterPosition = new THREE.Vector3().setFromSphericalCoords(r, phi, theta).add(new THREE.Vector3(0, TREE_HEIGHT / 2, 0));

    return { treePosition, scatterPosition };
  });
};

const AnimatedElement: React.FC<{
  treePosition: THREE.Vector3;
  scatterPosition: THREE.Vector3;
  treeState: TreeMorphState;
  children: React.ReactNode;
}> = ({ treePosition, scatterPosition, treeState, children }) => {
  const ref = useRef<THREE.Group>(null!);

  useFrame((_, delta) => {
    const targetPosition = treeState === TreeMorphState.TREE_SHAPE ? treePosition : scatterPosition;
    ref.current.position.lerp(targetPosition, delta * 2.0);
  });

  return <group ref={ref}>{children}</group>;
};

const AnimatedInstance: React.FC<{
    treePosition: THREE.Vector3;
    scatterPosition: THREE.Vector3;
    treeState: TreeMorphState;
    color?: THREE.Color;
    isLight?: boolean;
}> = ({ treePosition, scatterPosition, treeState, color, isLight }) => {
    const ref = useRef<THREE.InstancedMesh>(null!);
    const randomFactor = useMemo(() => Math.random() * 10, []);

    useFrame(({ clock }, delta) => {
        const targetPosition = treeState === TreeMorphState.TREE_SHAPE ? treePosition : scatterPosition;
        ref.current.position.lerp(targetPosition, delta * 2.0);
        ref.current.updateMatrix();

        if (isLight && ref.current) {
            const intensity = (Math.sin(clock.elapsedTime * 2 + randomFactor) + 1) / 2 * 0.7 + 0.3;
            (ref.current.material as THREE.MeshStandardMaterial).emissiveIntensity = intensity;
        }
    });
    
    return <Instance ref={ref} color={color} />;
};


const ChristmasTree: React.FC<ChristmasTreeProps> = ({ treeState, userImages }) => {
  const needlePositions = useMemo(() => generatePositions(PINE_NEEDLE_COUNT), []);
  const lightPositions = useMemo(() => generatePositions(FAIRY_LIGHT_COUNT, true), []);
  const goldPositions = useMemo(() => generatePositions(GOLD_ORNAMENT_COUNT), []);
  const redPositions = useMemo(() => generatePositions(RED_ORNAMENT_COUNT), []);
  const photoPositions = useMemo(() => generatePositions(50), []); // Pre-generate for up to 50 photos

  return (
    <>
      {/* Pine Needles */}
      <Instances limit={PINE_NEEDLE_COUNT} range={PINE_NEEDLE_COUNT}>
        <boxGeometry args={[0.02, 0.2, 0.02]} />
        <meshStandardMaterial color="#00220c" roughness={0.5} />
        {needlePositions.map((pos, i) => (
          <AnimatedInstance key={i} {...pos} treeState={treeState} />
        ))}
      </Instances>

      {/* Fairy Lights */}
      <Instances limit={FAIRY_LIGHT_COUNT} range={FAIRY_LIGHT_COUNT}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial emissive="#ffdd77" color="#ffdd77" emissiveIntensity={1} />
        {lightPositions.map((pos, i) => (
          <AnimatedInstance key={i} {...pos} treeState={treeState} isLight />
        ))}
      </Instances>
      
      {/* Gold Ornaments */}
      {goldPositions.map((pos, i) => (
        <AnimatedElement key={`gold-${i}`} {...pos} treeState={treeState}>
          <mesh>
            <sphereGeometry args={[0.15, 32, 32]} />
            <meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.1} />
          </mesh>
        </AnimatedElement>
      ))}

      {/* Red Velvet Ornaments */}
      {redPositions.map((pos, i) => (
        <AnimatedElement key={`red-${i}`} {...pos} treeState={treeState}>
          <mesh>
            <sphereGeometry args={[0.2, 32, 32]} />
            <meshPhysicalMaterial
              color="#5e0000"
              roughness={0.9}
              metalness={0.1}
              clearcoat={0.3}
              clearcoatRoughness={0.3}
            />
          </mesh>
        </AnimatedElement>
      ))}

       {/* User Photos */}
        {userImages.map((src, i) => (
            i < photoPositions.length &&
            <AnimatedElement key={`photo-${i}`} {...photoPositions[i]} treeState={treeState}>
                <group rotation={[0, Math.random() * Math.PI, 0]}>
                    <mesh position={[0,0,-0.01]}>
                        <planeGeometry args={[0.8, 0.96]} />
                        <meshStandardMaterial color="white" />
                    </mesh>
                    <Image url={src} scale={[0.75, 0.75]} position={[0, 0.03, 0]} />
                </group>
            </AnimatedElement>
        ))}

        {/* Tree Topper Star */}
        <AnimatedElement treePosition={new THREE.Vector3(0, TREE_HEIGHT + 0.3, 0)} scatterPosition={new THREE.Vector3(0, TREE_HEIGHT + 3, 0)} treeState={treeState}>
            <mesh>
                <coneGeometry args={[0.4, 0.8, 4]} />
                <meshStandardMaterial color="#ffee00" metalness={0.9} roughness={0.2} emissive="#ffee00" emissiveIntensity={0.5} />
            </mesh>
        </AnimatedElement>
    </>
  );
};

export default ChristmasTree;
