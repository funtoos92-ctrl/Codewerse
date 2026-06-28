import React, { useRef, useMemo, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

const FEATURES = [
  { label: 'AI Review',     color: '#6366f1', emoji: '🤖' },
  { label: 'Skill Score',   color: '#8b5cf6', emoji: '📊' },
  { label: 'Roadmaps',      color: '#38bdf8', emoji: '🗺️' },
  { label: 'Gamification',  color: '#10b981', emoji: '🏆' },
  { label: 'Community',     color: '#f472b6', emoji: '👥' },
  { label: 'Hiring',        color: '#fbbf24', emoji: '🏢' },
  { label: 'Code Golf',     color: '#34d399', emoji: '⛳' },
  { label: 'Duels',         color: '#fb923c', emoji: '⚔️' },
];

function HelixNode({ position, color, label, emoji, index, hoveredIndex, setHovered }) {
  const meshRef = useRef();
  const isHovered = hoveredIndex === index;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + index * 0.5;
    if (!meshRef.current) return;
    const target = isHovered ? 1.8 : 1;
    meshRef.current.scale.lerp(new THREE.Vector3(target, target, target), 0.1);
    meshRef.current.material.emissiveIntensity = isHovered ? 1.2 + Math.sin(t * 4) * 0.3 : 0.4 + Math.sin(t * 1.5) * 0.2;
  });
  return (
    <group position={position}>
      <mesh ref={meshRef}
        onPointerEnter={() => { setHovered(index); document.body.style.cursor = 'pointer'; }}
        onPointerLeave={() => { setHovered(null); document.body.style.cursor = 'default'; }}>
        <sphereGeometry args={[0.14, 20, 20]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} roughness={0.1} metalness={0.6} />
      </mesh>
      <pointLight color={color} intensity={isHovered ? 2 : 0.6} distance={2.5} />
      {isHovered && (
        <Html center distanceFactor={8} position={[0, 0.35, 0]} style={{ pointerEvents: 'none' }}>
          <div style={{ background: 'rgba(6,8,15,0.92)', border: `1px solid ${color}`, borderRadius: 10, padding: '6px 12px', whiteSpace: 'nowrap', textAlign: 'center', boxShadow: `0 0 14px ${color}66` }}>
            <div style={{ fontSize: 16 }}>{emoji}</div>
            <div style={{ fontSize: 10, fontWeight: 800, color, fontFamily: 'system-ui', marginTop: 2 }}>{label}</div>
          </div>
        </Html>
      )}
    </group>
  );
}

function DNAHelix({ hoveredIndex, setHovered }) {
  const groupRef = useRef();
  const count = FEATURES.length;
  const R = 1.1, H = 5;
  useFrame(({ clock }) => { if (groupRef.current) groupRef.current.rotation.y = clock.elapsedTime * 0.4; });

  const strand1 = useMemo(() => FEATURES.map((_, i) => {
    const t = i / (count - 1), a = t * Math.PI * 3;
    return [Math.cos(a) * R, t * H - H / 2, Math.sin(a) * R];
  }), [count]);

  const strand2 = useMemo(() => FEATURES.map((_, i) => {
    const t = i / (count - 1), a = t * Math.PI * 3 + Math.PI;
    return [Math.cos(a) * R, t * H - H / 2, Math.sin(a) * R];
  }), [count]);

  const spine1 = useMemo(() => new THREE.BufferGeometry().setFromPoints(new THREE.CatmullRomCurve3(strand1.map(p => new THREE.Vector3(...p))).getPoints(80)), [strand1]);
  const spine2 = useMemo(() => new THREE.BufferGeometry().setFromPoints(new THREE.CatmullRomCurve3(strand2.map(p => new THREE.Vector3(...p))).getPoints(80)), [strand2]);

  return (
    <group ref={groupRef}>
      <line geometry={spine1}><lineBasicMaterial color="#6366f1" transparent opacity={0.3} /></line>
      <line geometry={spine2}><lineBasicMaterial color="#38bdf8" transparent opacity={0.3} /></line>
      {strand1.map((pos, i) => (
        <HelixNode key={`s1-${i}`} position={pos} color={FEATURES[i].color} label={FEATURES[i].label} emoji={FEATURES[i].emoji} index={i} hoveredIndex={hoveredIndex} setHovered={setHovered} />
      ))}
      {strand2.map((pos, i) => (
        <HelixNode key={`s2-${i}`} position={pos} color={FEATURES[(i + 3) % 8].color} label={FEATURES[(i + 3) % 8].label} emoji={FEATURES[(i + 3) % 8].emoji} index={i + 100} hoveredIndex={hoveredIndex} setHovered={setHovered} />
      ))}
      {strand1.map((p1, i) => {
        const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...p1), new THREE.Vector3(...strand2[i])]);
        return <line key={`rung-${i}`} geometry={geo}><lineBasicMaterial color={FEATURES[i].color} transparent opacity={0.35} /></line>;
      })}
    </group>
  );
}

export default function CodeDNA() {
  const [hoveredIndex, setHovered] = useState(null);
  return (
    <div style={{ width: '100%', height: 420 }}>
      <Canvas camera={{ position: [0, 0, 7], fov: 52 }} gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.2} color="#3730a3" />
          <pointLight position={[4, 4, 4]} color="#6366f1" intensity={2} distance={15} />
          <pointLight position={[-4, -4, 4]} color="#38bdf8" intensity={1.5} distance={12} />
          <DNAHelix hoveredIndex={hoveredIndex} setHovered={setHovered} />
        </Suspense>
      </Canvas>
    </div>
  );
}
