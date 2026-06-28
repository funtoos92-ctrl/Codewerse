import React, { useRef, useMemo, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* Morphing crystal — alternates shape via morph targets on scale */
function Crystal() {
  const meshRef = useRef();
  const glowRef = useRef();
  const edgeRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (meshRef.current) {
      meshRef.current.rotation.x = t * 0.15;
      meshRef.current.rotation.y = t * 0.22;
      const pulse = 1 + Math.sin(t * 1.2) * 0.07;
      meshRef.current.scale.set(pulse, pulse, pulse);
      meshRef.current.material.emissiveIntensity = 0.3 + Math.sin(t * 2) * 0.15;
    }
    if (glowRef.current) {
      glowRef.current.rotation.x = -t * 0.1;
      glowRef.current.rotation.y = t * 0.18;
      glowRef.current.material.opacity = 0.06 + Math.sin(t * 1.5) * 0.03;
    }
    if (edgeRef.current) {
      edgeRef.current.rotation.copy(meshRef.current.rotation);
      edgeRef.current.scale.copy(meshRef.current.scale);
    }
  });

  return (
    <>
      {/* Outer glow sphere */}
      <mesh ref={glowRef}>
        <icosahedronGeometry args={[2.8, 1]} />
        <meshBasicMaterial color="#6366f1" transparent opacity={0.06} depthWrite={false} wireframe />
      </mesh>
      {/* Core crystal */}
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial
          color="#818cf8"
          emissive="#6366f1"
          emissiveIntensity={0.35}
          roughness={0.05}
          metalness={0.85}
          transparent
          opacity={0.75}
        />
      </mesh>
      {/* Wireframe edges */}
      <mesh ref={edgeRef}>
        <icosahedronGeometry args={[1.52, 1]} />
        <meshBasicMaterial color="#a5b4fc" wireframe transparent opacity={0.3} />
      </mesh>
      <pointLight color="#6366f1" intensity={2} distance={12} />
    </>
  );
}

/* Orbiting satellite geometries */
function Satellite({ radius, speed, offset, color, shape }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + offset;
    if (ref.current) {
      ref.current.position.x = Math.cos(t) * radius;
      ref.current.position.y = Math.sin(t * 0.7) * radius * 0.5;
      ref.current.position.z = Math.sin(t) * radius;
      ref.current.rotation.x = clock.elapsedTime * 0.8;
      ref.current.rotation.y = clock.elapsedTime * 0.5;
      ref.current.material.emissiveIntensity = 0.5 + Math.sin(clock.elapsedTime * 2 + offset) * 0.3;
    }
  });
  const geo = useMemo(() => {
    if (shape === 'oct') return <octahedronGeometry args={[0.22]} />;
    if (shape === 'tet') return <tetrahedronGeometry args={[0.2]} />;
    return <boxGeometry args={[0.22, 0.22, 0.22]} />;
  }, [shape]);
  return (
    <mesh ref={ref}>
      {geo}
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} roughness={0.15} metalness={0.8} transparent opacity={0.85} />
    </mesh>
  );
}

const SATELLITES = [
  { radius: 3,   speed: 0.4,  offset: 0,    color: '#6366f1', shape: 'oct' },
  { radius: 3.5, speed: -0.3, offset: 2.1,  color: '#8b5cf6', shape: 'tet' },
  { radius: 2.8, speed: 0.5,  offset: 4.2,  color: '#38bdf8', shape: 'box' },
  { radius: 4,   speed: -0.2, offset: 1.0,  color: '#a78bfa', shape: 'oct' },
  { radius: 3.2, speed: 0.35, offset: 3.5,  color: '#c4b5fd', shape: 'tet' },
  { radius: 2.5, speed: -0.45,offset: 5.0,  color: '#34d399', shape: 'box' },
];

/* Orbit rings */
function OrbitTrail({ radius, tilt, color }) {
  const ref = useRef();
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.z = clock.elapsedTime * 0.08; });
  return (
    <mesh ref={ref} rotation={[tilt, 0, 0]}>
      <torusGeometry args={[radius, 0.012, 6, 80]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} transparent opacity={0.25} />
    </mesh>
  );
}

/* Mouse parallax */
function useMouseParallax() {
  const mouse = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const h = (e) => { mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2; mouse.current.y = -(e.clientY / window.innerHeight - 0.5) * 2; };
    window.addEventListener('mousemove', h);
    return () => window.removeEventListener('mousemove', h);
  }, []);
  return mouse;
}

function AuthScene({ mouse }) {
  const groupRef = useRef();
  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += (mouse.current.x * 0.12 - groupRef.current.rotation.y) * 0.04;
    groupRef.current.rotation.x += (mouse.current.y * 0.08 - groupRef.current.rotation.x) * 0.04;
  });
  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.8} color="#e0e7ff" />
      <directionalLight position={[5, 8, 5]} color="#ffffff" intensity={1.5} />
      <pointLight position={[5, 5, 5]}   color="#6366f1" intensity={3}   distance={22} />
      <pointLight position={[-5, -5, 5]} color="#8b5cf6" intensity={2.5} distance={20} />
      <pointLight position={[0, 8, -5]}  color="#38bdf8" intensity={2}   distance={18} />
      <Crystal />
      {SATELLITES.map((s, i) => <Satellite key={i} {...s} />)}
      <OrbitTrail radius={3}   tilt={0.3} color="#6366f1" />
      <OrbitTrail radius={3.5} tilt={1.0} color="#8b5cf6" />
      <OrbitTrail radius={4}   tilt={0.6} color="#38bdf8" />
    </group>
  );
}

export default function AuthCanvas() {
  const mouse = useMouseParallax();
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
      <Canvas camera={{ position: [0, 0, 9], fov: 55 }} gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}>
        <Suspense fallback={null}>
          <AuthScene mouse={mouse} />
        </Suspense>
      </Canvas>
    </div>
  );
}
