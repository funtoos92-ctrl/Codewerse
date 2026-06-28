import React, { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

const STEPS = [
  { icon: '✍️', label: 'Write Code',     color: '#6366f1' },
  { icon: '🤖', label: 'AI Evaluates',   color: '#8b5cf6' },
  { icon: '📋', label: 'Get Feedback',   color: '#38bdf8' },
  { icon: '📈', label: 'Track Progress', color: '#10b981' },
  { icon: '🚀', label: 'Grow & Compete', color: '#fbbf24' },
];

/* Traveling particle along a bezier tube */
function TravelingParticle({ curve, color, offset, speed }) {
  const ref = useRef();
  const t = useRef(offset);
  useFrame((_, delta) => {
    if (!ref.current) return;
    t.current = (t.current + delta * speed) % 1;
    const pt = curve.getPoint(t.current);
    ref.current.position.copy(pt);
    ref.current.material.opacity = Math.sin(t.current * Math.PI) * 0.9 + 0.1;
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.08, 8, 8]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.5} transparent opacity={0.9} depthWrite={false} />
    </mesh>
  );
}

/* Pipeline tube between nodes */
function PipelineTube({ from, to, color }) {
  const geometry = useMemo(() => {
    const mid = new THREE.Vector3(
      (from.x + to.x) / 2,
      (from.y + to.y) / 2 + 0.5,
      (from.z + to.z) / 2
    );
    const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
    const pts = new THREE.BufferGeometry().setFromPoints(curve.getPoints(30));
    return pts;
  }, [from, to]);
  return (
    <line geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={0.35} />
    </line>
  );
}

/* Step node */
function StepNode({ position, step, index }) {
  const meshRef = useRef();
  const ringRef = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + index * 0.9;
    if (meshRef.current) meshRef.current.material.emissiveIntensity = 0.4 + Math.sin(t * 2) * 0.2;
    if (ringRef.current) ringRef.current.rotation.z = clock.elapsedTime * (0.6 + index * 0.1);
  });
  return (
    <group position={[position.x, position.y, position.z]}>
      <pointLight color={step.color} intensity={1.2} distance={3} />
      {/* Glow halo */}
      <mesh>
        <sphereGeometry args={[0.5, 10, 10]} />
        <meshBasicMaterial color={step.color} transparent opacity={0.05} depthWrite={false} />
      </mesh>
      {/* Core */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.28, 20, 20]} />
        <meshStandardMaterial color={step.color} emissive={step.color} emissiveIntensity={0.5} roughness={0.1} metalness={0.6} />
      </mesh>
      {/* Ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.018, 6, 48]} />
        <meshStandardMaterial color={step.color} emissive={step.color} emissiveIntensity={1.5} transparent opacity={0.7} />
      </mesh>
      {/* Label */}
      <Html center distanceFactor={9} position={[0, -0.55, 0]} style={{ pointerEvents: 'none' }}>
        <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: 18 }}>{step.icon}</div>
          <div style={{ fontSize: 9, fontWeight: 800, color: step.color, fontFamily: 'system-ui', marginTop: 2, textShadow: `0 0 8px ${step.color}88` }}>{step.label}</div>
        </div>
      </Html>
    </group>
  );
}

function DataFlowScene() {
  const groupRef = useRef();

  // Lay nodes in a gentle arc
  const positions = useMemo(() =>
    STEPS.map((_, i) => {
      const t = i / (STEPS.length - 1);
      return new THREE.Vector3(
        (t - 0.5) * 9,
        Math.sin(t * Math.PI) * 0.8,
        0
      );
    }),
    []
  );

  // Bezier curves between consecutive nodes
  const curves = useMemo(() =>
    positions.slice(0, -1).map((from, i) => {
      const to = positions[i + 1];
      const mid = new THREE.Vector3((from.x + to.x) / 2, (from.y + to.y) / 2 + 0.5, 0);
      return new THREE.QuadraticBezierCurve3(from, mid, to);
    }),
    [positions]
  );

  useFrame(({ clock }) => {
    if (groupRef.current) groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.1) * 0.1;
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.2} color="#3730a3" />
      <pointLight position={[0, 5, 5]} color="#6366f1" intensity={2} distance={20} />
      <pointLight position={[0, -5, 5]} color="#38bdf8" intensity={1} distance={15} />

      {/* Tubes */}
      {positions.slice(0, -1).map((from, i) => (
        <PipelineTube key={i} from={from} to={positions[i + 1]} color={STEPS[i].color} />
      ))}

      {/* Traveling particles on each segment */}
      {curves.map((curve, i) => (
        [0, 0.33, 0.66].map((off, j) => (
          <TravelingParticle key={`p-${i}-${j}`} curve={curve} color={STEPS[i].color} offset={off} speed={0.28 + i * 0.04} />
        ))
      ))}

      {/* Nodes */}
      {STEPS.map((step, i) => (
        <StepNode key={i} position={positions[i]} step={step} index={i} />
      ))}
    </group>
  );
}

export default function DataFlow3D() {
  return (
    <div style={{ width: '100%', height: 260 }}>
      <Canvas camera={{ position: [0, 2, 10], fov: 50 }} gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}>
        <Suspense fallback={null}>
          <DataFlowScene />
        </Suspense>
      </Canvas>
    </div>
  );
}
