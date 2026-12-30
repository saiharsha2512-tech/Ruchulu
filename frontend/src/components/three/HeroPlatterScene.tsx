'use client';

import React, { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Lightformer, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { SceneErrorBoundary, useWebGLSupport } from './WebGLGuard';

/** Curved procedural Andhra red chilli mesh */
function ChilliPepper({
  position,
  rotation,
  scale = 1,
  speed = 1,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
  speed?: number;
}) {
  const ref = useRef<THREE.Group>(null);

  const { bodyGeo, stemGeo } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.18, 0.08, 0.05),
      new THREE.Vector3(0.42, 0.04, -0.02),
      new THREE.Vector3(0.65, -0.14, 0.03),
      new THREE.Vector3(0.78, -0.32, 0.05),
    ]);
    const raw = new THREE.TubeGeometry(curve, 24, 0.052, 12, false);
    // Taper tube smoothly toward the tip
    const pos = raw.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const ringIndex = Math.floor(i / 13);
      const t = ringIndex / 24;
      const center = curve.getPointAt(Math.min(1, t));
      const factor = Math.max(0.08, Math.sin(Math.min(1, t * 0.92 + 0.08) * Math.PI) * (1 - t * 0.55));
      v.fromBufferAttribute(pos, i).sub(center).multiplyScalar(factor * 1.45).add(center);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    raw.computeVertexNormals();

    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.08, 0.08, 0.01),
      new THREE.Vector3(-0.16, 0.19, -0.01),
    ]);
    const sGeo = new THREE.TubeGeometry(stemCurve, 10, 0.013, 8, false);
    return { bodyGeo: raw, stemGeo: sGeo };
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime() * speed;
    ref.current.rotation.z = rotation[2] + Math.sin(t * 0.7) * 0.08;
    ref.current.rotation.x = rotation[0] + Math.cos(t * 0.55) * 0.06;
  });

  return (
    <Float speed={1.2 * speed} rotationIntensity={0.18} floatIntensity={0.35}>
      <group ref={ref} position={position} rotation={rotation} scale={scale}>
        <mesh geometry={bodyGeo} castShadow>
          <meshPhysicalMaterial
            color="#A8231C"
            roughness={0.28}
            metalness={0.02}
            clearcoat={0.65}
            clearcoatRoughness={0.22}
          />
        </mesh>
        <mesh geometry={stemGeo} castShadow>
          <meshStandardMaterial color="#3B532F" roughness={0.78} />
        </mesh>
      </group>
    </Float>
  );
}

/** Procedural sculpted curry leaf */
function CurryLeaf({
  position,
  rotation,
  scale = 1,
  speed = 1,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
  speed?: number;
}) {
  const leafGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.18, 0.16, 0.12, 0.42);
    shape.quadraticCurveTo(0.05, 0.58, 0, 0.66);
    shape.quadraticCurveTo(-0.05, 0.58, -0.12, 0.42);
    shape.quadraticCurveTo(-0.18, 0.16, 0, 0);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    // Add gentle natural curl
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const x = pos.getX(i);
      pos.setZ(i, pos.getZ(i) + Math.sin(y * 3.8) * 0.045 - x * x * 0.4);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <Float speed={1.0 * speed} rotationIntensity={0.24} floatIntensity={0.4}>
      <mesh geometry={leafGeo} position={position} rotation={rotation} scale={scale} castShadow>
        <meshStandardMaterial color="#47663C" roughness={0.48} metalness={0.02} />
      </mesh>
    </Float>
  );
}

/** Procedural Star Anise spice accent */
function StarAnise({
  position,
  rotation,
  scale = 1,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
}) {
  return (
    <Float speed={0.9} rotationIntensity={0.28} floatIntensity={0.32}>
      <group position={position} rotation={rotation} scale={scale}>
        {Array.from({ length: 8 }).map((_, idx) => {
          const angle = (idx / 8) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              position={[Math.cos(angle) * 0.1, 0, Math.sin(angle) * 0.1]}
              rotation={[0, -angle, Math.PI / 2]}
              castShadow
            >
              <capsuleGeometry args={[0.032, 0.11, 4, 8]} />
              <meshStandardMaterial color="#5E3A24" roughness={0.78} />
            </mesh>
          );
        })}
        <mesh>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color="#472A18" roughness={0.8} />
        </mesh>
      </group>
    </Float>
  );
}

/** Subtle floating spice motes / turmeric & pepper particles */
function SpiceParticles({ count = 75 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.4 + Math.random() * 2.8;
      const theta = Math.random() * Math.PI * 2;
      arr[i * 3] = Math.cos(theta) * r;
      arr[i * 3 + 1] = (Math.random() - 0.35) * 2.8;
      arr[i * 3 + 2] = Math.sin(theta) * r;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.getElapsedTime() * 0.03;
    ref.current.position.y = Math.sin(state.clock.getElapsedTime() * 0.35) * 0.08;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.038}
        color="#C9A258"
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/** Individual stoneware/brass katori bowl holding naturally colourful dish photography */
function KatoriBowl({
  position,
  textureUrl,
  radius = 0.48,
  height = 0.24,
  isHeroCenter = false,
}: {
  position: [number, number, number];
  textureUrl: string;
  radius?: number;
  height?: number;
  isHeroCenter?: boolean;
}) {
  const tex = useTexture(textureUrl);
  tex.colorSpace = THREE.SRGBColorSpace;

  return (
    <group position={position}>
      {/* Outer sculpted dark forest ceramic / brass-rimmed bowl */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius * 0.72, height, 40, 1, false]} />
        <meshPhysicalMaterial
          color={isHeroCenter ? '#C9B37E' : '#354A35'}
          metalness={isHeroCenter ? 0.68 : 0.14}
          roughness={isHeroCenter ? 0.28 : 0.38}
          clearcoat={0.28}
        />
      </mesh>
      {/* Thin rim highlight */}
      <mesh position={[0, height + 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[radius * 0.99, radius * 0.055, 14, 42]} />
        <meshStandardMaterial color="#D8C89E" metalness={0.72} roughness={0.26} />
      </mesh>
      {/* Naturally colourful food photo surface sitting visibly above the cap — NO green filter! */}
      <mesh position={[0, height + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[radius * 0.94, 40]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** The magnificent 3D Andhra banana-leaf & brass banquet platter */
function AndhraPlatter({
  scrollProgress = 0,
  isMobile = false,
}: {
  scrollProgress?: number;
  isMobile?: boolean;
}) {
  const platterRef = useRef<THREE.Group>(null);
  const mealsTex = useTexture('/images/andhra-meals.jpg');
  mealsTex.colorSpace = THREE.SRGBColorSpace;

  const katoris: { angle: number; dist: number; tex: string; radius: number }[] = [
    { angle: 0, dist: 1.24, tex: '/images/chepala-pulusu.jpg', radius: 0.44 },
    { angle: Math.PI / 3, dist: 1.24, tex: '/images/gongura-mutton.jpg', radius: 0.42 },
    { angle: (2 * Math.PI) / 3, dist: 1.24, tex: '/images/gutti-vankaya.jpg', radius: 0.42 },
    { angle: Math.PI, dist: 1.24, tex: '/images/pappu.jpg', radius: 0.42 },
    { angle: (4 * Math.PI) / 3, dist: 1.24, tex: '/images/kodi-vepudu.jpg', radius: 0.42 },
    { angle: (5 * Math.PI) / 3, dist: 1.24, tex: '/images/andhra-sweets.jpg', radius: 0.42 },
  ];

  useFrame((state, delta) => {
    if (!platterRef.current) return;
    const t = state.clock.getElapsedTime();
    // Gentle continuous rotation + responsive mouse parallax
    const targetRotY = t * 0.14 + state.pointer.x * 0.35 + scrollProgress * Math.PI * 0.35;
    const targetRotX = 0.28 - state.pointer.y * 0.16 + scrollProgress * 0.12;
    platterRef.current.rotation.y = THREE.MathUtils.lerp(
      platterRef.current.rotation.y,
      targetRotY,
      Math.min(1, delta * 3.5)
    );
    platterRef.current.rotation.x = THREE.MathUtils.lerp(
      platterRef.current.rotation.x,
      targetRotX,
      Math.min(1, delta * 3.5)
    );
    platterRef.current.position.y = Math.sin(t * 0.85) * 0.08 - scrollProgress * 0.3;
  });

  return (
    <group scale={isMobile ? 0.72 : 1.0}>
      <group ref={platterRef} rotation={[0.28, 0, 0]}>
        {/* Outer royal hand-beaten platter base */}
        <mesh position={[0, -0.06, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[2.08, 1.94, 0.12, 72]} />
          <meshPhysicalMaterial
            color="#D1C29B"
            metalness={0.62}
            roughness={0.32}
            clearcoat={0.22}
          />
        </mesh>

        {/* Elevated outer brass rim */}
        <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[2.05, 0.075, 20, 72]} />
          <meshPhysicalMaterial color="#C8B17E" metalness={0.76} roughness={0.24} />
        </mesh>

        {/* Fresh deep-green banana leaf liner inside the platter */}
        <mesh position={[0, 0.015, 0]} receiveShadow>
          <cylinderGeometry args={[1.92, 1.92, 0.03, 64]} />
          <meshStandardMaterial color="#355533" roughness={0.58} metalness={0.04} />
        </mesh>

        {/* Center Andhra Meals Hero Bowl */}
        <KatoriBowl
          position={[0, 0.03, 0]}
          textureUrl="/images/andhra-meals.jpg"
          radius={0.72}
          height={0.22}
          isHeroCenter
        />

        {/* 6 surrounding signature dish katoris */}
        {katoris.map((k, idx) => (
          <KatoriBowl
            key={idx}
            position={[Math.cos(k.angle) * k.dist, 0.03, Math.sin(k.angle) * k.dist]}
            textureUrl={k.tex}
            radius={k.radius}
            height={0.22}
          />
        ))}
      </group>

      {/* Slightly lift floating spices forward so they stay vibrant and crisp outside the mask */}
      <ChilliPepper position={[-2.15, 0.9, 0.55]} rotation={[0.4, 0.5, -0.45]} scale={0.95} speed={1.0} />
      <ChilliPepper position={[2.05, -0.45, 0.9]} rotation={[-0.3, -0.8, 0.65]} scale={0.85} speed={0.85} />
      {!isMobile && (
        <>
          <ChilliPepper position={[1.7, 1.15, -0.85]} rotation={[0.6, 1.2, 0.3]} scale={0.76} speed={0.75} />
          <CurryLeaf position={[-1.95, -0.7, 1.05]} rotation={[0.5, 0.4, 0.9]} scale={0.95} speed={0.9} />
          <CurryLeaf position={[2.25, 0.72, -0.25]} rotation={[-0.4, -0.6, -0.7]} scale={0.9} speed={1.1} />
          <CurryLeaf position={[-1.35, 1.38, -0.7]} rotation={[0.7, 0.2, 0.4]} scale={0.78} speed={0.8} />
          <StarAnise position={[1.95, -1.05, -0.15]} rotation={[0.8, 0.4, 0.2]} scale={1.12} />
          <StarAnise position={[-2.05, 0.05, -0.75]} rotation={[0.2, 0.9, 0.7]} scale={0.98} />
        </>
      )}

      <SpiceParticles count={isMobile ? 35 : 85} />
    </group>
  );
}

/** Static visual fallback when WebGL is unavailable or reduced motion is preferred */
function PlatterStaticFallback() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]">
      <div className="absolute inset-0 rounded-full border border-[#354A35]/15 bg-[#FFFFFF]/40 shadow-[0_32px_80px_rgba(53,74,53,0.18)]" />
      <img
        src="/images/hero-feast.jpg"
        alt="Traditional Andhra banana-leaf feast platter"
        className="food-photo relative z-10 h-full w-full rounded-full border-8 border-[#FFFFFF] object-cover shadow-2xl"
        fetchPriority="high"
      />
    </div>
  );
}

export function HeroPlatterScene({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const { supported, isMobile, reducedMotion, checked } = useWebGLSupport();

  if (!checked || !supported || reducedMotion) {
    return <PlatterStaticFallback />;
  }

  return (
    <SceneErrorBoundary fallback={<PlatterStaticFallback />}>
      <div className="relative h-[420px] w-full [mask-image:radial-gradient(ellipse_74%_74%_at_50%_50%,black_60%,transparent_100%)] sm:h-[520px] lg:h-[600px]">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 2.75, 5.1], fov: 38 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.65} color="#F7F8EC" />
          <directionalLight
            position={[5, 8, 5]}
            intensity={1.65}
            castShadow
            shadow-mapSize={[1024, 1024]}
            color="#FFF7E8"
          />
          <directionalLight position={[-5, 3, -4]} intensity={0.65} color="#C7D7C2" />
          <pointLight position={[0, 2.2, 3]} intensity={0.45} color="#FFFFFF" />

          <Environment resolution={256} frames={1}>
            <Lightformer
              form="ring"
              intensity={1.8}
              color="#FFF9EB"
              position={[0, 6, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={10}
            />
            <Lightformer
              form="rect"
              intensity={1.1}
              color="#DDE6D5"
              position={[-6, 3, 2]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[8, 4, 1]}
            />
          </Environment>

          <Suspense fallback={null}>
            <AndhraPlatter scrollProgress={scrollProgress} isMobile={isMobile} />
            <ContactShadows
              position={[0, -1.45, 0]}
              opacity={0.26}
              scale={4.8}
              blur={2.8}
              far={3.5}
              color="#354A35"
            />
          </Suspense>
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
