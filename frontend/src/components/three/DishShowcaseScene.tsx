'use client';

import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Lightformer, OrbitControls, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { SceneErrorBoundary, useWebGLSupport } from './WebGLGuard';

function SignatureDishModel({ imageUrl }: { imageUrl: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const tex = useTexture(imageUrl);
  tex.colorSpace = THREE.SRGBColorSpace;

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y += delta * 0.18;
    groupRef.current.position.y = Math.sin(t * 0.9) * 0.05;
  });

  return (
    <group ref={groupRef}>
      {/* Matte White & Forest Sage ceramic pedestal base */}
      <mesh position={[0, -0.38, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.25, 0.28, 64]} />
        <meshPhysicalMaterial color="#354A35" roughness={0.42} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <cylinderGeometry args={[1.62, 1.52, 0.09, 64]} />
        <meshPhysicalMaterial color="#E5E8CE" roughness={0.35} metalness={0.06} />
      </mesh>

      {/* Main handcrafted stoneware serving vessel */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.48, 1.08, 0.5, 64]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          roughness={0.26}
          metalness={0.05}
          clearcoat={0.4}
          clearcoatRoughness={0.2}
        />
      </mesh>

      {/* Sage-brass inner rim */}
      <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[1.45, 0.06, 16, 64]} />
        <meshPhysicalMaterial color="#789575" roughness={0.34} metalness={0.28} />
      </mesh>

      {/* Naturally colourful food photo surface sitting cleanly above the bowl top */}
      <mesh position={[0, 0.318, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.4, 64]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>

      {/* Subtle orbiting leaf accent */}
      <Float speed={1.4} rotationIntensity={0.22} floatIntensity={0.28}>
        <mesh position={[1.82, 0.55, 0.35]} rotation={[0.6, 0.3, 0.9]}>
          <sphereGeometry args={[0.14, 16, 12]} />
          <meshStandardMaterial color="#4B6A42" roughness={0.5} />
        </mesh>
      </Float>
      <Float speed={1.1} rotationIntensity={0.18} floatIntensity={0.24}>
        <mesh position={[-1.78, 0.38, -0.25]} rotation={[0.2, 0.7, -0.5]}>
          <capsuleGeometry args={[0.055, 0.34, 6, 12]} />
          <meshPhysicalMaterial color="#A8231C" roughness={0.28} clearcoat={0.55} />
        </mesh>
      </Float>
    </group>
  );
}

export function DishShowcaseScene({
  imageUrl,
  dishName,
}: {
  imageUrl: string;
  dishName: string;
}) {
  const { supported, reducedMotion, checked } = useWebGLSupport();

  const fallback = (
    <div className="relative mx-auto aspect-square w-full max-w-[380px]">
      <img
        src={imageUrl}
        alt={dishName}
        className="food-photo h-full w-full rounded-full border-8 border-[#FFFFFF] object-cover shadow-2xl"
      />
    </div>
  );

  if (!checked || !supported || reducedMotion) {
    return fallback;
  }

  return (
    <SceneErrorBoundary fallback={fallback}>
      <div className="relative h-[360px] w-full sm:h-[430px]">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 2.35, 3.9], fov: 36 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.7} color="#FFFFFF" />
          <directionalLight position={[4, 7, 4]} intensity={1.5} castShadow color="#FFF8EC" />
          <directionalLight position={[-4, 2, -3]} intensity={0.6} color="#D4DFCE" />
          <Environment resolution={128} frames={1}>
            <Lightformer form="ring" intensity={1.4} position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={8} />
          </Environment>
          <Suspense fallback={null}>
            <SignatureDishModel key={imageUrl} imageUrl={imageUrl} />
            <ContactShadows
              position={[0, -0.58, 0]}
              opacity={0.28}
              scale={5.5}
              blur={2.2}
              color="#354A35"
            />
          </Suspense>
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            maxPolarAngle={Math.PI / 2.2}
            minPolarAngle={Math.PI / 5}
          />
        </Canvas>
        <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#354A35]/80 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#E5E8CE] backdrop-blur-xs">
          Drag to rotate 3D bowl
        </p>
      </div>
    </SceneErrorBoundary>
  );
}
