import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import OledScreen3D from './OledScreen3D';
import ProceduralFinger from './ProceduralFinger';

/**
 * 3D H-bird Pocket Device Component
 * Modeled according to Page 3 of H-bird_1_Ilerleme_Raporu.pdf.
 */
function DeviceModel({
  isPoweredOn,
  isMeasuring,
  measurementProgress,
  latestMeasurement,
  simulationMode,
  batteryLevel,
  isConnected,
  isClipOpen,
  isFingerInserted,
  onButtonClick
}) {
  const upperShellRef = useRef();
  const buttonCapRef = useRef();
  const [buttonPressed, setButtonPressed] = useState(false);

  // Animate the upper clip opening/closing around rear pivot
  useFrame((_, delta) => {
    if (upperShellRef.current) {
      const targetRotX = isClipOpen ? -0.28 : 0;
      upperShellRef.current.rotation.x = THREE.MathUtils.damp(
        upperShellRef.current.rotation.x,
        targetRotX,
        8,
        delta
      );
    }

    if (buttonCapRef.current) {
      const targetY = buttonPressed ? 0.35 : 0.42;
      buttonCapRef.current.position.y = THREE.MathUtils.damp(
        buttonCapRef.current.position.y,
        targetY,
        15,
        delta
      );
    }
  });

  const handleButtonPress = (e) => {
    e.stopPropagation();
    setButtonPressed(true);
    setTimeout(() => setButtonPressed(false), 200);
    if (onButtonClick) onButtonClick();
  };

  return (
    <group position={[0, 0, 0]}>
      {/* ========================================================
          1. LOWER BODY (Medical Sky-Blue Shell & Silicone Cradle)
          ======================================================== */}
      <group position={[0, -0.35, 0]}>
        {/* Main Light Blue Lower Shell */}
        <RoundedBox args={[1.5, 0.6, 2.5]} radius={0.25} smoothness={8} castShadow receiveShadow>
          <meshStandardMaterial
            color="#38bdf8"
            roughness={0.25}
            metalness={0.05}
          />
        </RoundedBox>

        {/* Lower Ergonomic Gripping Ribs / Underside Bevel */}
        <mesh position={[0, -0.32, 0]} receiveShadow>
          <boxGeometry args={[1.2, 0.05, 1.8]} />
          <meshStandardMaterial color="#0284c7" roughness={0.4} />
        </mesh>

        {/* Lower Black Silicone Finger Cradle */}
        <RoundedBox args={[1.2, 0.22, 1.9]} radius={0.1} smoothness={4} position={[0, 0.2, 0.2]}>
          <meshStandardMaterial color="#1e293b" roughness={0.8} />
        </RoundedBox>

        {/* Lower Optical Sensor Window (Photodetector) */}
        <mesh position={[0, 0.32, -0.1]}>
          <cylinderGeometry args={[0.12, 0.12, 0.03, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.5} />
        </mesh>

        {/* Rear Hinge Anchor Left & Right */}
        <mesh position={[-0.6, 0.35, -1.1]} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 0.12, 16]} rotation={[0, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#0284c7" roughness={0.3} />
        </mesh>
        <mesh position={[0.6, 0.35, -1.1]} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 0.12, 16]} rotation={[0, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#0284c7" roughness={0.3} />
        </mesh>

        {/* Rear Metallic Pivot Pin */}
        <mesh position={[0, 0.35, -1.1]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 1.45, 16]} rotation={[0, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.15} />
        </mesh>

        {/* Internal Torsion Spring Coils */}
        <mesh position={[0, 0.35, -1.1]}>
          <torusGeometry args={[0.14, 0.03, 12, 24]} />
          <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {/* ========================================================
          2. UPPER SHELL (White Curved Enclosure, Screen & Button)
          Pivots around rear hinge point: (0, 0.0, -1.1)
          ======================================================== */}
      <group position={[0, 0.0, -1.1]}>
        <group ref={upperShellRef}>
          {/* Offset children so pivot origin sits at rear hinge */}
          <group position={[0, 0.35, 1.1]}>
            {/* Main White Curved Upper Housing */}
            <RoundedBox args={[1.5, 0.65, 2.5]} radius={0.28} smoothness={8} castShadow receiveShadow>
              <meshPhysicalMaterial
                color="#ffffff"
                roughness={0.18}
                metalness={0.02}
                clearcoat={0.3}
                clearcoatRoughness={0.1}
              />
            </RoundedBox>

            {/* Upper Black Silicone Pad (Interior Roof) */}
            <RoundedBox args={[1.2, 0.22, 1.9]} radius={0.1} smoothness={4} position={[0, -0.22, 0.2]}>
              <meshStandardMaterial color="#1e293b" roughness={0.8} />
            </RoundedBox>

            {/* Red Optical LED Emitter Window (Top Sensor) */}
            <mesh position={[0, -0.34, -0.1]}>
              <cylinderGeometry args={[0.14, 0.14, 0.04, 16]} />
              <meshStandardMaterial
                color="#ef4444"
                emissive="#ef4444"
                emissiveIntensity={isMeasuring ? 2.5 : 0.4}
              />
            </mesh>

            {/* Front Arched Finger Entrance Opening Trim */}
            <mesh position={[0, -0.1, 1.25]}>
              <boxGeometry args={[1.3, 0.15, 0.05]} />
              <meshStandardMaterial color="#0f172a" roughness={0.9} />
            </mesh>

            {/* H-bird Logo & Branding on White Upper Shell */}
            <group position={[0, 0.34, -0.75]}>
              {/* Blue Bird Graphic Badge */}
              <mesh position={[-0.32, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.26, 0.26]} />
                <meshBasicMaterial color="#0284c7" transparent opacity={0.95} />
              </mesh>
              {/* Text Brand "H-bird" */}
              <mesh position={[0.15, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.65, 0.22]} />
                <meshBasicMaterial color="#0369a1" />
              </mesh>
            </group>

            {/* ====================================================
                3. OLED SCREEN FRAME & GLASS
                ==================================================== */}
            <group position={[0, 0.34, 0.05]}>
              {/* Recessed Glossy Black OLED Bezel */}
              <RoundedBox args={[1.22, 0.04, 1.15]} radius={0.08} smoothness={4}>
                <meshStandardMaterial color="#020617" roughness={0.1} metalness={0.3} />
              </RoundedBox>

              {/* Protective Screen Glass Overlay */}
              <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[1.18, 1.1]} />
                <meshPhysicalMaterial
                  color="#000000"
                  roughness={0.05}
                  metalness={0.2}
                  transmission={0.4}
                  thickness={0.05}
                />
              </mesh>

              {/* Interactive OLED Screen Content Rendered in 3D Space */}
              <Html
                transform
                distanceFactor={1.9}
                position={[0, 0.035, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                className="oled-3d-screen-wrapper"
              >
                <OledScreen3D
                  isPoweredOn={isPoweredOn}
                  isMeasuring={isMeasuring}
                  progress={measurementProgress}
                  measurement={latestMeasurement}
                  mode={simulationMode}
                  batteryLevel={batteryLevel}
                  isConnected={isConnected}
                  onButtonClick={handleButtonPress}
                />
              </Html>
            </group>

            {/* ====================================================
                4. CIRCULAR BLUE PHYSICAL BUTTON
                Tactile button at the front of the top shell
                ==================================================== */}
            <group
              position={[0, 0.42, 0.88]}
              onClick={handleButtonPress}
              onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
              onPointerOut={(e) => { e.stopPropagation(); document.body.style.cursor = 'default'; }}
            >
              {/* Button Outer Chrome/Blue Bezel Ring */}
              <mesh position={[0, -0.05, 0]}>
                <cylinderGeometry args={[0.26, 0.28, 0.08, 32]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.2} />
              </mesh>

              {/* Button Push Cap (Vibrant Medical Blue) — ref tracked for press animation */}
              <mesh ref={buttonCapRef} castShadow receiveShadow>
                <cylinderGeometry args={[0.22, 0.22, 0.1, 32]} />
                <meshStandardMaterial
                  color={buttonPressed ? '#0369a1' : '#0284c7'}
                  roughness={0.3}
                  metalness={0.1}
                />
              </mesh>

              {/* Subtle Power / Start Icon on Button */}
              <mesh position={[0, 0.052, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.07, 0.1, 24]} />
                <meshBasicMaterial color="#ffffff" opacity={0.85} transparent />
              </mesh>
            </group>
          </group>
        </group>
      </group>

      {/* ========================================================
          5. VIRTUAL FINGER (Slide in/out animation)
          ======================================================== */}
      <ProceduralFinger isInserted={isFingerInserted} />
    </group>
  );
}

/**
 * Camera controller helper for preset angles
 */
function CameraRig({ viewPreset = 'isometric' }) {
  const controlsRef = useRef();

  useEffect(() => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;

    let targetPos = [3.2, 2.8, 3.2];
    if (viewPreset === 'front') targetPos = [0, 0.8, 3.6];
    else if (viewPreset === 'side') targetPos = [3.8, 0.6, 0.0];
    else if (viewPreset === 'top') targetPos = [0, 4.2, 0.1];
    else if (viewPreset === 'isometric') targetPos = [3.0, 2.5, 3.0];

    controls.object.position.set(...targetPos);
    controls.target.set(0, 0, 0);
    controls.update();
  }, [viewPreset]);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={true}
      enableZoom={true}
      minDistance={1.8}
      maxDistance={8.5}
      maxPolarAngle={Math.PI / 2 + 0.1}
      dampingFactor={0.06}
      makeDefault
    />
  );
}

/**
 * Main 3D Canvas Container Component
 */
export default function HbirdPocket3DCanvas({
  isPoweredOn = true,
  isMeasuring = false,
  measurementProgress = 0,
  latestMeasurement = null,
  simulationMode = 'normal',
  batteryLevel = 87,
  isConnected = true,
  isClipOpen = false,
  isFingerInserted = true,
  viewPreset = 'isometric',
  onButtonClick
}) {
  return (
    <div className="hbird-3d-canvas-container">
      <Canvas
        shadows
        camera={{ position: [3.0, 2.5, 3.0], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
      >
        {/* Studio Lighting Setup */}
        <ambientLight intensity={0.7} />
        <directionalLight
          position={[5, 8, 5]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={0.5}
          shadow-camera-far={20}
        />
        <directionalLight position={[-4, 3, -3]} intensity={0.4} color="#bae6fd" />
        <pointLight position={[0, 4, 0]} intensity={0.5} />

        {/* 3D H-bird Pocket Device */}
        <DeviceModel
          isPoweredOn={isPoweredOn}
          isMeasuring={isMeasuring}
          measurementProgress={measurementProgress}
          latestMeasurement={latestMeasurement}
          simulationMode={simulationMode}
          batteryLevel={batteryLevel}
          isConnected={isConnected}
          isClipOpen={isClipOpen}
          isFingerInserted={isFingerInserted}
          onButtonClick={onButtonClick}
        />

        {/* Soft Floor Contact Shadow */}
        <ContactShadows
          position={[0, -0.8, 0]}
          opacity={0.45}
          scale={7}
          blur={1.8}
          far={3}
        />

        {/* Orbit Controls & Camera Preset Rig */}
        <CameraRig viewPreset={viewPreset} />
      </Canvas>
    </div>
  );
}
