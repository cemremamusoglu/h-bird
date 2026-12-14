import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * 3D Anatomical Stylized Finger model
 * Smoothly slides into the H-bird Pocket finger slot.
 */
export default function ProceduralFinger({ isInserted = true }) {
  const fingerGroupRef = useRef();
  const targetZ = isInserted ? 0.35 : 2.5;

  useFrame((_, delta) => {
    if (fingerGroupRef.current) {
      fingerGroupRef.current.position.z = THREE.MathUtils.damp(
        fingerGroupRef.current.position.z,
        targetZ,
        7,
        delta
      );
    }
  });

  return (
    <group ref={fingerGroupRef} position={[0, -0.05, 2.5]}>
      {/* Main Finger Body (Distal & Intermediate Phalanx) */}
      <mesh position={[0, 0, -0.4]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <capsuleGeometry args={[0.34, 1.4, 16, 32]} />
        <meshStandardMaterial
          color="#e0a480"
          roughness={0.65}
          metalness={0.05}
        />
      </mesh>

      {/* Fingertip rounded cap */}
      <mesh position={[0, 0, -1.05]} castShadow receiveShadow>
        <sphereGeometry args={[0.33, 24, 24]} />
        <meshStandardMaterial
          color="#d99974"
          roughness={0.6}
        />
      </mesh>

      {/* Fingernail Plate */}
      <mesh position={[0, 0.27, -0.85]} rotation={[-0.1, 0, 0]} castShadow>
        <boxGeometry args={[0.38, 0.05, 0.42]} />
        <meshStandardMaterial
          color="#fce7df"
          roughness={0.25}
          metalness={0.1}
        />
      </mesh>

      {/* Proximal finger extension (hand side) */}
      <mesh position={[0, 0.05, 0.7]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.38, 1.2, 16, 32]} />
        <meshStandardMaterial
          color="#d49572"
          roughness={0.7}
        />
      </mesh>

      {/* Optical Sensor Red Glow onto finger pad when measuring */}
      <pointLight
        position={[0, -0.25, -0.5]}
        color="#ef4444"
        intensity={1.5}
        distance={1.2}
      />
    </group>
  );
}
